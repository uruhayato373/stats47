import { PREFECTURE_AREA_CODES, PREFECTURE_COUNT, to2DigitPrefCode } from '@stats47/area';
import { describe, expect, test } from 'vitest';

import {
  DISTRICT_CHANGE_CLASS_LABELS,
  DISTRICT_CHANGE_POPULATION_BANDS,
  DISTRICT_CHANGE_SENSITIVITY_TENTHS,
  DISTRICT_CHANGE_SLUG,
  assertGeoDistrictChangeConservation,
  buildDistrictChangePrefDetail,
  districtChangeAggregateValues,
  districtChangeClass,
  districtChangePopulationBand,
  districtChangeComputedCaveats,
  districtChangeRankCorrelation,
  summarizeDistrictChangeNational,
  districtChangeMeshBounds,
  districtChangeScaled,
  parseGeoDistrictChangeManifest,
  parseGeoDistrictChangePrefDetail,
  reconcileDistrictChangeParents,
  type DistrictChangeParentCell,
  type DistrictChangeSourceCell,
} from '../district-change';
import {
  DISTRICT_CHANGE_ATTRIBUTION,
  DISTRICT_CHANGE_DEFINITION,
} from '../district-change-definition';
import {
  DISTRICT_CHANGE_M1000_FILES,
  DISTRICT_CHANGE_M500_FILES,
} from '../district-change-inputs';
import { mesh1000BoundsFromCode, mesh500BoundsFromCode } from '../geo-analysis-core';

const AREA = '31000';
const GENERATED_AT = '2026-11-30T05:00:00.000Z';

/** 区分の境界 (ちょうど半分・ちょうど1人・同数) と、秘匿記号・またがる区画を含む。 */
const CELLS: DistrictChangeSourceCell[] = [
  { meshId: '523351132', municipalityCode: '31401', population2020: 15, population2050: 15, secrecy2050: null }, // 維持
  { meshId: '523351131', municipalityCode: '31401', population2020: 20, population2050: 10.0001, secrecy2050: null }, // 減少
  { meshId: '523351133', municipalityCode: '31401', population2020: 20, population2050: 10, secrecy2050: '@' }, // 半減ちょうど
  { meshId: '523351134', municipalityCode: '31402', population2020: 4, population2050: 1, secrecy2050: null }, // 1人ちょうど = 半減（1人以上が残る）
  { meshId: '523351141', municipalityCode: '31402', population2020: 3, population2050: 0.9999, secrecy2050: '*' }, // 1人未満
  { meshId: '523351142', municipalityCode: '31402', population2020: 0.5, population2050: 0.6, secrecy2050: null }, // 増えても1人未満
  { meshId: '523351143', municipalityCode: '31401_31402', population2020: 7.0021, population2050: 0, secrecy2050: null }, // またがる・0人
];
const PARENTS: DistrictChangeParentCell[] = [
  { meshId: '52335113', population2020: 59, population2050: 36.0001 },
  { meshId: '52335114', population2020: 10.5021, population2050: 1.5999 },
];
const NAMES = new Map([['31401', '日南町']]);

const build = (overrides: Partial<Parameters<typeof buildDistrictChangePrefDetail>[0]> = {}) =>
  buildDistrictChangePrefDetail({
    generatedAt: GENERATED_AT,
    areaCode: AREA,
    areaName: '鳥取県',
    cells: CELLS,
    parents: PARENTS,
    municipalityNames: NAMES,
    ...overrides,
  });
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

describe('500mメッシュの境界', () => {
  test('親の1kmメッシュを2等分した4区画を、1=南西 2=南東 3=北西 4=北東で返す', () => {
    const [west, south, east, north] = mesh1000BoundsFromCode('52335113')!;
    const midX = west + 1 / 160;
    const midY = south + 1 / 240;
    expect(mesh500BoundsFromCode('523351131')).toEqual([west, south, midX, midY]);
    expect(mesh500BoundsFromCode('523351132')![0]).toBeCloseTo(midX, 12);
    expect(mesh500BoundsFromCode('523351132')![1]).toBeCloseTo(south, 12);
    expect(mesh500BoundsFromCode('523351133')![0]).toBeCloseTo(west, 12);
    expect(mesh500BoundsFromCode('523351133')![1]).toBeCloseTo(midY, 12);
    expect(mesh500BoundsFromCode('523351134')![2]).toBeCloseTo(east, 12);
    expect(mesh500BoundsFromCode('523351134')![3]).toBeCloseTo(north, 12);
  });
  test('桁数・2等分の番号・2次メッシュの区画番号・日本の範囲外を拒否する', () => {
    for (const code of ['52335113', '523351135', '523351130', '523381131', '103351131', '5233511a1'])
      expect(districtChangeMeshBounds(code)).toBeNull();
  });
});

