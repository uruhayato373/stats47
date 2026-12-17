import { createHash } from 'node:crypto';

import {
  PREFECTURE_AREA_CODES,
  PREFECTURE_COUNT,
  fetchPrefectures,
  to2DigitPrefCode,
} from '@stats47/area';
import {
  DISTRICT_CHANGE_ATTRIBUTION,
  DISTRICT_CHANGE_DEFINITION,
  DISTRICT_CHANGE_SLUG,
  buildDistrictChangePrefDetail,
  districtChangeAggregateValues,
  summarizeDistrictChangeNational,
} from '@stats47/gis';

import {
  DISTRICT_CHANGE_M1000_FILES,
  DISTRICT_CHANGE_M500_FILES,
} from '../../../../../../../packages/gis/src/geo-analysis/district-change-inputs';

export { DISTRICT_CHANGE_SLUG };
export const DISTRICT_CHANGE_FIXTURE_GENERATED_AT = '2026-11-30T05:00:00.000Z';
/** 県詳細まで持つ県 (鳥取県)。ほかの県は manifest の行だけを持つ。 */
export const DISTRICT_CHANGE_FIXTURE_AREA_CODE = '31000';
/** 承認済み入力の件数に合わせるための残りの件数を持たせる県 (県詳細は持たない)。 */
const REMAINDER_AREA_CODE = '01000';
const prefix = `app/geo/${DISTRICT_CHANGE_SLUG}`;

function canonical(value: unknown, pretty: boolean) {
  const body = `${JSON.stringify(value, null, pretty ? 2 : undefined)}\n`;
  return {
    sha256: createHash('sha256').update(body).digest('hex'),
    bytes: Buffer.byteLength(body),
  };
}

/** 区分の境界と、名称の無いコード・またがる区画・秘匿記号を含む小さな県詳細。実際の分布ではなく、契約と検算の確認用。 */
export function districtChangeDetailFixture() {
  return buildDistrictChangePrefDetail({
    generatedAt: DISTRICT_CHANGE_FIXTURE_GENERATED_AT,
    areaCode: DISTRICT_CHANGE_FIXTURE_AREA_CODE,
    areaName: '鳥取県',
    cells: [
      { meshId: '523351131', municipalityCode: '31401', population2020: 20, population2050: 10.0001, secrecy2050: null },
      { meshId: '523351132', municipalityCode: '31401', population2020: 15, population2050: 15, secrecy2050: null },
      { meshId: '523351133', municipalityCode: '31401', population2020: 20, population2050: 10, secrecy2050: '@' },
      { meshId: '523351134', municipalityCode: '31402', population2020: 3, population2050: 0.9999, secrecy2050: '*' },
      { meshId: '523351141', municipalityCode: '31401_31402', population2020: 7.0021, population2050: 0, secrecy2050: null },
    ],
    parents: [
      { meshId: '52335113', population2020: 58, population2050: 36 },
      { meshId: '52335114', population2020: 7.0021, population2050: 0 },
    ],
    municipalityNames: new Map([['31401', '日南町']]),
  });
}

/**
 * 全国の集計。県詳細 1 県から作り、区画数だけを manifest の件数 (承認済み入力の合計) に合わせる。
 * 区画数の残りは、区分と人口帯の先頭に寄せる (半分以下の件数は県詳細のまま)。
 */
function nationalFixture(detail: ReturnType<typeof districtChangeDetailFixture>, meshTotal: number) {
  const base = summarizeDistrictChangeNational([detail]);
  const rest = meshTotal - base.meshCount;
  const pad = <T extends { meshCount: number }>(rows: readonly T[]) =>
    rows.map((row, index) => (index === 0 ? { ...row, meshCount: row.meshCount + rest } : row));
  return {
    ...base,
    meshCount: meshTotal,
    classes: pad(base.classes),
    populationBands: pad(base.populationBands),
    sensitivity: base.sensitivity.map((row) => ({ ...row, topAreaCodes: PREFECTURE_AREA_CODES.slice(0, 3) })),
    sensitivityByArea: PREFECTURE_AREA_CODES.map((areaCode) => ({
      areaCode,
      meshShares: detail.summary.sensitivity.map((row) => row.meshShare),
      populationShares: detail.summary.sensitivity.map((row) => row.populationShare),
    })),
  };
}

/**
 * manifest・集計・県詳細 1 県の束。manifest は承認済み入力 (105 ファイル) と件数の合計まで本物と同じ契約を満たす。
 * 県詳細を持つのは 1 県だけなので、件数の残りは別の 1 県の行に寄せる (その県の県詳細は読めない)。
 */
