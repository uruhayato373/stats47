#!/usr/bin/env tsx

import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

import { PREFECTURE_COUNT, fetchPrefectures, to2DigitPrefCode, to5DigitPrefCode } from '@stats47/area';
import {
  FLOOD_ARCHIVES,
  assertFloodArchiveKeys,
} from '../../geo-analysis/flood-inputs';

import {
  assertFloodConservation,
  assertLandPriceConservation,
} from '../../geo-analysis/content-details';
import {
  LOW_ELEVATION_PRIMARY_METRIC_KEY,
  LOW_ELEVATION_SLUG,
  assertGeoLowElevationConservation,
  isCanonicalGeoJsonBody,
  lowElevationCensusPopulation,
  parseGeoLowElevationManifest,
  parseGeoLowElevationPrefDetail,
} from '../../geo-analysis/low-elevation-population';
import {
  DISTRICT_CHANGE_DEFINITION_FILES,
  DISTRICT_CHANGE_PRIMARY_METRIC_KEY,
  DISTRICT_CHANGE_SLUG,
  DISTRICT_CHANGE_STAGE_IDS,
  assertGeoDistrictChangeConservation,
  districtChangeComputedCaveats,
  parseGeoDistrictChangeManifest,
  parseGeoDistrictChangePrefDetail,
  summarizeDistrictChangeNational,
  type GeoDistrictChangePrefDetail,
} from '../../geo-analysis/district-change';
import { DISTRICT_CHANGE_DEFINITION } from '../../geo-analysis/district-change-definition';
import { assertStationAccessConservation } from '../../geo-analysis/station-access';
import {
  assertPublicFacilityConservation,
  createPublicFacilitySearch,
  validatePublicFacilityDetail,
} from '../../geo-analysis/public-facility-access';
import { PUBLIC_FACILITY_INPUTS } from '../../geo-analysis/public-facility-inputs';
import {
  GEO_STATION_ACCESS_MANIFEST_KEY,
  geoAnalysisManifestKey,
  geoAnalysisPrefKey,
  geoStationAccessPrefKey,
} from '../../geo-analysis/snapshot';

import { GIS_DATASETS } from '../datasets';
import { assertKsjPublicStructuredOutputAllowed } from '../license-policy';

import type {
  GeoAnalysisArtifactEvidence,
  GeoAnalysisEvidenceManifest,
  GeoAnalysisSnapshot,
  GeoFloodPrefDetail,
  GeoLandPricePrefDetail,
  GeoStationAccessPrefDetail,
  GeoPublicFacilityPrefDetail,
  GeoPublicFacilitySourceSnapshot,
  GeoPublicFacilityPoint,
} from '../../geo-analysis/snapshot';

const LOCAL_R2_ROOT = path.resolve('.local/r2');

function readArtifact<T>(key: string): { value: T; body: Buffer } {
  const filePath = path.join(LOCAL_R2_ROOT, key);
  if (!fs.existsSync(filePath)) throw new Error(`artifact欠落: ${key}`);
  const body = fs.readFileSync(filePath);
  return { value: JSON.parse(body.toString('utf8')) as T, body };
}

function assertArtifactEvidence(
  evidence: GeoAnalysisArtifactEvidence,
  body: Buffer
): void {
  const actualSha256 = createHash('sha256').update(body).digest('hex');
  if (evidence.bytes !== body.byteLength) {
    throw new Error(
      `${evidence.key}: bytes不一致 manifest=${evidence.bytes} actual=${body.byteLength}`
    );
  }
  if (evidence.sha256 !== actualSha256) {
    throw new Error(`${evidence.key}: sha256不一致`);
  }
}

function assertDetailShape(
  value: GeoStationAccessPrefDetail,
  areaCode: string
): void {
  if (
    value.schemaVersion !== 1 ||
    value.slug !== 'population-station-access' ||
    value.areaCode !== areaCode ||
    value.accessRadiusMeters !== 800 ||
    value.meshMethod !== 'center-point' ||
    !Array.isArray(value.meshes) ||
    !Array.isArray(value.stations) ||
    value.meshes.length === 0
  ) {
    throw new Error(`${areaCode}: detail schema不良`);
  }
  const meshIds = new Set(value.meshes.map((mesh) => mesh[0]));
  if (meshIds.size !== value.meshes.length) {
    throw new Error(`${areaCode}: meshId重複`);
  }
}