describe('2020→2050年の変化の区分', () => {
  test('区画人口の規模の境界: 100人ちょうどは「100人以上」、99.9999人は「20人以上100人未満」', () => {
    const scaled = (value: number) => districtChangeScaled(value)!;
    expect(districtChangePopulationBand(scaled(99.9999))).toBe(2);
    expect(districtChangePopulationBand(scaled(100))).toBe(3);
    expect(districtChangePopulationBand(scaled(499.9999))).toBe(3);
    expect(districtChangePopulationBand(scaled(500))).toBe(4);
  });

  test('0人 → 1人未満 → 半減（1人以上が残る） → 減少 → 維持・増加の順に当てはめる', () => {
    const scaled = (value: number) => districtChangeScaled(value)!;
    expect(districtChangeClass(scaled(15), scaled(15))).toBe(0);
    expect(districtChangeClass(scaled(15), scaled(15.0001))).toBe(0);
    expect(districtChangeClass(scaled(15), scaled(14.9999))).toBe(1);
    expect(districtChangeClass(scaled(20), scaled(10.0001))).toBe(1);
    expect(districtChangeClass(scaled(20), scaled(10))).toBe(2);
    expect(districtChangeClass(scaled(4), scaled(1))).toBe(2);
    expect(districtChangeClass(scaled(3), scaled(0.9999))).toBe(3);
    // 2020年より増えていても、2050年が1人未満なら「1人未満」
    expect(districtChangeClass(scaled(0.5), scaled(0.6))).toBe(3);
    // 原典の 0 人 (無居住化処理を含む) は、0 超 1 未満と分ける
    expect(districtChangeClass(scaled(7), 0)).toBe(4);
    expect(districtChangeClass(scaled(7), scaled(0.0001))).toBe(3);
  });
  test('小数5桁目以下・負・非数の人口は整数化しない', () => {
    expect(districtChangeScaled(5.0021)).toBe(50021);
    expect(districtChangeScaled(5.00215)).toBeNull();
    expect(districtChangeScaled(-1)).toBeNull();
    expect(districtChangeScaled(Number.NaN)).toBeNull();
    expect(districtChangeScaled('5')).toBeNull();
  });
});

