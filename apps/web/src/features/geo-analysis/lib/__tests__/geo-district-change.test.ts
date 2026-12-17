// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { PREFECTURE_AREA_CODES, to2DigitPrefCode } from '@stats47/area';
import { districtChangeMeshBounds, summarizeDistrictChangeNational } from '@stats47/gis';
import { fetchFromR2AsJson } from '@stats47/r2-storage/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@stats47/r2-storage/server', () => ({ fetchFromR2AsJson: vi.fn() }));
import { GEO_CROSS_ANALYSIS_CONFIGS, isGeoCrossAnalysisSlug } from '../geo-cross-analysis';
import {
  buildSpatialMeshMap,
  districtChangeBandTable,
  districtChangeMunicipalityNotes,
  districtChangeMunicipalityTable,
  districtChangeSensitivityTable,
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

import {
  DISTRICT_CHANGE_FIXTURE_AREA_CODE as fixtureAreaCode,
  DISTRICT_CHANGE_SLUG as slug,
  districtChangeBundleFixture,
} from './geo-district-change-fixture';

// 実artifactで確認するときは GEO_ARTIFACT_ROOT=../../.local/r2/app/geo。未指定なら合成fixtureで同じ契約を実行する。
// 合成fixtureが県詳細を持つのは1県 (鳥取県) だけ。47県の県詳細を読む検査は実artifactのときに行う。
const root = process.env.GEO_ARTIFACT_ROOT;
const fixture = districtChangeBundleFixture();
const detail = fixture.detail;
const fixturePref = to2DigitPrefCode(fixtureAreaCode);
const prefix = `app/geo/${slug}/`;
function read(key: string): any {
  if (root !== undefined)
    return JSON.parse(readFileSync(resolve(root, slug, `${key}.json`), 'utf8'));
  if (!fixture.objects.has(key)) throw new Error(`Missing fixture: ${key}`);
  return structuredClone(fixture.objects.get(key));
}
function mockObjects(overrides = new Map<string, unknown>()) {
  vi.mocked(fetchFromR2AsJson).mockImplementation(async (key) => {
    if (!key.startsWith(prefix) || !key.endsWith('.json'))
      throw new Error(`Unexpected artifact key: ${key}`);
    const short = key.slice(prefix.length, -5);
    return overrides.has(short) ? structuredClone(overrides.get(short)) : read(short);
  });
}

describe('市区町村の中の人口の残り方: 登録と表示の組み立て (合成データ)', () => {
  it('分析がGeoの公開slug・設定として登録され、段階は人口と重なりの2つ', () => {
    expect(isGeoCrossAnalysisSlug(slug)).toBe(true);
    const config = GEO_CROSS_ANALYSIS_CONFIGS[slug];
    expect(config.mapLimit).toContain('公的な基準ではありません');
    expect(config.mapSubtitle).toContain('区画の39.6%が半分以下');
    expect(config.mapSubtitle).toContain('そこに住む人口は5.6%');
    expect(config.mapSubtitle).toContain('2020年の年齢構成');
    expect(config.shortTitle).toBe('2050年の推計で、市区町村の中で人口が残る区画・1人未満になる区画');
    expect(isGeoSpatialView('population', slug)).toBe(true);
    expect(isGeoSpatialView('overlap', slug)).toBe(true);
    expect(isGeoSpatialView('facilities', slug)).toBe(false);
  });

  it('県詳細は共通の入口 (parseGeoAnalysisPrefDetail) で検証を通り、書き換えると通らない', () => {
    const body = JSON.parse(JSON.stringify(detail));
    expect(parseGeoAnalysisPrefDetail(body, slug, fixtureAreaCode)).toEqual(detail);
    const shifted = JSON.parse(JSON.stringify(detail));
    shifted.meshes[0][3] = 9;
    expect(parseGeoAnalysisPrefDetail(shifted, slug, fixtureAreaCode)).toBeNull();
    expect(parseGeoAnalysisPrefDetail(body, slug, '32000')).toBeNull();
  });

  it('地図の区画はメッシュコードから境界を復元し、半減以上=1・1人未満=2・それ以外=0 で塗る', () => {
    const meshes = districtChangeSpatialMeshes(detail);
    // 原典の 0 人 (区分 4) も「1人未満」の色で塗る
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
    expect(rows[0]).toMatchObject({ value: '5区画', meta: '1 + 1 + 1 + 1 + 1' });
    expect(rows[1]).toMatchObject({ value: '60.0%', meta: '3区画 / 5区画' });
    // 区画の割合の次に、同じ区画に住む人口の割合を並べる
    expect(rows[2]).toMatchObject({ value: '46.2%', meta: '30人 / 65人' });
    expect(rows[3]).toMatchObject({ value: '5区画', meta: '4 + 1' });
    expect(rows[4]).toMatchObject({ value: '一致', meta: '65人 / 65人' });
    expect(rows[5]).toMatchObject({ value: '一致', meta: '36人 / 36人' });
    expect(rows[6]!.value).toBe('1 / 2区画');
  });

  it('市区町村の表は、コード順の行・またがる区画・県合計を出し、名称の無いコードはコードのまま示す', () => {
    const table = districtChangeMunicipalityTable(detail);
    expect(table.columns).toHaveLength(14);
    expect(table.rows.map((row) => row.key)).toEqual(['31401', '31402', 'straddling', 'total']);
    expect(table.rows[0]!.cells).toEqual(['日南町', '55', '35', '-36.4%', '3', '1', '1', '1', '0', '0', '36.4%（参考値）', '33.3%（参考値）', '1', '11.3%']);
    expect(table.rows[1]!.cells[0]).toBe('コード31402（名称の対応なし）');
    expect(table.rows[2]!.cells[0]).toBe('複数の市区町村にまたがる区画');
    const total = table.rows[3]!;
    expect(total.total).toBe(true);
    expect(total.cells).toEqual(['鳥取県の合計', '65', '36', '-44.6%', '5', '1', '1', '1', '1', '1', '46.2%', '60.0%', '—', '—']);
    for (const row of table.rows) expect(row.cells).toHaveLength(table.columns.length);
    expect(districtChangeMunicipalityNotes(detail)).toEqual([expect.stringContaining('またがる区画の人口割合が20%以上')]);
  });

  it('人口の規模別の表と、線を動かしたときの割合の表を出す', () => {
    const bands = districtChangeBandTable(detail);
    expect(bands.rows).toHaveLength(5);
    const national = summarizeDistrictChangeNational([detail]);
    const sensitivity = districtChangeSensitivityTable(detail, national);
    expect(sensitivity.rows.map((row) => row.cells[0])).toContain('0.5倍以下（この分析の線）');
    expect(sensitivity.rows[2]!.cells.slice(1)).toEqual(['46.2%', '46.2%', '60.0%', '60.0%', '鳥取県']);
  });
});

describe(`市区町村の中の人口の残り方: 配信契約 (${root ? '実artifact' : '合成fixture'})`, () => {
  beforeEach(() => {
    vi.mocked(fetchFromR2AsJson).mockReset();
    mockObjects();
  });

  it('manifest・集計・県詳細が検証を通り、loader経由でも同じ束が得られる', async () => {
    const manifest = parseGeoAnalysisManifest(read('manifest'), slug);
    expect(manifest).not.toBeNull();
    expect(manifest?.quality.conservationChecks).toBe(PREFECTURE_AREA_CODES.length);
    const snapshot = parseGeoAnalysisSnapshot(read('item'), slug);
    expect(snapshot?.rows).toHaveLength(PREFECTURE_AREA_CODES.length);
    expect(snapshot?.primaryMetricKey).toBe('halvedPopulationShare2020');
    const bundle = await loadGeoAnalysisBundle(slug);
    expect(bundle?.manifest.generatedAt).toBe(snapshot?.generatedAt);
    // 実artifactは47県すべて、合成fixtureは県詳細を持つ1県を読む。
    const prefs = root ? PREFECTURE_AREA_CODES.map(to2DigitPrefCode) : [fixturePref];
    let meshes = 0;
    for (const pref of prefs) {
      const loaded = await loadGeoAnalysisPrefBundle(slug, pref);
      expect(loaded, pref).not.toBeNull();
      if (loaded?.detail.slug !== slug) throw new Error('slug');
      meshes += loaded.detail.meshes.length;
      expect(districtChangeSpatialMeshes(loaded.detail)).toHaveLength(loaded.detail.meshes.length);
    }
    expect(meshes).toBe(root ? manifest?.quality.populatedMeshes : detail.meshes.length);
  }, 120_000);

  it('県詳細の改変・版混在・集計行との乖離・入力の差し替えを拒否する', async () => {
    const key = `pref/${fixturePref}`;
    const pref = read(key);
    const manifest = read('manifest');
    const item = read('item');
    const reject = async (overrides: Record<string, unknown>) => {
      mockObjects(new Map(Object.entries(overrides)));
      return loadGeoAnalysisPrefBundle(slug, fixturePref);
    };
    expect(await reject({})).not.toBeNull();
    expect(await reject({ [key]: { ...pref, areaName: '改変' } })).toBeNull();
    const shifted = structuredClone(pref);
    shifted.meshes[0][3] += 1;
    expect(await reject({ [key]: shifted })).toBeNull();
    expect(await reject({ manifest: { ...manifest, generatedAt: '2026-01-01T00:00:00.000Z' } })).toBeNull();
    const row = structuredClone(item);
    row.rows.find((r: any) => r.areaCode === fixtureAreaCode).values.halvedMeshShare += 1;
    expect(await reject({ item: row })).toBeNull();
    const swapped = structuredClone(manifest);
    swapped.inputs[3].sha256 = '2'.repeat(64);
    expect(parseGeoAnalysisManifest(swapped, slug)).toBeNull();
    const dropped = structuredClone(manifest);
    dropped.stages.splice(1, 1);
    expect(parseGeoAnalysisManifest(dropped, slug)).toBeNull();
    // 県詳細を持たない県 (manifest の行だけ) は、束として読めない。
    if (!root) expect(await loadGeoAnalysisPrefBundle(slug, to2DigitPrefCode(PREFECTURE_AREA_CODES[0]!))).toBeNull();
  }, 60_000);
});
