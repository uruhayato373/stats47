/**
 * 国有林野 (A45-19) のスギの林は、何年生が多いか。
 *   node --import tsx packages/gis/src/geo-analysis/growth/national-forest-cedar.ts
 * 1 行は小班 (林の区画) の 1 つの図形で、離れた所に分かれる小班は同じ属性の行が並び、面積は小班全体の値を繰り返す。
 * 行をそのまま足すと面積が膨らむので、小班と属性の組ごとに 1 回だけ数える。
 */
import { PREFECTURE_COUNT } from '@stats47/area';

import { PREFS, R2, aggregator, chartData, csv, ensure, pct, startRun, type Sums } from './common';

const SLUG = 'geo-national-forest-cedar-age';
/** 同じ小班かどうかを決める属性: 小班 ID・署・林小班・市町村・樹種・林齢・面積・材積。 */
const IDENTITY = ['A45_001', 'A45_009', 'A45_010', 'A45_011', 'A45_014', 'A45_015', 'A45_017', 'A45_027', 'A45_012'];
/** 樹種 1 (面積の割合がいちばん大きい樹種)。天然のスギ (天スギ) は別の区分なので入れない。 */
const CEDAR = 'スギ';
const CYPRESS = 'ヒノキ';
const BANDS = [0, 21, 41, 51, 61, 81, Infinity];
/** 県の順位に使う最少のスギの面積 (ha)。少ないと 1 つの小班で割合が大きく動く。 */
const MIN_CEDAR_HA = 1_000;
/** 森林・林業白書 (令和元年度) の国有林野の面積 758 万 ha。官行造林や端数の差があるので 1% 以内を合格にする。 */
const OFFICIAL_HA = 7_580_000;
const CENTI = 100;