describe('県別の途中artifact', () => {
  test('区分・市区町村・またがる区画・県合計を1万倍の整数で足し、入力を書き換えない', () => {
    const before = clone(CELLS);
    const detail = build();
    expect(CELLS).toEqual(before);
    expect(detail.slug).toBe(DISTRICT_CHANGE_SLUG);
    // メッシュコードの昇順に並べ替える
    expect(detail.meshes.map((mesh) => mesh[0])).toEqual([
      '523351131', '523351132', '523351133', '523351134', '523351141', '523351142', '523351143',
    ]);
    expect(detail.meshes.map((mesh) => mesh[4])).toEqual([1, 0, 2, 2, 3, 3, 4]);
    expect(detail.meshes.map((mesh) => mesh[5])).toEqual([0, 0, 2, 0, 1, 0, 0]);
    const s = detail.summary;
    expect(s.classes.map((row) => row.label)).toEqual([...DISTRICT_CHANGE_CLASS_LABELS]);
    expect(s.classes.map((row) => row.meshCount)).toEqual([1, 1, 2, 2, 1]);
    expect(s.meshCount).toBe(7);
    expect(s.population2020).toBe(69.5021);
    expect(s.population2050).toBe(37.6);
    expect(s.halvedMeshCount).toBe(5);
    expect(s.halvedMeshShare).toBe(71.43);
    expect(s.belowOneMeshShare).toBe(42.86);
    expect(s.zeroPopulationMeshShare).toBe(14.29);
    expect(s.maintainedMeshShare).toBe(14.29);
    // (20 + 4 + 3 + 0.5 + 7.0021) / 69.5021
    expect(s.halvedPopulationShare2020).toBe(49.64);
    // 人口の規模別: 5人未満 (4・3・0.5) / 5〜20人未満 (15・7.0021) / 20〜100人未満 (20・20)
    expect(s.populationBands.map((band) => [band.meshCount, band.halvedMeshCount])).toEqual([
      [3, 3], [2, 1], [2, 1], [0, 0], [0, 0],
    ]);
    // 線を動かすと、0.3倍では 1人未満の3区画だけ、0.7倍では 10.0001/20 も入る
    expect(s.sensitivity.map((row) => [row.ratio, row.meshCount])).toEqual([
      [0.3, 4], [0.4, 4], [0.5, 5], [0.6, 6], [0.7, 6],
    ]);
    expect(s.secrecyMeshCount2050).toBe(2);
    expect(s.municipalityCount).toBe(2);
    expect(detail.municipalities.map((row) => [row.code, row.name, row.meshCount])).toEqual([
      ['31401', '日南町', 3],
      ['31402', null, 3], // 一覧にも原典コードの呼び方にも無いコードは名称を付けない
    ]);
    expect(detail.municipalities[0]!.classMeshCounts).toEqual([1, 1, 1, 0, 0]);
    expect(detail.municipalities[1]!.halvedMeshShare).toBe(100);
    // またがる区画は、両方の市区町村の行に「行の外」として併記し、20区画未満は比べる対象にしない
    expect(detail.municipalities[0]).toMatchObject({
      straddlingMeshCount: 1,
      straddlingPopulation2020: 7.0021,
      straddlingPopulationShare2020: 11.29,
      comparable: false,
    });
    expect(detail.straddling).toMatchObject({ meshCount: 1, population2020: 7.0021, population2050: 0 });
    expect(s.conservation).toEqual({
      parentMeshCount: 2,
      parentPopulation2020: 69.5021,
      parentPopulation2050: 37.6,
      maxParentDifference2020: 0,
      maxParentDifference2050: 0,
      parentMatches: true,
      classSumMatches: true,
      municipalitySumMatches: true,
    });
  });

  test('生成物は配信の検証を通り、集計行と一致する', () => {
    const detail = build();
    expect(parseGeoDistrictChangePrefDetail(clone(detail), AREA)).not.toBeNull();
    const row = { areaCode: AREA, areaName: '鳥取県', rank: 1, values: districtChangeAggregateValues(detail) };
    expect(() => assertGeoDistrictChangeConservation(detail, row)).not.toThrow();
    expect(() =>
      assertGeoDistrictChangeConservation(detail, {
        ...row,
        values: { ...row.values, halvedMeshShare: 71.44 },
      })
    ).toThrow(/conservation/);
    expect(() => assertGeoDistrictChangeConservation(detail, undefined)).toThrow(/conservation/);
  });

  test('親の1kmメッシュの過不足・許容差超えは生成を止める (0.001人ちょうどは通す)', () => {
    expect(() => build({ parents: PARENTS.slice(0, 1) })).toThrow(/過不足/);
    expect(() =>
      build({ parents: [...PARENTS, { meshId: '52335115', population2020: 1, population2050: 1 }] })
    ).toThrow(/過不足/);
    const shifted = (delta: number) => [
      { ...PARENTS[0]!, population2020: PARENTS[0]!.population2020 + delta },
      PARENTS[1]!,
    ];
    expect(build({ parents: shifted(0.001) }).summary.conservation.maxParentDifference2020).toBe(0.001);
    expect(() => build({ parents: shifted(0.0011) })).toThrow(/一致しない/);
    expect(() => reconcileDistrictChangeParents(CELLS, [{ ...PARENTS[0]!, meshId: '5233511' }, PARENTS[1]!], AREA)).toThrow(/コード不正/);
  });

  test('重複・他県の市町村コード・2020年人口0・未知の秘匿記号は生成を止める', () => {
    const withCell = (cell: Partial<DistrictChangeSourceCell>) => [{ ...CELLS[0]!, ...cell }, ...CELLS.slice(1)];
    expect(() => build({ cells: [...CELLS, CELLS[0]!] })).toThrow();
    expect(() => build({ cells: withCell({ municipalityCode: '32201' }) })).toThrow(/契約/);
    expect(() => build({ cells: withCell({ municipalityCode: '31401_32201' }) })).toThrow(/契約/);
    expect(() => build({ cells: withCell({ population2020: 0 }) })).toThrow(/契約/);
    expect(() => build({ cells: withCell({ population2050: 1.00001 }) })).toThrow(/人口が不正/);
    expect(() => build({ cells: withCell({ secrecy2050: '#' as never }) })).toThrow(/秘匿記号/);
    expect(() => build({ cells: [] })).toThrow(/空/);
  });

  test('配信JSONの書き換えを拒否する (区分・人口・並び・市区町村・検算のどれを変えても通らない)', () => {
    const mutations: Array<(detail: ReturnType<typeof build>) => void> = [
      (d) => ((d.meshes[0] as unknown as unknown[])[4] = 0), // 区分の付け替え
      (d) => ((d.meshes[0] as unknown as unknown[])[3] = 11), // 人口だけ変える (区分と合計がずれる)
      (d) => (d.meshes as unknown as unknown[]).reverse(), // 並びの乱れ
      (d) => (d.meshes as unknown as unknown[]).push(d.meshes[6]), // 同じ区画を2回
      (d) => ((d.meshes[6] as unknown as unknown[])[1] = '31401'), // またがる区画を市区町村へ入れる
      (d) => ((d.municipalities[0] as { population2050: number }).population2050 += 1),
      (d) => ((d.straddling as { meshCount: number }).meshCount = 0),
      (d) => ((d.summary as { halvedMeshShare: number }).halvedMeshShare = 50),
      (d) => ((d.summary.conservation as { parentMeshCount: number }).parentMeshCount = 3),
      (d) => ((d.summary.conservation as { parentPopulation2020: number }).parentPopulation2020 = 80),
      (d) => ((d.summary.conservation as { maxParentDifference2050: number }).maxParentDifference2050 = 0.002),
      (d) => ((d.summary.conservation as { classSumMatches: boolean }).classSumMatches = false),
      (d) => ((d.municipalities[0] as { name: unknown }).name = ''),
      (d) => ((d as { meshMethod: string }).meshMethod = 'center-point'),
      (d) => ((d as unknown as Record<string, unknown>).extra = 1),
    ];
    for (const [index, mutate] of mutations.entries()) {
      const detail = clone(build());
      mutate(detail);
      expect(parseGeoDistrictChangePrefDetail(detail, AREA), `mutation ${index}`).toBeNull();
    }
    expect(parseGeoDistrictChangePrefDetail(clone(build()), '32000')).toBeNull();
  });
});

