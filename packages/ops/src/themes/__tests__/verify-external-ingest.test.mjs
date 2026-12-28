import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { verifyIngestReport } from '../verify-external-ingest.mjs';
import { to2DigitPrefCode } from '../../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../../r2-storage/mirror/r2-keys.mjs';

/**
 * R2 へ上げる直前の検査が、壊れた値・報告と違うファイル・想定外の場所を通さないことを守る。
 * この検査が素通りすると、取り込みの報告は PASS のまま、47 県そろわない値や別の場所のファイルが本番の R2 に出る。
 */
const require = createRequire(import.meta.url);
const prefectures = require('../../../../area/mirror/prefectures.cjs').PREFECTURES;
const sha = (text) => createHash('sha256').update(text).digest('hex');

const KEY = 'app/stats/health-checkup-smoking-rate/values.json';

function payload(overrides = {}) {
  const rows = prefectures.map((p, i) => ({
    areaCode: p.prefCode, areaName: p.prefName, yearCode: '2023', yearName: '2023年度', value: 20 + i / 10, unit: '％',
  }));
  return {
    metricKey: 'health-checkup-smoking-rate',
    entityKind: 'prefecture',
    rows,
    meta: { generatedAt: '2026-11-13T00:00:00.000Z', rowCount: rows.length, areaCount: 47, yearRange: ['2023', '2023'], recipe: { configHash: 'abc' } },
    ...overrides,
  };
}

/** 中身から報告と読み出し関数を組み立てる。reportOverrides で報告だけを差し替える */
function staged(body, reportOverrides = {}, key = KEY) {
  const content = JSON.stringify(body);
  const report = { status: 'PASS', localStaged: true, metrics: 1, files: [{ key, sha256: sha(content) }], ...reportOverrides };
  return { report, read: () => content };
}

test('47 都道府県そろった値と、それを指す報告なら、上げるキーを返す', () => {
  const { report, read } = staged(payload());

  assert.deepEqual(verifyIngestReport(report, read), [KEY]);
});

test('取り込みが PASS でない・手元に書いていない報告は通さない', () => {
  const ok = staged(payload());

  assert.throws(() => verifyIngestReport({ ...ok.report, status: 'FAIL' }, ok.read), /not PASS/);
  assert.throws(() => verifyIngestReport({ ...ok.report, localStaged: false }, ok.read), /did not stage/);
  assert.throws(() => verifyIngestReport({ ...ok.report, files: [] }, ok.read), /no files/);
});

test('報告のハッシュと手元のファイルの中身が違えば通さない', () => {
  const { report } = staged(payload());
  const tampered = JSON.stringify(payload({ rows: payload().rows.map((r) => ({ ...r, value: r.value * 2 })) }));

  assert.throws(() => verifyIngestReport(report, () => tampered), /differs from the ingest report/);
});

test('観測値の置き場 (都道府県の values.json・市区町村の cities.json) 以外は上げない', () => {
  for (const key of [
    'app/ranking/health-checkup-smoking-rate/values.json',
    'app/stats/health-checkup-smoking-rate/municipalities.json',
    'app/stats/../home/featured.json',
    'gis/mlit-ksj/N03/values.json',
  ]) {
    const { report, read } = staged(payload(), {}, key);
    assert.throws(() => verifyIngestReport(report, read), /outside observation storage/, key);
  }
});

test('ファイルの中の指標キーが置き場と違えば通さない', () => {
  const { report, read } = staged(payload({ metricKey: 'health-checkup-daily-drinking-rate' }));

  assert.throws(() => verifyIngestReport(report, read), /metricKey mismatch/);
});

test('47 県そろわない・同じ県が 2 行ある値は通さない', () => {
  const full = payload();
  const missing = staged({ ...full, rows: full.rows.slice(0, 46), meta: { ...full.meta, rowCount: 46 } });
  const duplicated = staged({ ...full, rows: [...full.rows.slice(0, 46), full.rows[0]] });

  assert.throws(() => verifyIngestReport(missing.report, missing.read), /47 prefectures required/);
  assert.throws(() => verifyIngestReport(duplicated.report, duplicated.read), /duplicate area in a year/);
});

test('値を公表しない県がある年は、報告が県の数を宣言し、手元の数と一致したときだけ通す', () => {
  const full = payload();
  const short = { ...full, rows: full.rows.slice(0, 46), meta: { ...full.meta, rowCount: 46 } };
  const declare = (counts) => ({ files: [{ key: KEY, sha256: sha(JSON.stringify(short)), prefectureCountsByYear: counts }] });
  const run = (counts) => { const { report, read } = staged(short, declare(counts)); return verifyIngestReport(report, read); };

  assert.deepEqual(run({ 2023: 46 }), [KEY]);
  assert.throws(() => run({ 2023: 45 }), /45 prefectures declared, 46 staged/);
  assert.throws(() => run({ 2022: 46 }), /46 prefectures declared, 0 staged/);
  assert.throws(() => run({ 2023: 47 }), /must be 1-46/);
});