function stageOutput(
  manifest: GeoAnalysisEvidenceManifest,
  stageId: string,
  key: string
): GeoAnalysisArtifactEvidence {
  const stage = manifest.stages.find((current) => current.id === stageId);
  const output = stage?.outputs.find((current) => current.key === key);
  if (!stage || !output) {
    throw new Error(`${stageId}: output欠落 ${key}`);
  }
  return output;
}

function assertManifestBase(
  manifest: GeoAnalysisEvidenceManifest,
  expectedSlug: string
): void {
  if (
    manifest.schemaVersion !== 1 ||
    manifest.slug !== expectedSlug ||
    manifest.quality.expectedAreas !== PREFECTURE_COUNT ||
    manifest.quality.detailAreas !== PREFECTURE_COUNT ||
    manifest.quality.conservationChecks !== PREFECTURE_COUNT ||
    manifest.quality.sourceRecords <= 0 ||
    manifest.quality.derivedRecords <= 0
  ) {
    throw new Error(`${expectedSlug}: manifest schema/quality不良`);
  }
  for (const input of manifest.inputs) {
    if (
      (input.role === 'context-only' && input.usedInCalculation) ||
      (input.role === 'calculation-input' && !input.usedInCalculation)
    ) {
      throw new Error(`${input.layerId}: layer roleと計算利用フラグが不一致`);
    }
  }
}

function auditLandPrice(): void {
  const { value: manifest } = readArtifact<GeoAnalysisEvidenceManifest>(
    geoAnalysisManifestKey('population-land-price')
  );
  assertManifestBase(manifest, 'population-land-price');
  const { value: aggregate, body: aggregateBody } =
    readArtifact<GeoAnalysisSnapshot>(manifest.aggregate.key);
  assertArtifactEvidence(manifest.aggregate, aggregateBody);
  if (aggregate.rows.length !== PREFECTURE_COUNT) {
    throw new Error(
      `population-land-price: aggregate coverage ${aggregate.rows.length}/47`
    );
  }
  let maxDetailBytes = 0;
  let populatedMeshes = 0;
  let sourceRecords = 0;
  let joinedRecords = 0;
  for (const prefecture of fetchPrefectures()) {
    const key = geoAnalysisPrefKey(
      'population-land-price',
      to2DigitPrefCode(prefecture.prefCode)
    );
    const { value: detail, body } = readArtifact<GeoLandPricePrefDetail>(key);
    if (
      detail.schemaVersion !== 1 ||
      detail.slug !== 'population-land-price' ||
      detail.areaCode !== prefecture.prefCode ||
      detail.meshes.length === 0 ||
      detail.landPricePoints.length === 0 ||
      new Set(detail.meshes.map((mesh) => mesh[0])).size !==
        detail.meshes.length ||
      new Set(detail.landPricePoints.map((point) => point[0])).size !==
        detail.landPricePoints.length
    ) {
      throw new Error(`${key}: detail schema不良`);
    }
    for (const stageId of [
      'population-mesh',
      'residential-land-price-points',
      'land-price-mesh-join',
    ]) {
      assertArtifactEvidence(stageOutput(manifest, stageId, key), body);
    }
    const aggregateRow = aggregate.rows.find(
      (row) => row.areaCode === prefecture.prefCode
    );
    if (!aggregateRow) throw new Error(`${prefecture.prefCode}: aggregate欠落`);
    assertLandPriceConservation(detail, aggregateRow);
    maxDetailBytes = Math.max(maxDetailBytes, body.byteLength);
    populatedMeshes += detail.meshes.length;
    sourceRecords += detail.meshes.length + detail.landPricePoints.length;
    joinedRecords += detail.pointMeshIds.length;
  }
  if (
    manifest.quality.maxDetailBytes !== maxDetailBytes ||
    manifest.quality.populatedMeshes !== populatedMeshes ||
    manifest.quality.sourceRecords !== sourceRecords ||
    manifest.quality.derivedRecords !== joinedRecords
  ) {
    throw new Error('population-land-price: manifest quality集計不一致');
  }
  console.log(
    `✅ population-land-price: 47/47 areas / conservation 47/47 / max ${(maxDetailBytes / 1_000_000).toFixed(2)} MB`
  );
}