describe('一覧に無い原典コードと全国の集計', () => {
  const merged = () =>
    build({
      areaCode: '07000',
      areaName: '福島県',
      cells: CELLS.map((cell) => ({ ...cell, municipalityCode: '07999' })),
      municipalityNames: new Map(),
    });

  test('合算の原典コードは呼び方と注を付け、配信JSONで外すと拒否する', () => {
    const detail = merged();
    expect(detail.municipalities[0]!.name).toBe('福島県の複数市町村をまとめた区分');
    expect(detail.municipalities[0]!.note).toContain('複数市町村をまとめた');
    // 市町村名を列挙しない
    expect(JSON.stringify(detail.municipalities[0])).not.toContain('いわき');
    expect(parseGeoDistrictChangePrefDetail(clone(detail), '07000')).not.toBeNull();
    for (const field of ['name', 'note'] as const) {
      const changed = clone(detail);
      (changed.municipalities[0] as unknown as Record<string, unknown>)[field] = null;
      expect(parseGeoDistrictChangePrefDetail(changed, '07000'), field).toBeNull();
    }
  });

  test('区画が20以上の市区町村だけを比べる対象にする', () => {
    const cells = (count: number): DistrictChangeSourceCell[] =>
      Array.from({ length: count }, (_, index) => ({
        ...CELLS[0]!,
        meshId: `523351${10 + Math.floor(index / 4)}${(index % 4) + 1}`,
      }));
    for (const [count, comparable] of [[19, false], [20, true]] as const) {
      const list = cells(count);
      const parents = [...new Set(list.map((cell) => cell.meshId.slice(0, 8)))].map((meshId) => {
        const n = list.filter((cell) => cell.meshId.startsWith(meshId)).length;
        return { meshId, population2020: 15 * n, population2050: 15 * n };
      });
      expect(build({ cells: list, parents }).municipalities[0]!.comparable).toBe(comparable);
    }
  });

  test('複数市町村をまとめた07999は、区画が20以上でも比べる対象にしない', () => {
    const base = Array.from({ length: 20 }, (_, index) => ({
      ...CELLS[0]!,
      meshId: `523351${10 + Math.floor(index / 4)}${(index % 4) + 1}`,
    }));
    for (const [code, comparable] of [['07201', true], ['07999', false]] as const) {
      const list = base.map((cell) => ({ ...cell, municipalityCode: code }));
      const parents = [...new Set(list.map((cell) => cell.meshId.slice(0, 8)))].map((meshId) => ({
        meshId,
        population2020: 60,
        population2050: 60,
      }));
      const detail = build({ areaCode: '07000', areaName: '福島県', cells: list, parents, municipalityNames: new Map() });
      expect(detail.municipalities[0]!.comparable, code).toBe(comparable);
    }
  });

  test('またがる区画の人口割合が20%以上の市区町村は参考値にする (ちょうど20%を含む)', () => {
    // 20区画 × 15人 = 300人 + またがる区画 s人。s/(300+s) が 20% 以上 ⇔ s ≥ 75
    const own: DistrictChangeSourceCell[] = Array.from({ length: 20 }, (_, index) => ({
      ...CELLS[0]!,
      meshId: `523351${10 + Math.floor(index / 4)}${(index % 4) + 1}`,
    }));
    const ownParents = [...new Set(own.map((cell) => cell.meshId.slice(0, 8)))].map((meshId) => ({
      meshId,
      population2020: 60,
      population2050: 60,
    }));
    for (const [straddling, comparable] of [[74.9999, true], [75, false], [75.0001, false]] as const) {
      const cell: DistrictChangeSourceCell = {
        meshId: '523351301',
        municipalityCode: '31401_31402',
        population2020: straddling,
        population2050: straddling,
        secrecy2050: null,
      };
      const detail = build({
        cells: [...own, cell],
        parents: [...ownParents, { meshId: '52335130', population2020: straddling, population2050: straddling }],
      });
      expect(detail.municipalities[0]!.comparable, String(straddling)).toBe(comparable);
    }
  });

  test('全国の集計は線ごとの上位県を持ち、注意点は県を1つに断定しない', () => {
    const details = [build(), merged()];
    const national = summarizeDistrictChangeNational(details);
    expect(national.meshCount).toBe(14);
    expect(national.halvedMeshCount).toBe(10);
    expect(national.sensitivity.find((row) => row.ratio === 0.5)).toMatchObject({ meshCount: 10, meshShare: 71.43 });
    expect(national.sensitivityByArea.map((row) => row.areaCode)).toEqual([AREA, '07000']);
    const text = districtChangeComputedCaveats(national, new Map([[AREA, '鳥取県'], ['07000', '福島県']])).join('\n');
    expect(text).toContain('断定しない');
    expect(text).toContain('人口減少率が高いことと読み替えない');
    expect(text).toContain('区画の割合を人口の割合と読み替えない');
    expect(national.sensitivity.find((row) => row.ratio === 0.5)!.populationShare).toBe(national.halvedPopulationShare2020);
    expect(districtChangeRankCorrelation([1, 2, 3], [1, 2, 4])).toBe(1);
    expect(districtChangeRankCorrelation([1, 2, 3], [3, 2, 1])).toBe(-1);
  });
});

