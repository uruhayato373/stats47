/**
 * 2050 年に周りの人口が半分以下になる小学校・医療機関はどれだけあるか。
 *   node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/halving-facilities.ts
 * 施設の代表点から 2km 以内に中心がある 500m 区画 (m500r6-24) の人口を足し、2020 年と 2050 年を比べる。施設は原典の時点のまま。
 */
import { prefectureAreaCodeOf } from '@stats47/area';

import { PREFS, aggregator, chartData, csv, metres, pct, people, prefecturePoints, readCells, startRun, type Cell, type Sums } from './common';
import { municipalityRows, writeMetricValues } from './municipalities';

const METRIC = 'elementary-school-population-halving-share';
/** 先頭が指標の半径。 */
const RADII = [2000, 1000, 4000];
const FIELDS = ['PTN_2020', 'PTN_2050', 'PTA_2025', 'PTA_2050'];
const KINDS = ['school', 'hospital', 'clinic'] as const;
/** 市区町村の順位に使う最少の学校数。少ないと 1 校で割合が大きく動く。 */
const MIN_SCHOOLS = 5;

async function main() {
  const run = startRun('geo-halving-area-elementary-schools');
  const D = 0.05;
  const grid = new Map<string, Cell[]>();
  let national2020 = 0;
  for (const pref of PREFS) {
    for (const c of await readCells(run, 'm500r6', pref.code, FIELDS)) {
      national2020 += c.v.PTN_2020!;
      const key = `${Math.floor(c.x / D)}:${Math.floor(c.y / D)}`;
      const list = grid.get(key);
      if (list) list.push(c);
      else grid.set(key, [c]);
    }
  }
  run.check('2020年の総人口 = 令和2年国勢調査 126,146,099 人', Math.abs(people(national2020) - 126_146_099) <= 1);

  const facilities: { kind: (typeof KINDS)[number]; pref: string; city: string; name: string; x: number; y: number }[] = [];
  for (const f of await prefecturePoints(run, 'P29', '23')) {
    // 公立 (都道府県・市区町村) の小学校と、小学校にあたる課程を持つ義務教育学校。休校中は除く。
    if (['16001', '16014'].includes(String(f.p.P29_003)) && ['2', '3'].includes(String(f.p.P29_006)) && String(f.p.P29_007) !== '2')
      facilities.push({ kind: 'school', pref: f.pref, city: String(f.p.P29_001), name: String(f.p.P29_004), x: f.x, y: f.y });
  }
  for (const f of await prefecturePoints(run, 'P04', '20')) {
    const type = Number(f.p.facilityType);
    if (type === 1 || type === 2) facilities.push({ kind: type === 1 ? 'hospital' : 'clinic', pref: f.pref, city: '', name: String(f.p.facilityName), x: f.x, y: f.y });
  }

  const agg = aggregator();
  const rows: (string | number)[][] = [];
  const examples: Record<string, unknown>[] = [];
  for (const f of facilities) {
    const sums: number[][] = RADII.map(() => FIELDS.map(() => 0));
    let nearest = { d: Infinity, city: '' };
    const ci = Math.floor(f.x / D);
    const cj = Math.floor(f.y / D);
    for (let i = ci - 1; i <= ci + 1; i += 1)
      for (let j = cj - 1; j <= cj + 1; j += 1)
        for (const c of grid.get(`${i}:${j}`) ?? []) {
          const d = metres(f.x, f.y, c.x, c.y);
          if (d < nearest.d && !c.city.includes('_')) nearest = { d, city: c.city };
          RADII.forEach((r, n) => { if (d <= r) FIELDS.forEach((k, m) => { sums[n]![m] += c.v[k]!; }); });
        }
    // 病院・診療所は市区町村コードを持たないので、いちばん近い区画の市区町村にする。
    const city = f.city || nearest.city || prefectureAreaCodeOf(f.pref);
    const values: Sums = {};
    RADII.forEach((r, n) => {
      const [a, b, childA, childB] = sums[n]! as [number, number, number, number];
      const state = a === 0 ? 'empty' : b * 2 <= a ? 'half' : 'keep';
      for (const s of ['empty', 'half', 'keep']) values[`${f.kind}_${r}_${s}`] = s === state ? 1 : 0;
      if (f.kind === 'school') values[`child_${r}_half`] = childA > 0 && childB * 2 <= childA ? 1 : 0;
      if (n === 0) {
        values[`${f.kind}_grow`] = a > 0 && b >= a ? 1 : 0;
        rows.push([f.kind, f.pref, city, f.name, state, ...[a, b, childA, childB].map((v) => people(v))]);
        if (state === 'half') examples.push({ kind: f.kind, pref: f.pref, cityCode: city, name: f.name, around2020: people(a), around2050: people(b), changePct: Math.round((b / a - 1) * 1000) / 10 });
      }
    });
    values[`${f.kind}_total`] = 1;
    values.cells = 1;
    agg.push(f.pref, city, Object.fromEntries(KINDS.flatMap((k) => [`${k}_total`, `${k}_grow`, ...RADII.flatMap((r) => ['empty', 'half', 'keep'].map((s) => `${k}_${r}_${s}`))]).concat(RADII.map((r) => `child_${r}_half`), 'cells').map((k) => [k, values[k] ?? 0])));
  }
  run.artifact('facilities.json', { columns: ['kind', 'pref', 'cityCode', 'name', 'state2km', 'pop2020', 'pop2050', 'child2025', 'child2050'], rows });
  agg.verify(run);
  for (const kind of KINDS)
    for (const r of RADII)
      run.check(`${kind} ${r}m: 半分以下 + それより多く残る + 周りに人がいない = 全数`, ['half', 'keep', 'empty'].reduce((s, k) => s + agg.national[`${kind}_${r}_${k}`]!, 0) === agg.national[`${kind}_total`]);
  // 途中の行から別に数え直す。
  run.check('小学校の数え直しが一致', rows.filter((r) => r[0] === 'school' && r[4] === 'half').length === agg.national.school_2000_half);

  const main = RADII[0]!;
  const view = (s: Sums) => Object.fromEntries(KINDS.flatMap((k) => [
    [`${k}s`, s[`${k}_total`]], [`${k}sHalf`, s[`${k}_${main}_half`]], [`${k}sHalfPct`, pct(s[`${k}_${main}_half`]!, s[`${k}_total`]!)],
    ...(k === 'school' ? [['schoolsChildHalf', s[`child_${main}_half`]], ['schoolsChildHalfPct', pct(s[`child_${main}_half`]!, s.school_total!)]] : []),
    [`${k}sGrow`, s[`${k}_grow`]],
  ]));
  const share = (s: Sums) => (s.school_total === 0 ? null : Number(((s[`school_${main}_half`]! / s.school_total!) * 100).toFixed(3)));
  const { rows: cities } = municipalityRows(run, agg, 'cells', 0);
  // 学校の数を母数にした除外理由に置き換える (この指標は区画でなく学校を数える)。
  const ranked = cities.map((c) => ({ ...c, excluded: c.sums.school_total! < MIN_SCHOOLS ? `小学校が${MIN_SCHOOLS}校未満` : '' }));
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!) }))));
  run.write('evidence/municipalities.csv', csv(ranked.map((c) => ({ code: c.code, name: c.name, ward: c.ward ? 1 : 0, municipality: c.municipality ? 1 : 0, excluded: c.excluded, ...view(c.sums) }))));
  run.write('evidence/schools-halving.csv', csv(examples.filter((e) => e.kind === 'school').map(({ kind: _kind, ...e }) => e)));
  run.write('evidence/hospitals-halving.csv', csv(examples.filter((e) => e.kind === 'hospital').map(({ kind: _kind, ...e }) => e)));
  run.write('evidence/summary.json', {
    metricKey: METRIC, national: view(agg.national),
    sensitivity: RADII.map((r) => ({ metres: r, ...Object.fromEntries(KINDS.map((k) => [`${k}HalfPct`, pct(agg.national[`${k}_${r}_half`]!, agg.national[`${k}_total`]!)])), childHalfPct: pct(agg.national[`child_${r}_half`]!, agg.national.school_total!), empty: agg.national[`school_${r}_empty`],
      top5: PREFS.map((p) => ({ name: p.name, value: pct(agg.byPref.get(p.code)![`school_${r}_half`]!, agg.byPref.get(p.code)!.school_total!)! })).sort((a, b) => b.value - a.value).slice(0, 5) })),
  });
  writeMetricValues(run, METRIC, '2050', PREFS.map((p) => ({ areaCode: p.areaCode, value: share(agg.byPref.get(p.code)!)! })), { rows: ranked, value: share });
  chartData(run, 'school-population-halving-share', {
    year: '2050', label: '周りの人口が2050年に半分以下になる小学校の割合', subtitle: '公立小学校は2023年度のまま・2km以内の人口を2020年と比較', unit: '%', scheme: 'Oranges',
    formula: '代表点から2km以内の500m区画の人口が、2050年に2020年の半分以下になる公立小学校の数 ÷ 県内の公立小学校の数。',
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)![`school_${main}_half`]!, agg.byPref.get(p.code)!.school_total!)!])),
  });
  chartData(run, 'hospital-population-halving-share', {
    year: '2050', label: '周りの人口が2050年に半分以下になる病院の割合', subtitle: '病院は2020年のまま・2km以内の人口を2020年と比較', unit: '%', scheme: 'Oranges',
    formula: '代表点から2km以内の500m区画の人口が、2050年に2020年の半分以下になる病院の数 ÷ 県内の病院の数。',
    values: new Map(PREFS.map((p) => [p.code, pct(agg.byPref.get(p.code)![`hospital_${main}_half`]!, agg.byPref.get(p.code)!.hospital_total!)!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