function auditFlood(): void {
  const { value: manifest } = readArtifact<GeoAnalysisEvidenceManifest>(
    geoAnalysisManifestKey('population-flood-risk')
  );
  assertManifestBase(manifest, 'population-flood-risk');
  assertFloodArchiveKeys(
    manifest.inputs
      .filter((input) => input.datasetId === 'A31b')
      .map((input) => input.key)
  );
  const { value: aggregate, body: aggregateBody } =
    readArtifact<GeoAnalysisSnapshot>(manifest.aggregate.key);
  assertArtifactEvidence(manifest.aggregate, aggregateBody);
  if (aggregate.rows.length !== PREFECTURE_COUNT) {
    throw new Error(
      `population-flood-risk: aggregate coverage ${aggregate.rows.length}/47`
    );
  }
  const floodSourceStage = manifest.stages.find(
    (stage) => stage.id === 'flood-maximum-polygons'
  );
  if (!floodSourceStage) {
    throw new Error('population-flood-risk: 洪水入力のlineageがありません');
  }
  assertFloodArchiveKeys(floodSourceStage.outputs.map((output) => output.key));
  for (const evidence of floodSourceStage.outputs) {
    const input = manifest.inputs.find((input) => input.key === evidence.key);
    if (
      !input ||
      input.sha256 !== evidence.sha256 ||
      input.bytes !== evidence.bytes ||
      input.role !== 'calculation-input' ||
      !input.usedInCalculation
    ) {
      throw new Error(`洪水入力とsource段階の証跡不一致: ${evidence.key}`);
    }
    const filePath = path.join(LOCAL_R2_ROOT, evidence.key);
    if (!fs.existsSync(filePath))
      throw new Error(`artifact欠落: ${evidence.key}`);
    const body = fs.readFileSync(filePath);
    assertArtifactEvidence(evidence, body);
  }
  let maxDetailBytes = 0;
  let populatedMeshes = 0;
  let exposedMeshes = 0;
  for (const prefecture of fetchPrefectures()) {
    const key = geoAnalysisPrefKey(
      'population-flood-risk',
      to2DigitPrefCode(prefecture.prefCode)
    );
    const { value: detail, body } = readArtifact<GeoFloodPrefDetail>(key);
    if (
      detail.schemaVersion !== 1 ||
      detail.slug !== 'population-flood-risk' ||
      detail.areaCode !== prefecture.prefCode ||
      detail.meshMethod !== 'center-point' ||
      detail.meshes.length === 0 ||
      new Set(detail.meshes.map((mesh) => mesh[0])).size !==
        detail.meshes.length
    ) {
      throw new Error(`${key}: detail schema不良`);
    }
    for (const stageId of [
      'population-mesh',
      'flood-center-point-containment',
    ]) {
      assertArtifactEvidence(stageOutput(manifest, stageId, key), body);
    }
    const aggregateRow = aggregate.rows.find(
      (row) => row.areaCode === prefecture.prefCode
    );
    if (!aggregateRow) throw new Error(`${prefecture.prefCode}: aggregate欠落`);
    assertFloodConservation(detail, aggregateRow);
    maxDetailBytes = Math.max(maxDetailBytes, body.byteLength);
    populatedMeshes += detail.meshes.length;
    exposedMeshes += detail.summary.exposedMeshCount;
  }
  const sourceRecords =
    populatedMeshes +
    floodSourceStage.outputs.reduce(
      (sum, output) => sum + output.recordCount,
      0
    );
  if (
    aggregate.dataQuality.inputCounts.floodZipFiles !== FLOOD_ARCHIVES.length ||
    aggregate.dataQuality.inputCounts.floodFeatures !==
      sourceRecords - populatedMeshes ||
    aggregate.dataQuality.inputCounts.populatedMeshes !== populatedMeshes
  ) {
    throw new Error('population-flood-risk: aggregate入力件数不一致');
  }
  if (
    manifest.quality.maxDetailBytes !== maxDetailBytes ||
    manifest.quality.populatedMeshes !== populatedMeshes ||
    manifest.quality.exposedMeshes !== exposedMeshes ||
    manifest.quality.derivedRecords !== exposedMeshes ||
    manifest.quality.sourceRecords !== sourceRecords
  ) {
    throw new Error('population-flood-risk: manifest quality集計不一致');
  }
  console.log(
    `✅ population-flood-risk: 47/47 areas / conservation 47/47 / max ${(maxDetailBytes / 1_000_000).toFixed(2)} MB`
  );
}

