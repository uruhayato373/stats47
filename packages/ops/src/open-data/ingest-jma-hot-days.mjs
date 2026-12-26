#!/usr/bin/env node
/**
 * 気象庁「過去の気象データ・ダウンロード」の画面が受け取る応答 (JSON) から、
 * day-count-max-temperature-40c-plus の観測値 (県内の気象観測点のどれかで日最高気温が 40℃以上
 * = 酷暑日になった日数) を作る。
 *
 * 取り方は 2 段で、2 段の値が合わなければ何も書かない。
 *   1. 全観測点について「40℃以上の日数」を 28 日ずつ 6 区間 (5月1日〜10月15日) で聞く (気象庁側の集計)。
 *   2. 1 日でもあった地点だけ日最高気温の日別値を取り、40.0 以上の日を数えて 1 と突き合わせ、県ごとに日付の和を取る。
 * 画面は「自動化ツール等による過度のアクセスはお控えください」と書いているので、直列で間隔を空ける。
 * 値は後から直されることがあるので原典を SHA-256 で固定せず、応答が問い合わせと合うことを確かめる。
 *
 *   node --import tsx packages/ops/src/open-data/ingest-jma-hot-days.mjs [--write-local | --stage-dir <dir>] [--out <report.json>]
 * R2 へは書かない。--out は external-metric-ingest.yml が読む報告 (上げるキーと中身の SHA-256)。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleepFor } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { loadMetricConfig } from './ingest-source-files.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

export const METRIC_KEY = 'day-count-max-temperature-40c-plus';
export const API_ROOT = 'https://www.data.jma.go.jp/risk/obsdl/';
export const REQUEST_INTERVAL_MS = 1500;
/** 1 回の問い合わせに載せる地点の数。画面のデータ量の上限より十分小さくする */
export const COUNT_CHUNK = 200;
export const DAILY_CHUNK = 60;
const THRESHOLD = '40';
/** 画面の要素番号。212 = 日最高気温○℃以上の日数、202 = 日の最高気温 */
const COUNT_ELEMENT = ['212', THRESHOLD];
const DAILY_ELEMENT = ['202', ''];
/** '8128' = 任意の日数 (28 日) ごとの値。40℃は 28 日などの任意日数の集計でだけ指定できる */
const COUNT_PERIOD = '8128';
const COUNT_WINDOWS = 6;
const SEASON_DAYS = 168; // 5月1日〜10月15日
const HOKKAIDO_REGION_IDS = [11, 24];
const ANTARCTICA_REGION_ID = 99;
/** 富士山は山梨県と静岡県の両方の一覧に出る。山頂で 40℃には達しないので、どちらの県にも数えない */
export const UNATTRIBUTED_STATIONS = ['s47639'];

/** 画面の地域名 (「東京」「石狩」など) を都道府県名にする。北海道は地域の番号で分かれている。 */
export function regionPrefecture({ prid, name }) {
  const hit = PREFECTURES.find((p) => p.prefName === name || p.prefName.replace(/[都府県]$/, '') === name);
  if (hit) return hit.prefName;
  assert.ok(prid >= HOKKAIDO_REGION_IDS[0] && prid <= HOKKAIDO_REGION_IDS[1], `地域 ${prid} ${name} の都道府県が分からない`);
  return '北海道';
}

/** 地点の一覧の応答から、気温を観測する地点を取り出す。kansoku の 3 桁目が気温の有無。 */
export function temperatureStations(body, prefName) {
  const stations = new Map();
  for (const marker of body.markers ?? []) {
    if (marker.kind !== 'station' || marker.kansoku[2] === '0' || UNATTRIBUTED_STATIONS.includes(marker.stid)) continue;
    assert.match(marker.stid, /^[sa]\d{4,5}$/, `地点番号の形が違う (${marker.stid})`);
    stations.set(marker.stid, { stid: marker.stid, name: marker.stname, prefName });
  }
  return [...stations.values()];
}

