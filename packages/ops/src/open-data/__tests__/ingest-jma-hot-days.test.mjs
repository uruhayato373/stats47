import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { METRIC_KEY, REQUEST_INTERVAL_MS, fetchRows, ingest, parseTable, regionPrefecture, tableForm, temperatureStations } from '../ingest-jma-hot-days.mjs';
import { loadMetricConfig } from '../ingest-source-files.mjs';

/** 県の順に 1 地点ずつ。東京都 (13 番目) だけ 2 地点 */
const STATIONS = [...PREFECTURES.map((p, i) => ({ prid: i + 1, stid: `a${String(i + 1).padStart(4, '0')}`, pref: p.prefName })),
  { prid: 13, stid: 'a9013', pref: '東京都' }];
const regionName = (pref) => (pref === '北海道' ? '石狩' : pref.replace(/[都府県]$/, ''));
/** 画面の地域番号は都道府県の番号と違うが、北海道の地域 (14) だけは番号で判定されるので合わせる */
const regionId = (i) => (PREFECTURES[i].prefName === '北海道' ? 14 : 100 + i);
const marker = (stid, kansoku = '111111') => ({ kind: 'station', stid, stname: stid, kansoku });

const seasonDates = (year) => Array.from({ length: 168 }, (_, i) => new Date(Date.UTC(year, 4, 1 + i)).toISOString().slice(0, 10));

/** hot: { stid: [日付の番号] }。miscount の地点は集計だけ 1 日多く返す */
function fakeJma({ hot = {}, miscount, silent } = {}) {
  return async (url, { body }) => {
    const form = Object.fromEntries(body);
    const json = (value) => ({ ok: true, status: 200, json: async () => value });
    if (String(url).endsWith('top/station')) {
      if (form.pd === '00') return json({ prefTable: [PREFECTURES.map((p, i) => ({ prid: regionId(i), name: regionName(p.prefName) })), [{ prid: 99, name: '南極' }, null]] });
      const i = PREFECTURES.findIndex((_, n) => String(regionId(n)) === form.pd);
      return json({ markers: STATIONS.filter((s) => s.pref === PREFECTURES[i].prefName).map((s) => marker(s.stid)) });
    }
    const stids = JSON.parse(form.stationNumList);
    const [element] = JSON.parse(form.elementNumList);
    const year = Number(JSON.parse(form.ymdList)[0]);
    const isCount = form.aggrgPeriod === '8128';
    return json({
      request: { stationNumList: stids, aggrgPeriod: isCount ? form.aggrgPeriod : 1, elementNumList: [element] },
      metadata: { period: { start: `${year}-05-01` } },
      locations: stids.map((stid) => {
        const days = hot[stid] ?? [];
        const dates = isCount ? [1, 2, 3, 4, 5, 6].map((m) => `${year}-0${m + 3}-01`) : seasonDates(year);
        const count = days.length + (stid === miscount ? 1 : 0);
        const values = isCount ? [silent === stid ? null : count, ...[0, 0, 0, 0, 0].map((v) => (silent === stid ? null : v))]
          : dates.map((_, d) => (days.includes(d) ? 40 : 39.9));
        return { station: { num: stid.slice(1) }, timeseries: [{ metadata: { element: { num: Number(element[0]), threshold: element[1] } }, axis: { timestamp: dates }, columns: { values: { value: values } } }] };
      }),
    });
  };
}

const run = (options, years = { from: 2025, to: 2025 }) => fetchRows({ ...years, fetchFn: fakeJma(options), sleep: async () => {} });

test('画面の地域名を都道府県にする。北海道の地域は番号で決め、分からない地域は落とす', () => {
  assert.equal(regionPrefecture({ prid: 44, name: '東京' }), '東京都');
  assert.equal(regionPrefecture({ prid: 61, name: '京都' }), '京都府');
  assert.equal(regionPrefecture({ prid: 14, name: '石狩' }), '北海道');
  assert.throws(() => regionPrefecture({ prid: 88, name: '不明' }), /都道府県が分からない/);
});