function auditPublicFacility(): void {
  const slug = 'population-public-facility-access';
  const prefix = `app/geo/${slug}`;
  const { value: manifest } = readArtifact<GeoAnalysisEvidenceManifest>(
    `${prefix}/manifest.json`
  );
  assertManifestBase(manifest, slug);
  const { value: aggregate, body } = readArtifact<GeoAnalysisSnapshot>(
    `${prefix}/item.json`
  );
  assertArtifactEvidence(manifest.aggregate, body);
  if (
    aggregate.rows.length !== PREFECTURE_COUNT ||
    new Set(aggregate.rows.map((row) => row.areaCode)).size !== PREFECTURE_COUNT ||
    manifest.inputs.length !== 94
  )
    throw new Error('公共施設: 47県/94入力の契約違反');
  const points: GeoPublicFacilityPoint[] = [];
  const inputKeys = new Set(manifest.inputs.map((input) => input.key));
  for (const pin of PUBLIC_FACILITY_INPUTS) {
    for (const [key, expected] of [
      [`gis/mlit-ksj/P05/22/${pin.pref}.geojson`, pin.facilities],
      [`gis/mlit-ksj/mesh1000r6/24/${pin.pref}.topojson`, pin.population],
    ] as const) {
      if (!inputKeys.delete(key))
        throw new Error(`公共施設: 入力の重複/欠落 ${key}`);
      const input = manifest.inputs.find((input) => input.key === key)!;
      if (
        input.sha256 !== expected.sha256 ||
        input.bytes !== expected.bytes ||
        !input.usedInCalculation ||
        input.role !== 'calculation-input'
      )
        throw new Error(`公共施設: 原典pin不一致 ${key}`);
      // Population originals may remain in the verified private local cache; do not fetch during audit.
      const localPath = path.join(LOCAL_R2_ROOT, key);
      const sourcePath = fs.existsSync(localPath)
        ? localPath
        : path.resolve(
            '.local/verification/themes/public-facility-inputs',
            `${pin.pref}.topojson`
          );
      assertArtifactEvidence(
        { ...input, recordCount: 0 },
        fs.readFileSync(sourcePath)
      );
    }
    const key = `${prefix}/source/${pin.pref}.json`;
    const { value: source, body: sourceBody } =
      readArtifact<GeoPublicFacilitySourceSnapshot>(key);
    const evidence = stageOutput(manifest, 'public-facility-points', key);
    assertArtifactEvidence(evidence, sourceBody);
    if (
      source.slug !== slug ||
      source.areaCode !== to5DigitPrefCode(pin.pref) ||
      source.facilities.length !== evidence.recordCount ||
      source.facilities.some((point) => !point[2].startsWith(pin.pref))
    )
      throw new Error(`公共施設: 原典施設の県帰属/件数 ${pin.pref}`);
    const { value: raw } = readArtifact<{
      features: Array<{
        properties: Record<string, string>;
        geometry: { coordinates: [number, number] };
      }>;
    }>(`gis/mlit-ksj/P05/22/${pin.pref}.geojson`);
    if (raw.features.length !== source.facilities.length)
      throw new Error(`公共施設: 原典施設の欠落 ${pin.pref}`);
    raw.features.forEach((feature, index) => {
      const props = feature.properties;
      const expected = [
        points.length + index,
        `P05-22:${pin.pref}:${index}`,
        props.P05_001,
        props.P05_002,
        props.P05_003,
        ...feature.geometry.coordinates,
      ];
      if (JSON.stringify(expected) !== JSON.stringify(source.facilities[index]))
        throw new Error(
          `公共施設: 原典施設から途中artifactへの変換不一致 ${pin.pref}/${index}`
        );
    });
    points.push(...source.facilities);
  }
  if (inputKeys.size || points.length !== 79532)
    throw new Error('公共施設: 原典入力集合の不一致');
  const search = createPublicFacilitySearch(points);
  let meshes = 0,
    maxDetailBytes = 0;
  for (const pref of fetchPrefectures()) {
    const key = `${prefix}/pref/${to2DigitPrefCode(pref.prefCode)}.json`;
    const { value: detail, body: detailBody } =
      readArtifact<GeoPublicFacilityPrefDetail>(key);
    if (detail.areaCode !== pref.prefCode)
      throw new Error(`公共施設: 県詳細の取り違え ${key}`);
    validatePublicFacilityDetail(detail);
    assertPublicFacilityConservation(
      detail,
      aggregate.rows.find((row) => row.areaCode === detail.areaCode)
    );
    for (const id of ['population-mesh', 'nearest-facility-distance']) {
      const evidence = stageOutput(manifest, id, key);
      assertArtifactEvidence(evidence, detailBody);
      if (evidence.recordCount !== detail.meshes.length)
        throw new Error(`${key}: 段階のメッシュ件数不一致`);
    }
    const byIndex = new Map(
      detail.facilities.map((point) => [point[0], point])
    );
    for (const point of detail.facilities) {
      if (JSON.stringify(points[point[0]]) !== JSON.stringify(point))
        throw new Error(`${key}: 原典と施設座標/識別子の不一致`);
    }
    for (const mesh of detail.meshes)
      for (const [group, offset] of [
        ['administrative', 5],
        ['meeting', 8],
      ] as const) {
        const nearest = search(mesh[1], mesh[2], group);
        const storedDistance = offset === 5 ? mesh[6] : mesh[9];
        if (
          nearest.point[1] !== byIndex.get(mesh[offset])?.[1] ||
          Math.abs(nearest.distanceMeters - storedDistance) > 1e-5
        )
          throw new Error(`${key}: 全国最近傍と県詳細の不一致`);
      }
    meshes += detail.meshes.length;
    maxDetailBytes = Math.max(maxDetailBytes, detailBody.length);
  }
  if (
    meshes !== 177791 ||
    manifest.quality.derivedRecords !== meshes ||
    manifest.quality.maxDetailBytes !== maxDetailBytes
  )
    throw new Error('公共施設: 全県品質集計不一致');
  console.log(
    `✅ ${slug}: 47/47 areas / 94 source hashes / ${meshes * 2} national nearest checks / conservation 47/47`
  );
}