export function districtChangeBundleFixture() {
  const detail = districtChangeDetailFixture();
  const detailEvidence = canonical(detail, false);
  const meshTotal = DISTRICT_CHANGE_M500_FILES.reduce((sum, file) => sum + file[3], 0);
  const parentTotal = DISTRICT_CHANGE_M1000_FILES.reduce((sum, file) => sum + file[3], 0);
  const parentCount = detail.summary.conservation.parentMeshCount;
  const others = PREFECTURE_COUNT - 2;

  const values = districtChangeAggregateValues(detail);
  const names = new Map(fetchPrefectures().map((pref) => [pref.prefCode, pref.prefName]));
  const unranked = PREFECTURE_AREA_CODES.map((areaCode, index) => ({
    areaCode,
    areaName: names.get(areaCode) ?? areaCode,
    values:
      areaCode === DISTRICT_CHANGE_FIXTURE_AREA_CODE
        ? values
        : { ...values, halvedPopulationShare2020: 10 + index * 0.25 },
  })).sort(
    (a, b) => Number(b.values.halvedPopulationShare2020) - Number(a.values.halvedPopulationShare2020)
  );
  const rows = unranked.map((row, index) => ({ ...row, rank: index + 1 }));
  const item = {
    ...DISTRICT_CHANGE_DEFINITION,
    generatedAt: DISTRICT_CHANGE_FIXTURE_GENERATED_AT,
    rows,
    summary: {
      observationCount: PREFECTURE_COUNT,
      medianValue: Number(rows[Math.floor(rows.length / 2)]!.values.halvedPopulationShare2020),
      topAreaCodes: rows.slice(0, 3).map((row) => row.areaCode),
      bottomAreaCodes: rows.slice(-3).map((row) => row.areaCode),
    },
    dataQuality: {
      expectedAreas: PREFECTURE_COUNT,
      actualAreas: PREFECTURE_COUNT,
      missingAreaCodes: [],
      inputCounts: { populationMeshes500m: meshTotal, parentMeshes1km: parentTotal },
      coverageNote: '配信契約の確認用の合成データ',
    },
  };
  const aggregate = {
    key: `${prefix}/item.json`,
    ...canonical(item, true),
    recordCount: PREFECTURE_COUNT,
  };
  const outputs = (own: number, total: number) =>
    PREFECTURE_AREA_CODES.map((areaCode) => ({
      key: `${prefix}/pref/${to2DigitPrefCode(areaCode)}.json`,
      ...(areaCode === DISTRICT_CHANGE_FIXTURE_AREA_CODE
        ? detailEvidence
        : { sha256: 'a'.repeat(64), bytes: 1000 }),
      recordCount:
        areaCode === DISTRICT_CHANGE_FIXTURE_AREA_CODE
          ? own
          : areaCode === REMAINDER_AREA_CODE
            ? total - own - others
            : 1,
      areaCode,
    }));
  const input =
    (layerId: string, datasetId: string) =>
    ([key, bytes, sha256, records]: readonly [string, number, string, number]) => ({
      layerId,
      datasetId,
      version: '24',
      key,
      sha256,
      bytes,
      records,
      geometry: 'mesh',
      role: 'calculation-input',
      usedInCalculation: true,
      retrievedAt: DISTRICT_CHANGE_FIXTURE_GENERATED_AT,
    });
  const stage = (
    id: string,
    kind: string,
    role: string,
    inputIds: string[],
    stageOutputs: unknown[]
  ) => ({
    id,
    label: id,
    kind,
    role,
    inputIds,
    operation: '合成データ',
    outputKeyPattern: `${prefix}/pref/{NN}.json`,
    outputs: stageOutputs,
  });
  const manifest = {
    schemaVersion: 1,
    slug: DISTRICT_CHANGE_SLUG,
    generatedAt: DISTRICT_CHANGE_FIXTURE_GENERATED_AT,
    builder: 'fixture',
    definitionSha256: 'b'.repeat(64),
    inputs: [
      ...DISTRICT_CHANGE_M500_FILES.map(input('ksj-population-mesh-500m', 'm500r6')),
      ...DISTRICT_CHANGE_M1000_FILES.map(input('ipss-population-mesh-1km', 'mesh1000r6')),
    ],
    stages: [
      stage('population-mesh', 'source', 'calculation-input', ['ksj-population-mesh-500m'], outputs(detail.meshes.length, meshTotal)),
      stage('parent-population-mesh', 'source', 'calculation-input', ['ipss-population-mesh-1km'], outputs(parentCount, parentTotal)),
      stage('district-change-classification', 'spatial-operation', 'derived', ['population-mesh', 'parent-population-mesh'], outputs(detail.meshes.length, meshTotal)),
      stage('prefecture-aggregate', 'aggregate', 'aggregate', ['district-change-classification'], [aggregate]),
    ],
    aggregate,
    quality: {
      expectedAreas: PREFECTURE_COUNT,
      detailAreas: PREFECTURE_COUNT,
      conservationChecks: PREFECTURE_COUNT,
      sourceRecords: meshTotal + parentTotal,
      derivedRecords: meshTotal,
      populatedMeshes: meshTotal,
      parentMeshes: parentTotal,
      halvedMeshes: detail.summary.halvedMeshCount,
      maxDetailBytes: Math.max(1000, detailEvidence.bytes),
    },
    national: nationalFixture(detail, meshTotal),
    attribution: DISTRICT_CHANGE_ATTRIBUTION,
  };
  return {
    detail,
    objects: new Map<string, unknown>([
      ['manifest', manifest],
      ['item', item],
      [`pref/${to2DigitPrefCode(DISTRICT_CHANGE_FIXTURE_AREA_CODE)}`, detail],
    ]),
  };
}