export function tableForm(stids, year, { period, element }) {
  const [endMonth, endDay] = ['10', '15'];
  // 任意日数の集計は開始の月日を末尾とする区間から始まるので、5月28日を指定すると 5月1日から 28 日ずつになる
  const startDay = period === COUNT_PERIOD ? '28' : '1';
  return {
    stationNumList: JSON.stringify(stids), aggrgPeriod: period, elementNumList: JSON.stringify([element]), interAnnualType: '1',
    ymdList: JSON.stringify([String(year), String(year), '5', endMonth, startDay, endDay]),
    option: JSON.stringify({ list: ['obs'], nyear: 0 }), downloadFlag: 'false', rmkFlag: '1', disconnectFlag: '1',
    youbiFlag: '0', fukenFlag: '0', kijiFlag: '0', csvFlag: '1', ymdLiteral: '1', jikantaiFlag: '0', jikantaiList: '[]',
  };
}

/** 応答を地点ごとの { 日付, 値 } にする。問い合わせと違う地点・要素・期間の応答は落とす。 */
export function parseTable(body, stids, year, { period, element }) {
  assert.ok(!body.error, `${year}: ${body.error?.code}`);
  assert.deepEqual(body.request?.stationNumList, stids, `${year}: 応答の地点が問い合わせと違う`);
  assert.equal(String(body.request.aggrgPeriod), period, `${year}: 応答の集計期間が違う`);
  assert.deepEqual(body.request.elementNumList, [element], `${year}: 応答の要素が違う`);
  const isCount = period === COUNT_PERIOD;
  const length = isCount ? COUNT_WINDOWS : SEASON_DAYS;
  if (isCount) assert.equal(body.metadata.period.start, `${year}-05-01`, `${year}: 集計の起点が違う`);
  assert.equal(body.locations?.length, stids.length, `${year}: 応答の地点数が違う`);
  return body.locations.map((location, i) => {
    assert.equal(location.station.num, stids[i].slice(1), `${year}: 地点の並びが違う`);
    const [series] = location.timeseries;
    assert.equal(String(series.metadata.element.num), element[0], `${year} ${stids[i]}: 要素が違う`);
    if (isCount) assert.equal(series.metadata.element.threshold, THRESHOLD, `${year} ${stids[i]}: しきい値が違う`);
    const dates = series.axis.timestamp;
    const values = series.columns.values.value;
    assert.equal(dates.length, length, `${year} ${stids[i]}: ${length} 件が要る (${dates.length} 件)`);
    assert.equal(values.length, length, `${year} ${stids[i]}: 値の数が違う`);
    assert.ok(dates.every((d) => d.startsWith(`${year}-`)), `${year} ${stids[i]}: 年が違う`);
    return { stid: stids[i], dates, values };
  });
}

/** 直列で間隔を空けて画面に問い合わせる */
export function createClient({ fetchFn = fetch, sleep = sleepFor, apiRoot = API_ROOT } = {}) {
  let requests = 0;
  async function post(pathname, form) {
    if (requests > 0) await sleep(REQUEST_INTERVAL_MS);
    requests += 1;
    const res = await fetchFn(new URL(pathname, apiRoot), { method: 'POST', body: new URLSearchParams(form), signal: AbortSignal.timeout(120000) });
    assert.ok(res.ok, `${pathname}: HTTP ${res.status}`);
    return res.json();
  }
  return { post, get requests() { return requests; } };
}

export async function fetchStations(client) {
  const top = await client.post('top/station', { pd: '00', format: 'json' });
  const regions = (top.prefTable ?? []).flat().filter((c) => c?.prid != null && c.prid !== ANTARCTICA_REGION_ID);
  const stations = [];
  for (const region of regions) {
    const prefName = regionPrefecture(region);
    const body = await client.post('top/station', { pd: String(region.prid).padStart(2, '0'), format: 'json' });
    stations.push(...temperatureStations(body, prefName));
  }
  assert.equal(new Set(stations.map((s) => s.stid)).size, stations.length, '地点が 2 つの地域に出ている');
  assert.equal(new Set(stations.map((s) => s.prefName)).size, PREFECTURES.length, '気温を観測する地点の無い県がある');
  return stations;
}

const chunks = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