/**
 * 標高の低い土地に住む人口。生成物(.local/r2)を再読込して、承認済み入力集合・商用公開gate・
 * 正準JSON・3段階で同一のSHA/bytes・47県の再計算と保存則・国勢調査人口との一致を検査する。
 */
function auditLowElevation(): void {
  const slug = LOW_ELEVATION_SLUG;
  const prefix = `app/geo/${slug}`;
  // 商用公開gate: 入力2データセットとも、公開構造化artifactを許可する条件であること。
  for (const dataId of ['G04-a', 'mesh1000r6']) {
    const dataset = GIS_DATASETS.find((d) => d.dataId === dataId);
    if (!dataset) throw new Error(`${slug}: ${dataId} が datasets.ts に未登録`);
    assertKsjPublicStructuredOutputAllowed({
      dataId,
      license: dataset.license,
      output: `${prefix}/{item,manifest,pref/*}.json`,
    });
  }
  const { value: raw, body: manifestBody } = readArtifact<unknown>(
    geoAnalysisManifestKey(slug)
  );
  // manifest 自身は SHA を持てないので、再直列化とバイトが一致すること(キー順を含む)で正準性を保証する。
  if (!isCanonicalGeoJsonBody(raw, manifestBody))
    throw new Error(`${slug}: manifestが正準JSON(compact)ではない(整数風キーの並びなど)`);
  const manifest = parseGeoLowElevationManifest(raw);
  if (!manifest) throw new Error(`${slug}: manifest契約(承認済み入力集合・段階・品質)不一致`);
  // 定義 = 生成スクリプト本体。変更後に再生成していない生成物は公開しない。
  const builder = fs.readFileSync(
    path.resolve('packages/gis/src/geo-analysis/low-elevation-population-overlay.py')
  );
  if (createHash('sha256').update(builder).digest('hex') !== manifest.definitionSha256)
    throw new Error(`${slug}: 生成スクリプトが変更されている。再生成が必要`);
  const { value: aggregate, body: aggregateBody } =
    readArtifact<GeoAnalysisSnapshot>(manifest.aggregate.key);
  assertArtifactEvidence(manifest.aggregate, aggregateBody);
  if (
    JSON.stringify(aggregate, null, 2) + '\n' !== aggregateBody.toString('utf8')
  )
    throw new Error(`${slug}: itemが正準JSON(2スペース)ではない`);
  if (
    aggregate.rows.length !== PREFECTURE_COUNT ||
    aggregate.primaryMetricKey !== LOW_ELEVATION_PRIMARY_METRIC_KEY ||
    aggregate.generatedAt !== manifest.generatedAt
  )
    throw new Error(`${slug}: aggregate coverage/版不一致`);
  for (const row of aggregate.rows) {
    const value = row.values[LOW_ELEVATION_PRIMARY_METRIC_KEY];
    const rank =
      1 + aggregate.rows.filter((other) => (other.values[LOW_ELEVATION_PRIMARY_METRIC_KEY] ?? 0) > (value ?? 0)).length;
    if (value === null || rank !== row.rank) throw new Error(`${row.areaCode}: rank不一致`);
  }
  // 表は「高い順」と案内するため、配信順は順位順であること。
  if (aggregate.rows.some((row, i) => i > 0 && row.rank < aggregate.rows[i - 1]!.rank))
    throw new Error(`${slug}: rowsが順位順ではない`);
  let meshes = 0;
  let maxDetailBytes = 0;
  for (const pref of fetchPrefectures()) {
    const key = geoAnalysisPrefKey(slug, to2DigitPrefCode(pref.prefCode));
    const { value, body } = readArtifact<unknown>(key);
    if (JSON.stringify(value) + '\n' !== body.toString('utf8'))
      throw new Error(`${key}: 正準JSON(compact)ではない`);
    const detail = parseGeoLowElevationPrefDetail(value, pref.prefCode);
    if (!detail) throw new Error(`${key}: 県詳細の契約/再計算不一致`);
    for (const id of ['population-mesh', 'elevation-mesh', 'mesh-code-join']) {
      const evidence = stageOutput(manifest, id, key);
      assertArtifactEvidence(evidence, body);
      if (evidence.recordCount !== detail.meshes.length)
        throw new Error(`${key}: ${id}の件数不一致`);
    }
    const row = aggregate.rows.find((r) => r.areaCode === pref.prefCode);
    if (!row) throw new Error(`${pref.prefCode}: aggregate欠落`);
    assertGeoLowElevationConservation(detail, row);
    if (detail.summary.conservation.censusPopulation2020 !== lowElevationCensusPopulation(manifest, pref.prefCode))
      throw new Error(`${key}: 国勢調査人口がmanifestの基準と不一致`);
    meshes += detail.meshes.length;
    maxDetailBytes = Math.max(maxDetailBytes, body.byteLength);
  }
  if (
    meshes !== manifest.quality.populatedMeshes ||
    maxDetailBytes !== manifest.quality.maxDetailBytes
  )
    throw new Error(`${slug}: 全県品質集計不一致`);
  console.log(
    `✅ ${slug}: 47/47 areas / ${manifest.inputs.length} source hashes / ${meshes} meshes / conservation 47/47 / max ${(maxDetailBytes / 1_000_000).toFixed(2)} MB`
  );
}

