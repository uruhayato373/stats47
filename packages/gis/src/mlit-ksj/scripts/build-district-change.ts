#!/usr/bin/env tsx
/**
 * 市区町村の中で人口が残る地区・推計が1人未満になる地区 (population-district-change) の生成。
 *
 *   node --import tsx packages/gis/src/mlit-ksj/scripts/build-district-change.ts [--source-cache <dir>]
 *
 * 公開 R2 ミラーの m500r6-24 (58 ファイル) と mesh1000r6-24 (47 ファイル) を承認済み集合の bytes・SHA-256 と照合し、
 * 47 県の途中 artifact・集計・lineage を `.local/r2/app/geo/population-district-change/` に書く。外部への書き込みはしない。
 * 原典は `--source-cache` (既定 `.local/r2`) に key のまま置き、取得した日時を
 * `<cache>/.retrieved/population-district-change.json` に記録する。日時の記録が無いファイルは取り直す。
 * すべての検査を通ってから配信ファイルを書く。途中で失敗したら 1 つも書かない。
 */
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

import { PREFECTURE_COUNT, fetchCities, fetchPrefectures, to2DigitPrefCode } from '@stats47/area';
import { SITE } from '@stats47/types';

import {
  DISTRICT_CHANGE_DEFINITION_FILES,
  DISTRICT_CHANGE_SLUG,
  assertGeoDistrictChangeConservation,
  buildDistrictChangePrefDetail,
  districtChangeAggregateValues,
  districtChangeComputedCaveats,
  districtChangeMeshBounds,
  parseGeoDistrictChangeManifest,
  parseGeoDistrictChangePrefDetail,
  summarizeDistrictChangeNational,
  type DistrictChangeParentCell,
  type DistrictChangeSourceCell,
  type GeoDistrictChangePrefDetail,
} from '../../geo-analysis/district-change';
import {
  DISTRICT_CHANGE_ATTRIBUTION,
  DISTRICT_CHANGE_DEFINITION,
} from '../../geo-analysis/district-change-definition';
import {
  DISTRICT_CHANGE_M1000_FILES,
  DISTRICT_CHANGE_M500_FILES,
  type DistrictChangeInputFile,
} from '../../geo-analysis/district-change-inputs';
import { median, rankAreaRows } from '../../geo-analysis/geo-analysis-core';
import { geoAnalysisManifestKey, geoAnalysisPrefKey } from '../../geo-analysis/snapshot';
import { GIS_DATASETS_BY_ID } from '../datasets';
import { assertKsjPublicStructuredOutputAllowed } from '../license-policy';

import type {
  GeoAnalysisArtifactEvidence,
  GeoAnalysisSnapshot,
} from '../../geo-analysis/snapshot';

const BUILDER = 'packages/gis/src/mlit-ksj/scripts/build-district-change.ts';
const R2_PUBLIC_BASE = (process.env.R2_PUBLIC_FETCH_URL ?? SITE.r2PublicBaseUrl).replace(/\/+$/, '');
const OUTPUT_ROOT = path.resolve('.local/r2');
const MAX_DETAIL_BYTES = 5_000_000;
/**
 * 配布ファイルの形状は表示用に量子化されている (頂点のずれは 2026-11-30 の実測で最大 0.00023 度)。
 * 区画の位置がコードの示す範囲から外れていないことだけを確かめる許容差 (度)。
 * 500m区画の半分 (経度 0.0031 度・緯度 0.0021 度) より小さいので、2等分の位置の取り違えは検出できる。
 */
const POSITION_TOLERANCE = 1e-3;

const sha256 = (body: Buffer | string) => createHash('sha256').update(body).digest('hex');
function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function sourceCacheRoot(): string {
  const index = process.argv.indexOf('--source-cache');
  return path.resolve(index >= 0 ? (process.argv[index + 1] ?? '') : '.local/r2');
}

interface RawGeometry {
  readonly type: string;
  readonly arcs?: unknown;
  readonly properties: Record<string, unknown>;
}
interface RawTopology {
  readonly transform?: unknown;
  readonly arcs: readonly (readonly (readonly [number, number])[])[];
  readonly objects: Record<string, { readonly geometries: readonly RawGeometry[] }>;
}