async function main() {
  const run = startRun(SLUG);
  const list = JSON.parse((await run.fetchInput(`${R2}/app/geo/datasets/A45/item.json`)).toString('utf8')) as { version: string; assets: { key: string }[] };
  run.check('国有林野の版が 19', list.version === '19');
  const prefOf = (key: string) => key.split('/')[4]!;
  run.check('47 都道府県のファイルがある', new Set(list.assets.map((a) => prefOf(a.key))).size === PREFECTURE_COUNT, { files: list.assets.length });
  for (let i = 0; i < list.assets.length; i += 8) await Promise.all(list.assets.slice(i, i + 8).map((a) => run.fetchInput(`${R2}/${a.key}`)));

  const agg = aggregator();
  const seen = new Map<string, string>();
  const species = new Map<string, number>();
  let rows = 0;
  let repeated = 0;
  let noAge = 0;
  for (const { key } of [...list.assets].sort((a, b) => a.key.localeCompare(b.key))) {
    const pref = prefOf(key);
    const topology = JSON.parse((await run.fetchInput(`${R2}/${key}`)).toString('utf8')) as { objects: Record<string, { geometries: { properties: Record<string, string | number | null> }[] }> };
    for (const { properties: p } of Object.values(topology.objects).flatMap((o) => o.geometries)) {
      rows += 1;
      const id = JSON.stringify(IDENTITY.map((k) => p[k]));
      if (seen.has(id)) {
        ensure(seen.get(id) === pref, `${id}: 2 つの県に出る`);
        repeated += 1;
        continue;
      }
      seen.set(id, pref);
      const area = Math.round(Number(p.A45_027 ?? 0) * CENTI);
      ensure(Number.isFinite(area) && area >= 0, `${id}: 面積`);
      const name = String(p.A45_015 ?? '');
      species.set(name, (species.get(name) ?? 0) + area);
      const age = Number(p.A45_017 ?? 0);
      const values: Sums = { cells: 1, all: area, cedar: 0, cypress: name === CYPRESS ? area : 0, cedarNoAge: 0, ...Object.fromEntries(BANDS.slice(0, -1).map((b) => [`age_${b}`, 0])) };
      if (name === CEDAR) {
        values.cedar = area;
        if (age > 0) values[`age_${[...BANDS].reverse().find((b) => age >= b)!}`] = area;
        else { values.cedarNoAge = area; noAge += 1; }
      }
      agg.push(pref, pref, values);
    }
  }
  agg.verify(run);
  const total = agg.national.all! / CENTI;
  run.check('面積の合計が公表の 758 万 ha と 1% 以内', Math.abs(total / OFFICIAL_HA - 1) <= 0.01, { hectares: total, rows, repeated, subcompartments: seen.size });
  run.check('樹種ごとの面積の和 = 全体', [...species.values()].reduce((s, v) => s + v, 0) === agg.national.all);
  run.check('林齢の帯の和 + 林齢なし = スギの面積', BANDS.slice(0, -1).reduce((s, b) => s + agg.national[`age_${b}`]!, 0) + agg.national.cedarNoAge! === agg.national.cedar, { noAge });

  const ha = (v: number) => Math.round(v / CENTI);
  const over50 = (s: Sums) => s.age_51! + s.age_61! + s.age_81!;
  const aged = (s: Sums) => s.cedar! - s.cedarNoAge!;
  const view = (s: Sums) => ({
    forestHa: ha(s.all!), cedarHa: ha(s.cedar!), cedarSharePct: pct(s.cedar!, s.all!), cypressHa: ha(s.cypress!),
    over50Ha: ha(over50(s)), over50Pct: pct(over50(s), aged(s)), under21Ha: ha(s.age_0!), under21Pct: pct(s.age_0!, aged(s)),
  });
  const ranked = PREFS.filter((p) => agg.byPref.get(p.code)!.cedar! / CENTI >= MIN_CEDAR_HA);
  run.write('evidence/prefectures.csv', csv(PREFS.map((p) => ({ pref: p.code, prefName: p.name, ...view(agg.byPref.get(p.code)!), ranked: ranked.includes(p) ? 1 : 0 }))));
  // 表は 20 年刻みにそろえる (51 年の線は、51年生以上の割合を出すためだけに置いた)。
  run.write('evidence/ages.csv', csv([[1, 20, ['age_0']], [21, 40, ['age_21']], [41, 60, ['age_41', 'age_51']], [61, 80, ['age_61']], [81, '', ['age_81']]].map(([fromAge, toAge, keys]) => {
    const area = (keys as string[]).reduce((t, k) => t + agg.national[k]!, 0);
    return { fromAge, toAge, ha: ha(area), pct: pct(area, aged(agg.national)) };
  })));
  run.write('evidence/species.csv', csv([...species].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([name, v]) => ({ name: name || '記載なし', ha: ha(v), pct: pct(v, agg.national.all!) }))));
  run.write('evidence/municipalities.csv', csv(PREFS.map((p) => ({ code: p.areaCode, municipality: 0, excluded: '' }))));
  run.write('evidence/summary.json', { national: view(agg.national), rankedPrefectures: ranked.length, minimumCedarHa: MIN_CEDAR_HA, officialHa: OFFICIAL_HA, repeatedRows: repeated, rows });
  chartData(run, 'national-forest-cedar-area', {
    year: '2019', label: '国有林のスギの面積', subtitle: '国有林野データ 2019年版', unit: 'ha', scheme: 'Greens', formula: '国有林野(A45-19)の小班のうち、面積の割合がいちばん大きい樹種がスギのものの面積の合計。同じ小班の重なりは1回だけ数える。',
    values: new Map(PREFS.map((p) => [p.code, ha(agg.byPref.get(p.code)!.cedar!)])),
  });
  chartData(run, 'national-forest-cedar-over-50-share', {
    year: '2019', label: '国有林のスギのうち51年生以上の割合', subtitle: `国有林野データ 2019年版・スギが${MIN_CEDAR_HA.toLocaleString('ja-JP')}ha以上の${ranked.length}道府県`, unit: '%', scheme: 'Greens', map: false, formula: '国有林野(A45-19)のスギの面積のうち、最新の林齢が51年以上の面積の割合。',
    values: new Map(ranked.map((p) => [p.code, pct(over50(agg.byPref.get(p.code)!), aged(agg.byPref.get(p.code)!))!])),
  });
  run.finish();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