/**
 * 市区町村の中の人口の残り方。生成物(.local/r2)を再読込して、商用公開gate・承認済み入力集合・定義のSHA・
 * 正準JSON・3段階で同じSHA/bytes・47県のメッシュ行からの再計算・県詳細と集計行の一致・全国の件数を検査する。
 */
function auditDistrictChange(): void {
  const slug = DISTRICT_CHANGE_SLUG;
  const prefix = `app/geo/${slug}`;
  for (const dataId of ['m500r6', 'mesh1000r6']) {
    const dataset = GIS_DATASETS.find((d) => d.dataId === dataId);
    if (!dataset) throw new Error(`${slug}: ${dataId} が datasets.ts に未登録`);
    assertKsjPublicStructuredOutputAllowed({
      dataId,
      license: dataset.license,
      output: `${prefix}/{item,manifest,pref/*}.json`,
    });
  }
  const { value: raw, body: manifestBody } = readArtifact<unknown>(
    geoAnalysisManifestKey(slug)
  );
  if (!isCanonicalGeoJsonBody(raw, manifestBody))
    throw new Error(`${slug}: manifestが正準JSON(compact)ではない`);
  const manifest = parseGeoDistrictChangeManifest(raw);
  if (!manifest) throw new Error(`${slug}: manifest契約(承認済み入力集合・段階・品質)不一致`);
  // 定義 = 区分と検証の関数・配信定義・承認済み入力・生成スクリプト。変更後に再生成していない生成物は公開しない。
  const definition = createHash('sha256')
    .update(Buffer.concat(DISTRICT_CHANGE_DEFINITION_FILES.map((file) => fs.readFileSync(path.resolve(file)))))
    .digest('hex');
  if (definition !== manifest.definitionSha256)
    throw new Error(`${slug}: 定義(関数・入力集合・生成スクリプト)が変更されている。再生成が必要`);
  const { value: aggregate, body: aggregateBody } =
    readArtifact<GeoAnalysisSnapshot>(manifest.aggregate.key);
  assertArtifactEvidence(manifest.aggregate, aggregateBody);
  if (!isCanonicalGeoJsonBody(aggregate, aggregateBody, true))
    throw new Error(`${slug}: itemが正準JSON(2スペース)ではない`);
  if (
    aggregate.rows.length !== PREFECTURE_COUNT ||
    aggregate.primaryMetricKey !== DISTRICT_CHANGE_PRIMARY_METRIC_KEY ||
    aggregate.generatedAt !== manifest.generatedAt
  )
    throw new Error(`${slug}: aggregate coverage/版不一致`);
  for (const row of aggregate.rows) {
    const value = row.values[DISTRICT_CHANGE_PRIMARY_METRIC_KEY];
    const rank =
      1 + aggregate.rows.filter((other) => (other.values[DISTRICT_CHANGE_PRIMARY_METRIC_KEY] ?? 0) > (value ?? 0)).length;
    if (value === null || value === undefined || rank !== row.rank)
      throw new Error(`${row.areaCode}: rank不一致`);
  }
  if (aggregate.rows.some((row, i) => i > 0 && row.rank < aggregate.rows[i - 1]!.rank))
    throw new Error(`${slug}: rowsが順位順ではない`);
  let meshes = 0;
  let parentMeshes = 0;
  let halvedMeshes = 0;
  let maxDetailBytes = 0;
  const national = [0, 0];
  const details: GeoDistrictChangePrefDetail[] = [];
  for (const pref of fetchPrefectures()) {
    const key = geoAnalysisPrefKey(slug, to2DigitPrefCode(pref.prefCode));
    const { value, body } = readArtifact<unknown>(key);
    if (!isCanonicalGeoJsonBody(value, body)) throw new Error(`${key}: 正準JSON(compact)ではない`);
    const detail = parseGeoDistrictChangePrefDetail(value, pref.prefCode);
    if (!detail) throw new Error(`${key}: 県詳細の契約/再計算不一致`);
    if (detail.generatedAt !== manifest.generatedAt) throw new Error(`${key}: 生成時刻がmanifestと不一致`);
    const expectedRecords = [
      detail.meshes.length,
      detail.summary.conservation.parentMeshCount,
      detail.meshes.length,
    ];
    DISTRICT_CHANGE_STAGE_IDS.slice(0, 3).forEach((id, index) => {
      const evidence = stageOutput(manifest, id, key);
      assertArtifactEvidence(evidence, body);
      if (evidence.recordCount !== expectedRecords[index])
        throw new Error(`${key}: ${id}の件数不一致`);
    });
    assertGeoDistrictChangeConservation(
      detail,
      aggregate.rows.find((r) => r.areaCode === pref.prefCode)
    );
    details.push(detail);
    meshes += detail.meshes.length;
    parentMeshes += detail.summary.conservation.parentMeshCount;
    halvedMeshes += detail.summary.halvedMeshCount;
    national[0] += Math.round(detail.summary.population2020 * 10000);
    national[1] += Math.round(detail.summary.population2050 * 10000);
    maxDetailBytes = Math.max(maxDetailBytes, body.byteLength);
  }
  const quality = manifest.quality as unknown as Record<string, number>;
  const counts = aggregate.dataQuality.inputCounts;
  if (
    meshes !== quality.populatedMeshes ||
    parentMeshes !== quality.parentMeshes ||
    halvedMeshes !== quality.halvedMeshes ||
    maxDetailBytes !== quality.maxDetailBytes ||
    counts.populationMeshes500m !== meshes ||
    counts.parentMeshes1km !== parentMeshes ||
    counts.halvedMeshes !== halvedMeshes
  )
    throw new Error(`${slug}: 全県品質集計不一致`);
  // 全国の集計 (区分・人口規模・線の感度・順位相関) は県詳細から再計算し、manifest と完全一致を要求する。
  const recomputedNational = summarizeDistrictChangeNational(details);
  if (
    JSON.stringify(recomputedNational) !==
    JSON.stringify((manifest as unknown as { national: unknown }).national)
  )
    throw new Error(`${slug}: 全国の集計がmanifestと不一致`);
  // 県の並びを断定しない注意点は、全国の集計から作った文と一致すること (手で書き換えた数値を通さない)。
  const expectedCaveats = [
    ...DISTRICT_CHANGE_DEFINITION.caveats,
    ...districtChangeComputedCaveats(
      recomputedNational,
      new Map(details.map((detail) => [detail.areaCode, detail.areaName]))
    ),
  ];
  if (JSON.stringify(aggregate.caveats) !== JSON.stringify(expectedCaveats))
    throw new Error(`${slug}: 注意点が配信定義と全国の集計から作った文と不一致`);
  console.log(
    `✅ ${slug}: 47/47 areas / ${manifest.inputs.length} source hashes / 500m ${meshes} meshes = 1km ${parentMeshes} parents / conservation 47/47 / national ${Math.round(national[0]! / 10000)} → ${Math.round(national[1]! / 10000)} / max ${(maxDetailBytes / 1_000_000).toFixed(2)} MB`
  );
}

