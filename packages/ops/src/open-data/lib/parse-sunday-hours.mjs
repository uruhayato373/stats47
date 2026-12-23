/**
 * 医療情報ネット (ナビイ) の施設票と診療科・診療時間票 (CSV.zip) から、日曜の診療開始・終了時刻を登録した施設数を県別に数える。
 *
 * 数え方: 施設 ID で重複を除き、いずれかの診療科・時間帯に日曜の診療開始と終了の両方があり、00:00-00:00 ではない施設を 1 と数える。
 * 時間の登録が 1 つも無い施設は「不明」で、休診 (0) とはみなさない。そのため県の値は登録ベースの下限になる。
 * 施設票の「毎週決まった曜日に休診（日）」フラグとは別の定義 (フラグは診療日の有無を時間で持たない)。
 */
import assert from 'node:assert/strict';
import { parse } from 'csv-parse';
import unzipper from 'unzipper';
import { isPrefectureAreaCode, to5DigitPrefCode } from '../../../../area/mirror/prefectures.cjs';

const DAYS = ['月', '火', '水', '木', '金', '土', '日', '祝'];
const EMPTY_TIME = new Set(['', '00:00']);

async function eachRecord(zipPath, memberPattern, onRecord) {
  const directory = await unzipper.Open.file(zipPath);
  const members = directory.files.filter((f) => f.type === 'File' && memberPattern.test(f.path));
  assert.equal(members.length, 1, `${zipPath}: expected 1 CSV member, got ${members.length}`);
  const parser = members[0].stream().pipe(parse({ bom: true, columns: true }));
  for await (const record of parser) onRecord(record);
}

function requireColumns(record, names, label) {
  for (const name of names) assert.ok(name in record, `${label}: column ${name} missing`);
}

/** 県コード (2 桁) → { facilities, withHours, registered, flagOpen, both }。both は時間の登録とフラグの両方で日曜に開いている施設。 */
export async function countSundayRegistered({ facilityZip, hoursZip }) {
  const prefOf = new Map();
  const flagOpen = new Set();
  let checked = false;
  await eachRecord(facilityZip, /facility_info.*\.csv$/, (r) => {
    if (!checked) requireColumns(r, ['ID', '都道府県コード', '毎週決まった曜日に休診（日）'], 'facility');
    checked = true;
    assert.ok(/^\d{2}$/.test(r['都道府県コード']) && isPrefectureAreaCode(to5DigitPrefCode(r['都道府県コード'])), `facility ${r.ID}: prefecture code`);
    assert.ok(!prefOf.has(r.ID), `facility ${r.ID}: duplicate ID`);
    prefOf.set(r.ID, r['都道府県コード']);
    // 定義書: 0=休診, 1=診療
    if (r['毎週決まった曜日に休診（日）'] === '1') flagOpen.add(r.ID);
  });
  const withHours = new Set();
  const sunday = new Set();
  let checkedHours = false;
  await eachRecord(hoursZip, /speciality_hours.*\.csv$/, (r) => {
    if (!checkedHours) requireColumns(r, ['ID', ...DAYS.flatMap((d) => [`${d}_診療開始時間`, `${d}_診療終了時間`])], 'hours');
    checkedHours = true;
    assert.ok(prefOf.has(r.ID), `hours ${r.ID}: facility missing`);
    if (DAYS.some((d) => r[`${d}_診療開始時間`] && r[`${d}_診療終了時間`])) withHours.add(r.ID);
    const start = r['日_診療開始時間'];
    const end = r['日_診療終了時間'];
    if (start && end && !(EMPTY_TIME.has(start) && EMPTY_TIME.has(end))) sunday.add(r.ID);
  });
  const byPref = new Map();
  for (const [id, pref] of prefOf) {
    const row = byPref.get(pref) ?? { facilities: 0, withHours: 0, registered: 0, flagOpen: 0, both: 0 };
    row.facilities += 1;
    if (withHours.has(id)) row.withHours += 1;
    if (sunday.has(id)) row.registered += 1;
    if (flagOpen.has(id)) row.flagOpen += 1;
    if (sunday.has(id) && flagOpen.has(id)) row.both += 1;
    byPref.set(pref, row);
  }
  return byPref;
}

export function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let cov = 0;
  let vx = 0;
  let vy = 0;
  for (let i = 0; i < n; i++) {
    cov += (xs[i] - mx) * (ys[i] - my);
    vx += (xs[i] - mx) ** 2;
    vy += (ys[i] - my) ** 2;
  }
  return cov / Math.sqrt(vx * vy);
}