/** 承認済みの 1 入力を、キャッシュか公開ミラーから読み、bytes・SHA-256 を照合して返す。 */
async function loadInput(
  cacheRoot: string,
  retrieved: Record<string, string>,
  [key, bytes, hash]: DistrictChangeInputFile
): Promise<Buffer> {
  const filePath = path.join(cacheRoot, key);
  if (fs.existsSync(filePath) && retrieved[key]) {
    const body = fs.readFileSync(filePath);
    if (body.byteLength === bytes && sha256(body) === hash) return body;
  }
  const url = `${R2_PUBLIC_BASE}/${key}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'stats47-geo-analysis/1.0' } });
  ensure(response.ok, `取得失敗: ${response.status} ${response.statusText} ${url}`);
  const body = Buffer.from(await response.arrayBuffer());
  const retrievedAt = new Date().toISOString();
  ensure(
    body.byteLength === bytes && sha256(body) === hash,
    `${key}: 承認済み入力と bytes/SHA-256 が一致しない (bytes=${body.byteLength} sha256=${sha256(body)})`
  );
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(temporaryPath, body);
  fs.renameSync(temporaryPath, filePath);
  retrieved[key] = retrievedAt;
  return body;
}

function geometries(body: Buffer, objectName: string, key: string, records: number) {
  const topology = JSON.parse(body.toString('utf8')) as RawTopology;
  ensure(topology.transform === undefined, `${key}: 量子化transformつきのTopoJSONは想定外`);
  const list = topology.objects[objectName]?.geometries;
  ensure(Array.isArray(list) && list.length === records, `${key}: 地物数が承認済み入力と一致しない`);
  return { topology, list };
}

function text(properties: Record<string, unknown>, name: string, key: string): string {
  const value = properties[name];
  ensure(typeof value === 'string' && value.length > 0, `${key}: ${name} が文字列ではない`);
  return value;
}
function population(properties: Record<string, unknown>, name: string, key: string): number {
  const value = properties[name];
  // 欠測を 0 と読み替えない。
  ensure(typeof value === 'number' && Number.isFinite(value) && value >= 0, `${key}: ${name} が数値ではない`);
  return value;
}

/** 形状の全頂点が、メッシュコードから復元した区画の範囲 (±許容差) に入っているか。 */
function insideCodeBounds(topology: RawTopology, geometry: RawGeometry, meshId: string): boolean {
  const bounds = districtChangeMeshBounds(meshId);
  if (!bounds || geometry.type !== 'Polygon') return false;
  let inside = true;
  let points = 0;
  const visit = (value: unknown): void => {
    if (typeof value === 'number') {
      for (const [x, y] of topology.arcs[value >= 0 ? value : ~value] ?? []) {
        points += 1;
        if (
          x < bounds[0] - POSITION_TOLERANCE ||
          x > bounds[2] + POSITION_TOLERANCE ||
          y < bounds[1] - POSITION_TOLERANCE ||
          y > bounds[3] + POSITION_TOLERANCE
        )
          inside = false;
      }
    } else if (Array.isArray(value)) value.forEach(visit);
  };
  visit(geometry.arcs);
  return inside && points > 0;
}

async function main(): Promise<void> {
  const slug = DISTRICT_CHANGE_SLUG;
  for (const dataId of ['m500r6', 'mesh1000r6']) {
    const dataset = GIS_DATASETS_BY_ID.get(dataId);
    ensure(dataset, `Geo入力がKSJメタSSOTにありません: ${dataId}`);
    assertKsjPublicStructuredOutputAllowed({
      dataId,
      license: dataset.license,
      output: `app/geo/${slug}/{item,manifest,pref/*}.json`,
    });
  }
  const cacheRoot = sourceCacheRoot();
  const retrievedPath = path.join(cacheRoot, '.retrieved', `${slug}.json`);
  const retrieved: Record<string, string> = fs.existsSync(retrievedPath)
    ? (JSON.parse(fs.readFileSync(retrievedPath, 'utf8')) as Record<string, string>)
    : {};
  const saveRetrieved = () => {
    fs.mkdirSync(path.dirname(retrievedPath), { recursive: true });
    fs.writeFileSync(retrievedPath, `${JSON.stringify(retrieved, null, 2)}\n`);
  };
  const generatedAt = new Date().toISOString();
  const prefectures = fetchPrefectures();
  ensure(prefectures.length === PREFECTURE_COUNT, '都道府県マスタが47件ではない');
  const cityNames = new Map(fetchCities().map((city) => [city.cityCode, city.cityName]));

  const details: GeoDistrictChangePrefDetail[] = [];
  const outputs = new Map<string, Buffer>();
  const prefArtifacts: GeoAnalysisArtifactEvidence[] = [];
  const unnamedCodes = new Set<string>();
  const notedCodes = new Set<string>();
  for (const prefecture of prefectures) {
    const pref2 = to2DigitPrefCode(prefecture.prefCode);
    const cells: DistrictChangeSourceCell[] = [];
    const m500 = DISTRICT_CHANGE_M500_FILES.filter(([key]) =>
      key.startsWith(`gis/mlit-ksj/m500r6/24/${pref2}/`)
    );
    ensure(m500.length > 0, `${pref2}: 500mメッシュの承認済み入力が無い`);
    for (const file of m500) {
      const [key, , , records] = file;
      const { topology, list } = geometries(await loadInput(cacheRoot, retrieved, file), 'm500r6', key, records);
      for (const geometry of list) {
        const properties = geometry.properties;
        const meshId = text(properties, 'MESH_ID', key);
        ensure(
          insideCodeBounds(topology, geometry, meshId),
          `${key}: 区画 ${meshId} の形状がメッシュコードの範囲に無い`
        );
        const secrecy = properties.HITOKU2050 ?? null;
        ensure(
          secrecy === null || secrecy === '*' || secrecy === '@',
          `${key}: 未知の秘匿記号 ${String(secrecy)}`
        );
        cells.push({
          meshId,
          municipalityCode: text(properties, 'SHICODE', key),
          population2020: population(properties, 'PTN_2020', key),
          population2050: population(properties, 'PTN_2050', key),
          secrecy2050: secrecy,
        });
      }
    }
    const parentFile = DISTRICT_CHANGE_M1000_FILES.find(
      ([key]) => key === `gis/mlit-ksj/mesh1000r6/24/${pref2}.topojson`
    );
    ensure(parentFile, `${pref2}: 1kmメッシュの承認済み入力が無い`);
    const parents: DistrictChangeParentCell[] = geometries(
      await loadInput(cacheRoot, retrieved, parentFile),
      'mesh1000r6',
      parentFile[0],
      parentFile[3]
    ).list.map(({ properties }) => ({
      meshId: text(properties, 'MESH_ID', parentFile[0]),
      population2020: population(properties, 'PTN_2020', parentFile[0]),
      population2050: population(properties, 'PTN_2050', parentFile[0]),
    }));
    saveRetrieved();
    const prefix = `${prefecture.prefName} `;
    const detail = buildDistrictChangePrefDetail({
      generatedAt,
      areaCode: prefecture.prefCode,
      areaName: prefecture.prefName,
      cells,
      parents,
      municipalityNames: new Map(
        [...cityNames].map(([code, name]) => [
          code,
          name.startsWith(prefix) ? name.slice(prefix.length) : name,
        ])
      ),
    });
    for (const row of detail.municipalities) {
      if (row.name === null) unnamedCodes.add(row.code);
      if (row.note !== null) notedCodes.add(row.code);
    }
    const key = geoAnalysisPrefKey(slug, pref2);
    const body = Buffer.from(`${JSON.stringify(detail)}\n`);
    ensure(body.byteLength <= MAX_DETAIL_BYTES, `${key}: ${body.byteLength} bytes が上限を超える`);
    ensure(
      parseGeoDistrictChangePrefDetail(JSON.parse(body.toString('utf8')), prefecture.prefCode),
      `${key}: 生成した県詳細が配信契約を通らない`
    );
    outputs.set(key, body);
    prefArtifacts.push({
      key,
      sha256: sha256(body),
      bytes: body.byteLength,
      recordCount: detail.meshes.length,
      areaCode: prefecture.prefCode,
    });
    details.push(detail);
    console.log(
      `${pref2} ${prefecture.prefName}: 500m ${detail.meshes.length} 区画 / 1km ${detail.summary.conservation.parentMeshCount} / 市区町村 ${detail.municipalities.length} / 半分以下の区画 ${detail.summary.halvedMeshShare}% / その人口 ${detail.summary.halvedPopulationShare2020}% / ${(body.byteLength / 1_000_000).toFixed(2)} MB`
    );
  }

  const total = (pick: (detail: GeoDistrictChangePrefDetail) => number) =>
    details.reduce((sum, detail) => sum + pick(detail), 0);
  const meshes = total((d) => d.meshes.length);
  const parentMeshes = total((d) => d.summary.conservation.parentMeshCount);
  const halvedMeshes = total((d) => d.summary.halvedMeshCount);
  ensure(
    meshes === DISTRICT_CHANGE_M500_FILES.reduce((sum, file) => sum + file[3], 0) &&
      parentMeshes === DISTRICT_CHANGE_M1000_FILES.reduce((sum, file) => sum + file[3], 0),
    '全国の区画数・親メッシュ数が承認済み入力の件数と一致しない'
  );
  const rows = rankAreaRows(
    details.map((detail) => ({
      areaCode: detail.areaCode,
      areaName: detail.areaName,
      values: districtChangeAggregateValues(detail),
    })),
    DISTRICT_CHANGE_DEFINITION.primaryMetricKey
  );
  for (const detail of details)
    assertGeoDistrictChangeConservation(
      detail,
      rows.find((row) => row.areaCode === detail.areaCode)
    );
  // 県の並びを断定しないための注意点は、全国の集計から数値を入れて作る。
  const national = summarizeDistrictChangeNational(details);
  ensure(
    national.meshCount === meshes && national.halvedMeshCount === halvedMeshes,
    '全国の集計が県別の合計と一致しない'
  );
  const snapshot: GeoAnalysisSnapshot = {
    ...DISTRICT_CHANGE_DEFINITION,
    caveats: [
      ...DISTRICT_CHANGE_DEFINITION.caveats,
      ...districtChangeComputedCaveats(
        national,
        new Map(details.map((detail) => [detail.areaCode, detail.areaName]))
      ),
    ],
    generatedAt,
    rows,
    summary: {
      observationCount: PREFECTURE_COUNT,
      medianValue: median(
        rows.map((row) => Number(row.values[DISTRICT_CHANGE_DEFINITION.primaryMetricKey]))
      ),
      topAreaCodes: rows.slice(0, 3).map((row) => row.areaCode),
      bottomAreaCodes: rows.slice(-3).map((row) => row.areaCode),
    },
    dataQuality: {
      expectedAreas: 47,
      actualAreas: details.length,
      missingAreaCodes: [],
      inputCounts: {
        populationMeshes500m: meshes,
        parentMeshes1km: parentMeshes,
        municipalityCodes: total((d) => d.municipalities.length),
        straddlingMeshes: total((d) => d.straddling.meshCount),
        halvedMeshes,
        belowOneMeshes: total(
          (d) => d.summary.classes[3]!.meshCount + d.summary.classes[4]!.meshCount
        ),
        zeroPopulationMeshes2050: total((d) => d.summary.classes[4]!.meshCount),
        secrecyMeshes2050: total((d) => d.summary.secrecyMeshCount2050),
        sourceLabelledMunicipalityCodes: notedCodes.size,
        unnamedMunicipalityCodes: unnamedCodes.size,
      },
      coverageNote: `47県・105ファイルの固定版をSHA-256で照合し、500mメッシュの合計が1kmメッシュに戻ることを親メッシュ${parentMeshes.toLocaleString('ja-JP')}件すべてで確かめました。現行の市区町村の一覧に無い原典コード${notedCodes.size}件（${[...notedCodes].sort().join('・') || 'なし'}）は、複数市町村の合算・旧区コードと明示して収録しています。`,
    },
  };
  const itemKey = `app/geo/${slug}/item.json`;
  const itemBody = Buffer.from(`${JSON.stringify(snapshot, null, 2)}\n`);
  outputs.set(itemKey, itemBody);
  const aggregate: GeoAnalysisArtifactEvidence = {
    key: itemKey,
    sha256: sha256(itemBody),
    bytes: itemBody.byteLength,
    recordCount: PREFECTURE_COUNT,
  };
  const prefOutputs = (recordCount: (detail: GeoDistrictChangePrefDetail) => number) =>
    prefArtifacts.map((artifact, index) => ({ ...artifact, recordCount: recordCount(details[index]!) }));
  const input = (layerId: string, datasetId: string) =>
    ([key, bytes, hash, records]: DistrictChangeInputFile) => ({
      layerId,
      datasetId,
      version: '24',
      key,
      sha256: hash,
      bytes,
      records,
      geometry: 'mesh',
      role: 'calculation-input',
      usedInCalculation: true,
      retrievedAt: retrieved[key],
    });
  const manifest = {
    schemaVersion: 1,
    slug,
    generatedAt,
    builder: BUILDER,
    definitionSha256: sha256(
      Buffer.concat(DISTRICT_CHANGE_DEFINITION_FILES.map((file) => fs.readFileSync(path.resolve(file))))
    ),
    inputs: [
      ...DISTRICT_CHANGE_M500_FILES.map(input('ksj-population-mesh-500m', 'm500r6')),
      ...DISTRICT_CHANGE_M1000_FILES.map(input('ipss-population-mesh-1km', 'mesh1000r6')),
    ],
    stages: [
      {
        id: 'population-mesh',
        label: '500m将来人口メッシュ',
        kind: 'source',
        role: 'calculation-input',
        inputIds: ['ksj-population-mesh-500m'],
        operation: '区画ごとの2020年人口・2050年推計人口（秘匿処理なしの総数）・市町村コード・2050年の秘匿記号を保持。位置はメッシュコードから復元',
        outputKeyPattern: `app/geo/${slug}/pref/{NN}.json#meshes`,
        outputs: prefOutputs((detail) => detail.meshes.length),
      },
      {
        id: 'parent-population-mesh',
        label: '親の1km将来人口メッシュ',
        kind: 'source',
        role: 'calculation-input',
        inputIds: ['ipss-population-mesh-1km'],
        operation: '同じ県の1kmメッシュの2020年人口・2050年推計人口を親メッシュごとに保持し、合計と最大差を記録',
        outputKeyPattern: `app/geo/${slug}/pref/{NN}.json#summary.conservation`,
        outputs: prefOutputs((detail) => detail.summary.conservation.parentMeshCount),
      },
      {
        id: 'district-change-classification',
        label: '2020→2050年の変化の区分と市区町村別の集計',
        kind: 'spatial-operation',
        role: 'derived',
        inputIds: ['population-mesh', 'parent-population-mesh'],
        operation: '500m区画を5区分へ排他的に分類し、市町村コードで集計。親の1kmメッシュへ足し上げて0.001人以内で一致することを照合',
        outputKeyPattern: `app/geo/${slug}/pref/{NN}.json#municipalities`,
        outputs: prefOutputs((detail) => detail.meshes.length),
      },
      {
        id: 'prefecture-aggregate',
        label: '県別の区分割合',
        kind: 'aggregate',
        role: 'aggregate',
        inputIds: ['district-change-classification'],
        operation: '区分・市区町村・親メッシュの合計が県合計に一致することを検算し、県別の割合を集計',
        outputKeyPattern: itemKey,
        outputs: [aggregate],
      },
    ],
    aggregate,
    quality: {
      expectedAreas: 47,
      detailAreas: details.length,
      conservationChecks: details.filter((detail) => {
        const c = detail.summary.conservation;
        return c.parentMatches && c.classSumMatches && c.municipalitySumMatches;
      }).length,
      sourceRecords: meshes + parentMeshes,
      derivedRecords: meshes,
      populatedMeshes: meshes,
      parentMeshes,
      halvedMeshes,
      maxDetailBytes: Math.max(...prefArtifacts.map((artifact) => artifact.bytes)),
    },
    national,
    attribution: DISTRICT_CHANGE_ATTRIBUTION,
  };
  const manifestBody = Buffer.from(`${JSON.stringify(manifest)}\n`);
  ensure(
    parseGeoDistrictChangeManifest(JSON.parse(manifestBody.toString('utf8'))),
    'manifest が配信契約 (承認済み入力集合・段階・品質) を通らない'
  );
  outputs.set(geoAnalysisManifestKey(slug), manifestBody);

  // ここまでの検査がすべて通ってから配信ファイルを書く。
  for (const [key, body] of outputs) {
    const target = path.join(OUTPUT_ROOT, key);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, body);
  }
  const classTotals = national.classes.map((row) => row.meshCount);
  console.log(
    JSON.stringify({
      status: 'PASS',
      slug,
      generatedAt,
      prefectures: details.length,
      meshes,
      parentMeshes,
      classMeshCounts: classTotals,
      population2020: Math.round(total((d) => d.summary.population2020)),
      population2050: Math.round(total((d) => d.summary.population2050)),
      conservationChecks: manifest.quality.conservationChecks,
      maxDetailBytes: manifest.quality.maxDetailBytes,
      halvedMeshShare: national.halvedMeshShare,
      halvedPopulationShare2020: national.halvedPopulationShare2020,
      sensitivityLeaders: national.sensitivity.map((row) => [row.ratio, row.topAreaCodes]),
      rankCorrelationWithPopulationChange: national.rankCorrelationWithPopulationChange,
      rankCorrelationMeshVsPopulationShare: national.rankCorrelationMeshVsPopulationShare,
      sourceLabelledMunicipalityCodes: [...notedCodes].sort(),
      unnamedMunicipalityCodes: [...unnamedCodes].sort(),
      files: outputs.size,
      remoteWrites: 0,
    })
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