function main(): void {
  if (process.argv.includes('--district-change-only')) {
    auditDistrictChange();
    return;
  }
  if (process.argv.includes('--low-elevation-only')) {
    auditLowElevation();
    return;
  }
  if (process.argv.includes('--public-facility-only')) {
    auditPublicFacility();
    return;
  }
  auditLandPrice();
  auditFlood();
  const { value: manifest } = readArtifact<GeoAnalysisEvidenceManifest>(
    GEO_STATION_ACCESS_MANIFEST_KEY
  );
  assertManifestBase(manifest, 'population-station-access');
  const contextStage = manifest.stages.find(
    (stage) => stage.id === 'station-passenger-context'
  );
  if (
    contextStage?.role !== 'context-only' ||
    !contextStage.outputs.every((output) => output.recordCount > 0)
  ) {
    throw new Error('駅別乗降客数contextの契約不良');
  }

  const { value: aggregate, body: aggregateBody } =
    readArtifact<GeoAnalysisSnapshot>(manifest.aggregate.key);
  assertArtifactEvidence(manifest.aggregate, aggregateBody);
  if (aggregate.rows.length !== PREFECTURE_COUNT) {
    throw new Error(`aggregate coverage不良: ${aggregate.rows.length}/47`);
  }

  let maxDetailBytes = 0;
  let accessibleMeshes = 0;
  for (const prefecture of fetchPrefectures()) {
    const prefCode2 = to2DigitPrefCode(prefecture.prefCode);
    const key = geoStationAccessPrefKey(prefCode2);
    const { value: detail, body } =
      readArtifact<GeoStationAccessPrefDetail>(key);
    assertDetailShape(detail, prefecture.prefCode);

    const populationEvidence = stageOutput(manifest, 'population-mesh', key);
    const stationEvidence = stageOutput(
      manifest,
      'station-representative-points',
      key
    );
    const accessEvidence = stageOutput(manifest, 'station-access-800m', key);
    assertArtifactEvidence(populationEvidence, body);
    assertArtifactEvidence(stationEvidence, body);
    assertArtifactEvidence(accessEvidence, body);
    if (
      populationEvidence.recordCount !== detail.meshes.length ||
      stationEvidence.recordCount !== detail.stations.length ||
      accessEvidence.recordCount !== detail.summary.accessibleMeshCount
    ) {
      throw new Error(`${key}: stage recordCount不一致`);
    }

    const aggregateRow = aggregate.rows.find(
      (row) => row.areaCode === prefecture.prefCode
    );
    if (!aggregateRow) throw new Error(`${prefecture.prefCode}: aggregate欠落`);
    assertStationAccessConservation(detail, aggregateRow);
    maxDetailBytes = Math.max(maxDetailBytes, body.byteLength);
    accessibleMeshes += detail.summary.accessibleMeshCount;
  }

  if (
    manifest.quality.detailAreas !== PREFECTURE_COUNT ||
    manifest.quality.conservationChecks !== PREFECTURE_COUNT ||
    manifest.quality.maxDetailBytes !== maxDetailBytes ||
    manifest.quality.accessibleMeshes !== accessibleMeshes
  ) {
    throw new Error('manifest quality集計不一致');
  }

  console.log(
    `✅ Geo分析artifact: 47/47 areas / conservation 47/47 / max ${(maxDetailBytes / 1_000_000).toFixed(2)} MB`
  );
  auditLowElevation();
}

main();