test('数値でない値・県でない地域コード・4 桁でない年は通さない', () => {
  const full = payload();
  const withRow = (row) => staged({ ...full, rows: [{ ...full.rows[0], ...row }, ...full.rows.slice(1)] });

  for (const [row, pattern] of [
    [{ value: null }, /non-finite value/],
    [{ value: Number.NaN }, /non-finite value/],
    [{ areaCode: '00000' }, /invalid prefecture code/],
    [{ areaCode: '13101' }, /invalid prefecture code/],
    [{ yearCode: '2023100000' }, /yearCode must be 4 digits/],
  ]) {
    const { report, read } = withRow(row);
    assert.throws(() => verifyIngestReport(report, read), pattern);
  }
});

test('取得レシピの無い値は通さない (R2 の値が指標定義より古いことを追えなくなる)', () => {
  const full = payload();
  const { report, read } = staged({ ...full, meta: { ...full.meta, recipe: undefined } });

  assert.throws(() => verifyIngestReport(report, read), /recipe is missing/);
});

test('値の無い県 (null) は、報告が件数を宣言した公開中の行だけ通し、宣言と食い違えば通さない', () => {
  const full = payload();
  const rows = [{ ...full.rows[0], value: null, rank: null }, ...full.rows.slice(1)];
  const withNull = (declared) => staged({ ...full, rows }, { files: [{ key: KEY, sha256: sha(JSON.stringify({ ...full, rows })), ...(declared === undefined ? {} : { preservedNullRows: declared }) }] });

  assert.deepEqual(verifyIngestReport(withNull(1).report, withNull(1).read), [KEY]);
  assert.throws(() => verifyIngestReport(withNull(undefined).report, withNull(undefined).read), /report declares 0/);
  assert.throws(() => verifyIngestReport(withNull(2).report, withNull(2).read), /report declares 2/);

  const ranked = [{ ...full.rows[0], value: null, rank: 3 }, ...full.rows.slice(1)];
  const rankedStaged = staged({ ...full, rows: ranked }, { files: [{ key: KEY, sha256: sha(JSON.stringify({ ...full, rows: ranked })), preservedNullRows: 1 }] });
  assert.throws(() => verifyIngestReport(rankedStaged.report, rankedStaged.read), /null value must have null rank/);
});

/** 市区町村の値 (cities.json)。2 年ぶん・団体コード 5 桁・都道府県コード付き */
function cityPayload(overrides = {}) {
  const rows = ['2023', '2024'].flatMap((yearCode) => ['01100', '01202', '13101'].map((areaCode, i) => ({
    areaCode, areaName: `市${i}`, yearCode, yearName: `${yearCode}年度`, value: i === 2 ? null : 10 + i, unit: '％',
    rank: i === 2 ? null : i + 1, prefectureCode: to2DigitPrefCode(areaCode),
  })));
  return {
    metricKey: 'health-checkup-smoking-rate', entityKind: 'city', rows,
    meta: { rowCount: rows.length, recipe: { configHash: 'abc' } },
    ...overrides,
  };
}
const CITY_KEY = statsR2Key('health-checkup-smoking-rate', 'city');

test('市区町村の値は、報告が年ごとの団体の数と null の行の数を宣言したときだけ通す', () => {
  const declared = { preservedNullRows: 2, cityCountsByYear: { 2023: 3, 2024: 3 } };
  const ok = staged(cityPayload(), {}, CITY_KEY);
  ok.report.files[0] = { ...ok.report.files[0], ...declared };
  assert.deepEqual(verifyIngestReport(ok.report, ok.read), [CITY_KEY]);

  // 団体の数の宣言が無い・食い違う
  const noCounts = staged(cityPayload(), {}, CITY_KEY);
  noCounts.report.files[0].preservedNullRows = 2;
  assert.throws(() => verifyIngestReport(noCounts.report, noCounts.read), /cityCountsByYear is required/);
  const wrong = staged(cityPayload(), {}, CITY_KEY);
  wrong.report.files[0] = { ...wrong.report.files[0], ...declared, cityCountsByYear: { 2023: 3, 2024: 4 } };
  assert.throws(() => verifyIngestReport(wrong.report, wrong.read), /4 areas declared, 3 staged/);

  // 都道府県の値を cities.json に置いた・都道府県コードが団体コードと合わない
  const prefInCity = staged(payload(), {}, CITY_KEY);
  prefInCity.report.files[0] = { ...prefInCity.report.files[0], ...declared };
  assert.throws(() => verifyIngestReport(prefInCity.report, prefInCity.read), /entityKind must be city/);
  const badPref = cityPayload();
  badPref.rows[0].prefectureCode = '02';
  const mismatched = staged(badPref, {}, CITY_KEY);
  mismatched.report.files[0] = { ...mismatched.report.files[0], ...declared };
  assert.throws(() => verifyIngestReport(mismatched.report, mismatched.read), /prefectureCode mismatch/);
});