/** manifest の形の検証に通る全国の集計 (数値の中身は監査が県詳細から再計算して照合する)。 */
function nationalFixture(meshes: number, halved: number) {
  const empty = { meshCount: 0, population2020: 0, population2050: 0 };
  return {
    meshCount: meshes,
    population2020: 1,
    population2050: 1,
    classes: DISTRICT_CHANGE_CLASS_LABELS.map((label, index) => ({ ...empty, label, meshCount: index === 0 ? meshes : 0 })),
    halvedMeshCount: halved,
    halvedMeshShare: 1,
    halvedPopulationShare2020: 1,
    populationBands: DISTRICT_CHANGE_POPULATION_BANDS.map((band, index) => ({
      label: band.label, meshCount: index === 0 ? meshes : 0, halvedMeshCount: 0, halvedMeshShare: null, population2020: 0,
    })),
    sensitivity: DISTRICT_CHANGE_SENSITIVITY_TENTHS.map((tenths) => ({
      ratio: tenths / 10, meshCount: halved, meshShare: 1, population2020: 1, populationShare: 1, topAreaCodes: PREFECTURE_AREA_CODES.slice(0, 3),
    })),
    sensitivityByArea: PREFECTURE_AREA_CODES.map((areaCode) => ({ areaCode, meshShares: [1, 1, 1, 1, 1], populationShares: [1, 1, 1, 1, 1] })),
    rankCorrelationWithPopulationChange: 0,
    rankCorrelationMeshVsPopulationShare: 0,
  };
}

