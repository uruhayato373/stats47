// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  DISTRICT_CHANGE_SLUG as slug,
  buildDistrictChangePrefDetail,
  districtChangeMeshBounds,
} from '@stats47/gis';
import { fetchFromR2AsJson } from '@stats47/r2-storage/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@stats47/r2-storage/server', () => ({ fetchFromR2AsJson: vi.fn() }));
import { GEO_CROSS_ANALYSIS_CONFIGS, isGeoCrossAnalysisSlug } from '../geo-cross-analysis';
import {
  buildSpatialMeshMap,
  districtChangeMunicipalityTable,
  districtChangeSpatialMeshes,
  isGeoSpatialView,
  spatialAuditRows,
} from '../geo-spatial-evidence';
import {
  loadGeoAnalysisPrefBundle,
  parseGeoAnalysisManifest,
  parseGeoAnalysisPrefDetail,
} from '../load-geo-analysis-evidence';
import { loadGeoAnalysisBundle, parseGeoAnalysisSnapshot } from '../load-geo-analysis-snapshot';

/** 区分の境界と、名称の無いコード・またがる区画を含む小さな県詳細。 */
const detail = buildDistrictChangePrefDetail({
  generatedAt: '2026-11-30T05:00:00.000Z',
  areaCode: '31000',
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

describe('市区町村の中の人口の残り方: 登録と表示の組み立て (合成データ)', () => {
  it('分析がGeoの公開slug・設定として登録され、段階は人口と重なりの2つ', () => {
    expect(isGeoCrossAnalysisSlug(slug)).toBe(true);
    const config = GEO_CROSS_ANALYSIS_CONFIGS[slug];
    expect(config.mapLimit).toContain('公的な基準ではありません');
    expect(config.mapSubtitle).toContain('人口の割合ではありません');
    expect(isGeoSpatialView('population', slug)).toBe(true);
    expect(isGeoSpatialView('overlap', slug)).toBe(true);
    expect(isGeoSpatialView('facilities', slug)).toBe(false);
  });

  it('県詳細は共通の入口 (parseGeoAnalysisPrefDetail) で検証を通り、書き換えると通らない', () => {
    const body = JSON.parse(JSON.stringify(detail));
    expect(parseGeoAnalysisPrefDetail(body, slug, '31000')).toEqual(detail);
    const shifted = JSON.parse(JSON.stringify(detail));
    shifted.meshes[0][3] = 9;
    expect(parseGeoAnalysisPrefDetail(shifted, slug, '31000')).toBeNull();
    expect(parseGeoAnalysisPrefDetail(body, slug, '32000')).toBeNull();
  });

  it('地図の区画はメッシュコードから境界を復元し、半減以上=1・1人未満=2・それ以外=0 で塗る', () => {
    const meshes = districtChangeSpatialMeshes(detail);
    expect(meshes.map((mesh) => mesh[7])).toEqual([0, 0, 1, 2, 2]);
    const bounds = districtChangeMeshBounds('523351133')!;
    expect(meshes[2]!.slice(1, 5)).toEqual(bounds.map((value) => Math.round(value * 1e6)));
    const map = buildSpatialMeshMap({ meshes });
    expect(map.features).toHaveLength(5);
    expect(map.features[3]!.properties).toMatchObject({ id: '523351134', level: 2, included: true });
    expect(map.features[1]!.properties).toMatchObject({ change: 0, level: 0, included: false });
    // 500m区画は親の1kmメッシュの半分の幅・高さ
    const [w, s, e, n] = meshes[0]!.slice(1, 5) as number[];
    expect(e - w).toBe(6250);
    expect(n - s).toBeGreaterThanOrEqual(4166);
    expect(n - s).toBeLessThanOrEqual(4167);
  });

  it('検算の行は区分・市区町村・1kmメッシュの合計が県合計に戻ることを値で示す', () => {
    const rows = spatialAuditRows(detail);
    expect(rows[0]).toMatchObject({ value: '5区画', meta: '1 + 1 + 1 + 2' });
    expect(rows[1]).toMatchObject({ value: '60.0%', meta: '3区画 / 5区画' });
    expect(rows[2]).toMatchObject({ value: '5区画', meta: '4 + 1' });
    expect(rows[3]).toMatchObject({ value: '一致', meta: '65人 / 65人' });
    expect(rows[4]).toMatchObject({ value: '一致', meta: '36人 / 36人' });
    expect(rows[5]!.value).toBe('1 / 2区画');
  });

  it('市区町村の表は、コード順の行・またがる区画・県合計を出し、名称の無いコードはコードのまま示す', () => {
    const table = districtChangeMunicipalityTable(detail);
    expect(table.columns).toHaveLength(10);
    expect(table.rows.map((row) => row.key)).toEqual(['31401', '31402', 'straddling', 'total']);
    expect(table.rows[0]!.cells).toEqual(['日南町', '55', '35', '-36.4%', '3', '1', '1', '1', '0', '33.3%']);
    expect(table.rows[1]!.cells[0]).toBe('コード31402（名称の対応なし）');
    expect(table.rows[2]!.cells[0]).toBe('複数の市区町村にまたがる区画');
    const total = table.rows[3]!;
    expect(total.total).toBe(true);
    expect(total.cells).toEqual(['鳥取県の合計', '65', '36', '-44.6%', '5', '1', '1', '1', '2', '60.0%']);
    for (const row of table.rows) expect(row.cells).toHaveLength(table.columns.length);
  });
});

// 実artifactで確認するときは GEO_ARTIFACT_ROOT=../../.local/r2/app/geo。
// manifest は承認済み入力の件数 (466,792区画) と一致を要求するため、合成fixtureでは代替しない。
const root = process.env.GEO_ARTIFACT_ROOT;
const prefix = `app/geo/${slug}/`;
function read(key: string): any {
  return JSON.parse(readFileSync(resolve(root ?? '', slug, `${key}.json`), 'utf8'));
}
function mockObjects(overrides = new Map<string, unknown>()) {
  vi.mocked(fetchFromR2AsJson).mockImplementation(async (key) => {
    if (!key.startsWith(prefix) || !key.endsWith('.json'))
      throw new Error(`Unexpected artifact key: ${key}`);
    const short = key.slice(prefix.length, -5);
    return overrides.has(short) ? structuredClone(overrides.get(short)) : read(short);
  });
}

describe.skipIf(!root)('市区町村の中の人口の残り方: 配信契約 (実artifact)', () => {
  beforeEach(() => {
    vi.mocked(fetchFromR2AsJson).mockReset();
    mockObjects();
  });

  it('manifest・集計・47県が検証を通り、loader経由でも同じ束が得られる', async () => {
    const manifest = parseGeoAnalysisManifest(read('manifest'), slug);
    expect(manifest).not.toBeNull();
    expect(manifest?.quality.conservationChecks).toBe(47);
    const snapshot = parseGeoAnalysisSnapshot(read('item'), slug);
    expect(snapshot?.rows).toHaveLength(47);
    expect(snapshot?.primaryMetricKey).toBe('halvedMeshShare');
    const bundle = await loadGeoAnalysisBundle(slug);
    expect(bundle?.manifest.generatedAt).toBe(snapshot?.generatedAt);
    let meshes = 0;
    for (let i = 1; i <= 47; i++) {
      const pref = String(i).padStart(2, '0');
      const loaded = await loadGeoAnalysisPrefBundle(slug, pref);
      expect(loaded, pref).not.toBeNull();
      if (loaded?.detail.slug !== slug) throw new Error('slug');
      meshes += loaded.detail.meshes.length;
      expect(districtChangeSpatialMeshes(loaded.detail)).toHaveLength(loaded.detail.meshes.length);
    }
    expect(meshes).toBe(manifest?.quality.populatedMeshes);
  }, 120_000);

  it('県詳細の改変・版混在・集計行との乖離・入力の差し替えを拒否する', async () => {
    const pref = read('pref/31');
    const manifest = read('manifest');
    const item = read('item');
    const reject = async (overrides: Record<string, unknown>) => {
      mockObjects(new Map(Object.entries(overrides)));
      return loadGeoAnalysisPrefBundle(slug, '31');
    };
    expect(await reject({})).not.toBeNull();
    expect(await reject({ 'pref/31': { ...pref, areaName: '改変' } })).toBeNull();
    const shifted = structuredClone(pref);
    shifted.meshes[0][3] += 1;
    expect(await reject({ 'pref/31': shifted })).toBeNull();
    expect(await reject({ manifest: { ...manifest, generatedAt: '2026-01-01T00:00:00.000Z' } })).toBeNull();
    const row = structuredClone(item);
    row.rows.find((r: any) => r.areaCode === '31000').values.halvedMeshShare += 1;
    expect(await reject({ item: row })).toBeNull();
    const swapped = structuredClone(manifest);
    swapped.inputs[3].sha256 = '2'.repeat(64);
    expect(parseGeoAnalysisManifest(swapped, slug)).toBeNull();
    const dropped = structuredClone(manifest);
    dropped.stages.splice(1, 1);
    expect(parseGeoAnalysisManifest(dropped, slug)).toBeNull();
  }, 60_000);
});