/** 1 年分。県ごとの酷暑日の日数と、検算に使う地点の数を返す。 */
export async function fetchYear(client, stations, year) {
  const request = async (list, spec) => parseTable(await client.post('show/table', tableForm(list.map((s) => s.stid), year, spec)), list.map((s) => s.stid), year, spec);
  const measured = new Set();
  const hits = [];
  for (const list of chunks(stations, COUNT_CHUNK)) {
    for (const [i, series] of (await request(list, { period: COUNT_PERIOD, element: COUNT_ELEMENT })).entries()) {
      const values = series.values.filter((v) => v !== null);
      if (!values.length) continue;
      measured.add(list[i].prefName);
      const count = values.reduce((sum, v) => sum + v, 0);
      if (count > 0) hits.push({ ...list[i], count });
    }
  }
  const absent = PREFECTURES.filter((p) => !measured.has(p.prefName)).map((p) => p.prefName);
  assert.deepEqual(absent, [], `${year}: 値のある地点が無い県がある`);

  const dates = new Map(PREFECTURES.map((p) => [p.prefName, new Set()]));
  const observations = [];
  for (const list of chunks(hits, DAILY_CHUNK)) {
    for (const [i, series] of (await request(list, { period: '1', element: DAILY_ELEMENT })).entries()) {
      const hot = series.dates.filter((_, d) => series.values[d] !== null && series.values[d] >= Number(THRESHOLD));
      assert.equal(hot.length, list[i].count, `${year} ${list[i].stid} ${list[i].name}: 日別値の ${hot.length} 日と集計の ${list[i].count} 日が違う`);
      for (const date of hot) {
        dates.get(list[i].prefName).add(date);
        observations.push({ date, prefName: list[i].prefName, station: list[i].name, value: series.values[series.dates.indexOf(date)] });
      }
    }
  }
  return {
    days: new Map([...dates].map(([prefName, set]) => [prefName, set.size])),
    hitStations: hits.length,
    observations,
  };
}

/** 指標の行にする。1 年でも欠ければ例外になり、行は返らない。 */
export async function fetchRows({ from, to, fetchFn, sleep, apiRoot }) {
  const client = createClient({ fetchFn, sleep, apiRoot });
  const stations = await fetchStations(client);
  const rows = [];
  const years = [];
  const observations = [];
  for (let year = from; year <= to; year += 1) {
    const result = await fetchYear(client, stations, year);
    for (const [areaName, value] of result.days) rows.push({ areaName, yearCode: String(year), value });
    years.push({ year, hitStations: result.hitStations, stationDays: result.observations.length, prefectures: [...result.days.values()].filter(Boolean).length });
    observations.push(...result.observations);
  }
  assert.equal(rows.length, PREFECTURES.length * (to - from + 1), '47 県 × 全年がそろわない');
  return { rows, stations: stations.length, years, observations, requests: client.requests };
}

export async function ingest({ root = ROOT, writeLocal = false, stageDir, out, fetchFn, sleep, loadConfig = loadMetricConfig }) {
  assert.ok(writeLocal || stageDir, 'pass --write-local or --stage-dir');
  const config = loadConfig(METRIC_KEY, root);
  const { from, to } = config.years;
  const { rows, ...checks } = await fetchRows({ from, to, fetchFn, sleep });
  const outDir = stageDir ? path.resolve(stageDir) : path.join(root, '.local/r2/app/stats');
  const { outPath } = writeStatsValues({ metricKey: METRIC_KEY, unit: config.unit, rows, yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir });
  const content = fs.readFileSync(outPath);
  parseStatsValuesPayload(JSON.parse(String(content)));
  const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: Boolean(writeLocal), metrics: 1, rows: rows.length,
    checks: { prefectures: PREFECTURES.length, ...checks },
    files: [{ key: statsR2Key(METRIC_KEY, 'prefecture'), sha256: sha256(content), path: outPath, rows: rows.length }] };
  if (out) writeJson(path.resolve(root, out), report);
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    'write-local': { type: 'boolean', default: false }, 'stage-dir': { type: 'string' }, out: { type: 'string' },
  } });
  const report = await ingest({ writeLocal: options['write-local'], stageDir: options['stage-dir'], out: options.out });
  const { observations, ...checks } = report.checks;
  console.log(JSON.stringify({ status: report.status, rows: report.rows, checks: { ...checks, observations: observations.length } }));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