describe('配信定義と承認済み入力', () => {
  test('主指標は指標の定義に含まれ、入力は500mが47県・1kmが47ファイルを欠けなく持つ', () => {
    const keys = DISTRICT_CHANGE_DEFINITION.metrics.map((metric) => metric.key);
    expect(keys).toContain(DISTRICT_CHANGE_DEFINITION.primaryMetricKey);
    expect(new Set(keys).size).toBe(keys.length);
    const prefs = new Set(DISTRICT_CHANGE_M500_FILES.map(([key]) => key.split('/')[4]));
    expect(prefs.size).toBe(PREFECTURE_COUNT);
    expect(DISTRICT_CHANGE_M1000_FILES.map(([key]) => key)).toEqual(
      PREFECTURE_AREA_CODES.map((code) => `gis/mlit-ksj/mesh1000r6/24/${to2DigitPrefCode(code)}.topojson`)
    );
    const all = [...DISTRICT_CHANGE_M500_FILES, ...DISTRICT_CHANGE_M1000_FILES];
    expect(new Set(all.map(([key]) => key)).size).toBe(105);
    for (const [, bytes, sha256, records] of all) {
      expect(bytes).toBeGreaterThan(0);
      expect(sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(records).toBeGreaterThan(0);
    }
  });

  test('manifestは承認済み入力・段階・件数が1つでも違えば拒否する', () => {
    const prefCodes = [...PREFECTURE_AREA_CODES];
    const sha = 'a'.repeat(64);
    const m500ByPref = (code: string) =>
      DISTRICT_CHANGE_M500_FILES.filter(([key]) => key.split('/')[4] === to2DigitPrefCode(code)).reduce((sum, file) => sum + file[3], 0);
    const outputs = (records: (code: string, index: number) => number) =>
      prefCodes.map((areaCode, index) => ({
        key: `app/geo/${DISTRICT_CHANGE_SLUG}/pref/${to2DigitPrefCode(areaCode)}.json`,
        sha256: sha,
        bytes: 1000 + index,
        recordCount: records(areaCode, index),
        areaCode,
      }));
    const aggregate = { key: `app/geo/${DISTRICT_CHANGE_SLUG}/item.json`, sha256: sha, bytes: 10, recordCount: PREFECTURE_COUNT };
    const meshes = DISTRICT_CHANGE_M500_FILES.reduce((sum, file) => sum + file[3], 0);
    const parents = DISTRICT_CHANGE_M1000_FILES.reduce((sum, file) => sum + file[3], 0);
    const input = (layerId: string, datasetId: string) => ([key, bytes, hash, records]: readonly [string, number, string, number]) => ({
      layerId, datasetId, version: '24', key, sha256: hash, bytes, records,
      geometry: 'mesh', role: 'calculation-input', usedInCalculation: true, retrievedAt: GENERATED_AT,
    });
    const stage = (id: string, kind: string, role: string, inputIds: string[], stageOutputs: unknown[]) => ({
      id, label: id, kind, role, inputIds, operation: 'op', outputKeyPattern: 'pattern', outputs: stageOutputs,
    });
    const valid = () => ({
      schemaVersion: 1,
      slug: DISTRICT_CHANGE_SLUG,
      generatedAt: GENERATED_AT,
      builder: 'builder',
      definitionSha256: sha,
      inputs: [
        ...DISTRICT_CHANGE_M500_FILES.map(input('ksj-population-mesh-500m', 'm500r6')),
        ...DISTRICT_CHANGE_M1000_FILES.map(input('ipss-population-mesh-1km', 'mesh1000r6')),
      ],
      stages: [
        stage('population-mesh', 'source', 'calculation-input', ['ksj-population-mesh-500m'], outputs(m500ByPref)),
        stage('parent-population-mesh', 'source', 'calculation-input', ['ipss-population-mesh-1km'], outputs((_, i) => DISTRICT_CHANGE_M1000_FILES[i]![3])),
        stage('district-change-classification', 'spatial-operation', 'derived', ['population-mesh', 'parent-population-mesh'], outputs(m500ByPref)),
        stage('prefecture-aggregate', 'aggregate', 'aggregate', ['district-change-classification'], [aggregate]),
      ],
      aggregate,
      quality: {
        expectedAreas: PREFECTURE_COUNT, detailAreas: PREFECTURE_COUNT, conservationChecks: PREFECTURE_COUNT,
        sourceRecords: meshes + parents, derivedRecords: meshes, populatedMeshes: meshes,
        parentMeshes: parents, halvedMeshes: 1, maxDetailBytes: 1046,
      },
      national: nationalFixture(meshes, 1),
      attribution: DISTRICT_CHANGE_ATTRIBUTION,
    });
    expect(parseGeoDistrictChangeManifest(valid())).not.toBeNull();
    type Manifest = ReturnType<typeof valid>;
    const mutations: Array<(m: Manifest) => void> = [
      (m) => m.inputs.pop(), // 入力の欠落
      (m) => (m.inputs[0]!.sha256 = sha), // 入力の差し替え
      (m) => (m.inputs[0]!.role = 'context-only'), // 計算入力を補助へ
      (m) => ((m.inputs[0] as { retrievedAt?: string }).retrievedAt = 'unknown'), // 取得日時なし
      (m) => m.inputs.reverse(),
      (m) => m.stages.splice(1, 1), // 1kmメッシュの段階を外す
      (m) => (m.stages[2]!.inputIds = ['population-mesh']), // 親メッシュ照合を外す
      (m) => ((m.stages[0]!.outputs[5] as { sha256: string }).sha256 = 'b'.repeat(64)), // 段階ごとに別の本文
      (m) => m.stages[0]!.outputs.pop(), // 46県
      (m) => ((m.stages[0]!.outputs[0] as { recordCount: number }).recordCount += 1),
      (m) => ((m.stages[0]!.outputs[0] as { bytes: number }).bytes = 5_000_001),
      (m) => (m.quality.conservationChecks = 46),
      (m) => (m.quality.maxDetailBytes = 1),
      (m) => ((m.attribution as { m500r6: string }).m500r6 = '出典なし'),
      (m) => (m.aggregate.recordCount = 46),
      (m) => ((m as { national?: unknown }).national = undefined), // 全国の集計なし
      (m) => (m.national.classes[0]!.meshCount += 1),
      (m) => (m.national.halvedMeshCount = 2),
      (m) => m.national.sensitivity.pop(), // 感度の線の欠落
      (m) => m.national.sensitivityByArea.pop(), // 46県
    ];
    for (const [index, mutate] of mutations.entries()) {
      const manifest = clone(valid());
      mutate(manifest);
      expect(parseGeoDistrictChangeManifest(manifest), `mutation ${index}`).toBeNull();
    }
  });
});