test('気温を観測する地点だけを 1 回ずつ取り出し、両県に出る富士山は数えない', () => {
  const body = { markers: [marker('a0001'), marker('a0001'), marker('a0002', '100000'), marker('s47639'), { kind: 'selectAll' }] };
  assert.deepEqual(temperatureStations(body, '静岡県').map((s) => s.stid), ['a0001']);
});

test('県の値は、県内の地点のどれかで 40℃以上だった日付の重複のない数になる', async () => {
  const waits = [];
  const tokyo = { a0013: [10, 11], a9013: [11, 12] };
  const { rows, years, observations } = await fetchRows({ from: 2025, to: 2025, fetchFn: fakeJma({ hot: tokyo }), sleep: async (ms) => waits.push(ms) });
  assert.equal(rows.length, 47);
  assert.equal(rows.find((r) => r.areaName === '東京都').value, 3);
  assert.equal(rows.find((r) => r.areaName === '北海道').value, 0);
  assert.deepEqual(years, [{ year: 2025, hitStations: 2, stationDays: 4, prefectures: 1 }]);
  assert.equal(observations.length, 4);
  assert.ok(waits.length > 47 && waits.every((ms) => ms === REQUEST_INTERVAL_MS));
});

test('気象庁の集計と日別値の日数が違えば落とす', async () => {
  await assert.rejects(run({ hot: { a0013: [10] }, miscount: 'a0013' }), /日別値の 1 日と集計の 2 日が違う/);
});

test('値のある地点が無い県があれば落とす', async () => {
  await assert.rejects(run({ silent: 'a0001' }), /値のある地点が無い県がある/);
});

test('問い合わせと合わない応答は落とす', async () => {
  const stids = ['a0001'];
  const spec = { period: '8128', element: ['212', '40'] };
  const form = new URLSearchParams(tableForm(stids, 2025, spec));
  assert.equal(form.get('ymdList'), '["2025","2025","5","10","28","15"]');
  const ok = await (await fakeJma()('https://x/show/table', { body: form })).json();
  assert.equal(parseTable(ok, stids, 2025, spec).length, 1);
  assert.throws(() => parseTable(ok, ['a0002'], 2025, spec), /地点が問い合わせと違う/);
  assert.throws(() => parseTable(ok, stids, 2024, spec), /起点|年が違う/);
  const wrong = structuredClone(ok);
  wrong.locations[0].timeseries[0].metadata.element.threshold = '35';
  assert.throws(() => parseTable(wrong, stids, 2025, spec), /しきい値/);
  assert.throws(() => parseTable({ error: { code: 'E_BAD_ELEMENT' } }, stids, 2025, spec), /E_BAD_ELEMENT/);
});

test('途中で失敗したら何も書かない', async (t) => {
  const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jma-hot-'));
  t.after(() => fs.rmSync(stageDir, { recursive: true, force: true }));
  const config = { ...loadMetricConfig(METRIC_KEY), years: { from: 2025, to: 2025 } };
  await assert.rejects(ingest({ stageDir, fetchFn: fakeJma({ silent: 'a0047' }), sleep: async () => {}, loadConfig: () => config }), /値のある地点が無い/);
  assert.deepEqual(fs.readdirSync(stageDir), []);
});

test('指標定義の復元手順がこの取り込みを指し、external-metric-ingest.yml から起動できる (既定は dry run)', () => {
  assert.match(loadMetricConfig(METRIC_KEY).source.config.provenance.restore, /ingest-jma-hot-days\.mjs --write-local/);
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
  const workflow = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  const { ingest: choice, dry_run: dryRun } = workflow.on.workflow_dispatch.inputs;
  assert.ok(choice.options.includes('jma-hot-days'));
  assert.equal(dryRun.default, 'true');
  const step = workflow.jobs.ingest.steps.find((s) => s.run?.includes('case "$INGEST"')).run;
  assert.match(step, /jma-hot-days\) script=packages\/ops\/src\/open-data\/ingest-jma-hot-days\.mjs;/);
});
