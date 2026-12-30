// 人や物が動く見本のデータ (引っ越し・行き先1位・年代別・通勤・航空貨物・高校卒業後の進路)。登録は map-motion.ts。
import fs from 'node:fs';
import { PREFECTURE_COUNT, prefectureShortName, to2DigitPrefCode } from '@stats47/area';
import type { AgesProps, CargoProps, HubsProps, MorningProps, PathsProps, SwarmProps } from '../../src/features/sns-review/Moves';
import { base, spotOf } from './map-lab';

type Load = (key: string) => Promise<string>;
const json = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
const codes = Array.from({ length: PREFECTURE_COUNT }, (_, i) => to2DigitPrefCode(i + 1));
const at = (code: string) => codes.indexOf(to2DigitPrefCode(code));
const TOKYO = to2DigitPrefCode(13);
const sum = (list: number[]) => list.reduce((s, v) => s + v, 0);

type Demographics = { period: string; ages: { code: string; label: string }[]; areas: { areaCode: string; areaName: string }[]; flows: { originAreaCode: string; destinationAreaCode: string; counts: number[][] }[] };
/** 2025年の県をまたぐ移動。男女計にし、県ごとの公開ファイルの合計と照合する。 */
async function migration(load: Load, focus = TOKYO) {
  const data = json(await load('app/themes/population-dynamics/migration-demographics.json')) as Demographics;
  need(data.flows.length === PREFECTURE_COUNT * (PREFECTURE_COUNT - 1) && data.areas.length === PREFECTURE_COUNT, '県の組の数');
  const flows = data.flows.map((f) => ({ from: at(f.originAreaCode), to: at(f.destinationAreaCode), ages: f.counts[0].map((v, i) => v + f.counts[1][i]) }));
  const known = json(await load('app/migration-flow/' + focus + '.json'));
  const all = (side: 'from' | 'to') => sum(flows.filter((f) => f[side] === at(focus)).map((f) => f.ages[0]));
  need(String(known.year) === data.period && all('to') === known.totals.inflow && all('from') === known.totals.outflow, focus + ' の転入・転出が公開値と違います');
  const names = data.areas.map((a) => prefectureShortName(a.areaName));
  const { land, place } = base('916');
  return { data, flows, land, spots: codes.map((c, i) => ({ ...spotOf(place, c), name: names[i] })) };
}

export async function swarm(load: Load): Promise<SwarmProps> {
  const { data, flows, land, spots } = await migration(load);
  const net = codes.map((_, i) => sum(flows.map((f) => (f.to === i ? f.ages[0] : f.from === i ? -f.ages[0] : 0))));
  const gain = net.map((v, i) => ({ v, i })).filter((r) => r.v > 0).sort((a, b) => b.v - a.v);
  return { land, spots, flows: flows.map((f) => [f.from, f.to, f.ages[0]]), total: sum(flows.map((f) => f.ages[0])), perDot: 100, year: Number(data.period), gain: gain.map((r) => codes[r.i]), gainNames: gain.map((r) => spots[r.i].name) };
}

export async function hubs(load: Load): Promise<HubsProps> {
  const { data, flows, land, spots } = await migration(load);
  const links = codes.map((_, i) => flows.filter((f) => f.from === i).reduce((m, f) => (f.ages[0] > m.ages[0] ? f : m))).map((f) => ({ from: f.from, to: f.to, n: f.ages[0] }));
  const ranks = spots.map((s, i) => ({ name: s.name, n: links.filter((l) => l.to === i).length })).sort((a, b) => b.n - a.n);
  need(ranks.slice(0, 3).map((r) => r.name).join() === '東京,大阪,福岡' && ranks[2].n > ranks[3].n * 2, '行き先1位の上位3つ');
  return { land, spots, links, ranks: ranks.slice(0, 3), year: Number(data.period) };
}

/** 年代の並びを「50代以上」「40〜60代」のような短い言い方にまとめる。 */
function ageWords(labels: string[], picked: number[]) {
  const runs: number[][] = [];
  picked.forEach((i) => (runs.at(-1)?.at(-1) === i - 1 ? runs.at(-1)!.push(i) : runs.push([i])));
  return runs.map((r) => {
    const [a, b] = [labels[r[0]], labels[r.at(-1)!]];
    if (r.length === 1) return a;
    if (r.at(-1) === labels.length - 1) return a + '以上';
    if (r[0] === 0) return b + '以下';
    return r.length === 2 && runs.length === 1 ? a + 'と' + b : a.replace('代', '') + '〜' + b;
  });
}
export async function ages(load: Load, code = TOKYO): Promise<AgesProps> {
  const { data, flows, land, spots } = await migration(load, code);
  const home = at(code);
  const groups: [string, number, number][] = [['10歳未満', 0, 9], ['10代', 10, 19], ['20代', 20, 29], ['30代', 30, 39], ['40代', 40, 49], ['50代', 50, 59], ['60代', 60, 69], ['70代以上', 70, 200]];
  const first = data.ages.map((a) => Number(a.label.match(/^(\d+)(～|歳以上)/)?.[1] ?? -1));
  const list = groups.map(([label, lo, hi]) => {
    const use = first.map((v, i) => (v >= lo && v <= hi ? i : -1)).filter((i) => i >= 0);
    const partners = codes.map((_, p) => sum(flows.map((f) => (f.from === p && f.to === home ? 1 : f.from === home && f.to === p ? -1 : 0) * sum(use.map((i) => f.ages[i])))));
    return { label, net: sum(partners), partners };
  });
  const total = sum(flows.map((f) => (f.to === home ? f.ages[0] : f.from === home ? -f.ages[0] : 0)));
  need(Math.abs(sum(list.map((a) => a.net)) - total) <= 2, '年代の合計が総数と違います');
  need(list.every((a) => a.net !== 0), '差し引き0の年代があります');
  const labels = list.map((a) => a.label);
  const pick = (up: boolean) => ageWords(labels, list.flatMap((a, i) => (a.net > 0 === up ? [i] : [])));
  const [plus, minus] = [pick(true), pick(false)];
  // 年代のまとまりが少ないほうを言う。同じなら増えるほう。
  const up = plus.length <= minus.length;
  const words = up ? plus : minus;
  need(words.length <= 2 && minus.length, code + ' 見出しの形に合いません');
  const verb = up ? '増えるのは' : '減るのは';
  const headline: [string, string] = !words.length ? ['どの年代も', '出る人のほうが多い']
    : words.length === 1 ? [verb + words[0] + 'だけ', up ? 'ほかは出る人が多い' : 'ほかは来る人が多い'] : [verb + words[0] + 'と', words[1] + 'だけ'];
  const most = Math.max(...list.map((a) => sum(a.partners.map(Math.abs))));
  return { land, spots, home, code, headline, up: up && words.length > 0, perDot: [1, 2, 5, 10, 20].find((v) => most / v <= 1600) ?? 50, year: data.period, ages: list };
}

export async function morning(load: Load): Promise<MorningProps> {
  const data = json(await load('app/commute-flow/' + TOKYO + '.json')) as { year: number; partners: { code: string; inflow: number; outflow: number }[]; totals: { inflow: number; outflow: number } };
  need(sum(data.partners.map((p) => p.inflow)) === data.totals.inflow && sum(data.partners.map((p) => p.outflow)) === data.totals.outflow, '通勤の合計');
  const { land, place } = base('916');
  const scale = 5.6;
  const perDot = 500;
  const origin = place(139.72, 35.72)!;
  const screen = (lon: number, lat: number) => {
    const p = place(lon, lat);
    return p && [540 + (p[0] - origin[0]) * scale, 1000 + (p[1] - origin[1]) * scale];
  };
  // 県内の出発点は、人口の多い1km区画ほど選ばれやすくする。
  const homes = async (code: string, n: number) => {
    const cells = (json(await load('app/geo/population-flood-risk/pref/' + code + '.json')).meshes as [string, number, number, number, number, number][])
      .map(([, w, s, e, north, now]) => ({ p: screen((w + e) / 2e6, (s + north) / 2e6), now })).filter((c) => c.p);
    const all = sum(cells.map((c) => c.now));
    const picks: number[][] = [];
    let k = 0;
    let run = 0;
    for (const c of cells) {
      run += c.now;
      while (k < n && ((k + 0.5) / n) * all <= run) { picks.push(c.p!); k++; }
    }
    return picks;
  };
  const office = (i: number) => {
    const r = 62 * Math.sqrt((i * 0.7549) % 1);
    const a = i * 2.39996;
    const c = screen(139.75, 35.68)!;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  };
  const into: number[][] = [];
  const out: number[][] = [];
  for (const p of data.partners) {
    const n = Math.round(p.inflow / perDot);
    const m = Math.round(p.outflow / perDot);
    if (n) (await homes(p.code, n)).forEach((h) => into.push([...h, ...office(into.length)]));
    if (m) {
      const [from, to] = [await homes(TOKYO, m), await homes(p.code, m)];
      from.forEach((h, i) => out.push([...h, ...to[(i * 7) % to.length]]));
    }
  }
  // 県ごとに固まって動かないよう、並びを混ぜる。
  const mix = (list: number[][]) => list.map((v, i) => ({ v, k: (i * 0.7548776662) % 1 })).sort((a, b) => a.k - b.k).map((r) => r.v.map((x) => Math.round(x * 10) / 10));
  return { land, focus: TOKYO, scale, origin, into: mix(into), out: mix(out), inflow: data.totals.inflow, outflow: data.totals.outflow, perDot, year: data.year };
}

export async function cargo(load: Load): Promise<CargoProps> {
  const data = json(await load('app/themes/freight-logistics/freight-od.json')) as { period: string; prefectures: { areaCode: string; areaName: string }[]; modes: { mode: string; unit: string; periodType: string; od: { originAreaCode: string; destinationAreaCode: string; value: number }[] }[] };
  const air = data.modes.find((m) => m.mode === 'air')!;
  need(air.unit === 'kg' && air.periodType === 'fiscal', '航空貨物の単位');
  const { land, place } = base('916');
  const flows = air.od.filter((r) => r.originAreaCode !== r.destinationAreaCode && r.value > 0).sort((a, b) => b.value - a.value)
    .map((r) => [at(r.originAreaCode), at(r.destinationAreaCode), r.value / 1000] as [number, number, number]);
  return { land, spots: codes.map((c, i) => ({ ...spotOf(place, c), name: prefectureShortName(data.prefectures[i].areaName) })), flows, perDot: 200, year: data.period };
}

export async function paths(load: Load, code?: string): Promise<PathsProps> {
  type Row = { areaCode: string; areaName: string; total: number; categories: { key: string; count: number }[] };
  const data = json(await load('app/themes/education-culture/graduation-paths.json')) as { period: string; rows: Row[]; national: Row };
  const count = (r: Row, key: string) => r.categories.find((c) => c.key === key)!.count;
  const hundred = (r: Row) => {
    const main = ['university', 'specialized', 'employment'].map((k) => count(r, k));
    const shares = [...main, r.total - sum(main)].map((v) => (v / r.total) * 100);
    const whole = shares.map(Math.floor);
    shares.map((v, i) => ({ i, rest: v - whole[i] })).sort((a, b) => b.rest - a.rest).slice(0, 100 - sum(whole)).forEach(({ i }) => whole[i]++);
    return whole;
  };
  const most = (key: string) => data.rows.reduce((m, r) => (count(r, key) / r.total > count(m, key) / m.total ? r : m));
  const labels = ['大学など', '専門学校', '就職', 'その他'];
  const year = Number(data.period.slice(0, 4));
  if (code) {
    const row = data.rows[at(code)];
    need(data.rows.length === PREFECTURE_COUNT && to2DigitPrefCode(row.areaCode) === code, code + ' の行');
    const share = (r: Row, key: string) => count(r, key) / r.total;
    const keys = ['university', 'specialized', 'employment'];
    // 全国との差が一番大きい進路を見出しにする。
    const group = keys.map((k, i) => ({ i, gap: Math.abs(share(row, k) - share(data.national, k)) })).sort((a, b) => b.gap - a.gap)[0].i;
    const [mine, all] = [hundred(row), hundred(data.national)];
    need(mine[group] !== all[group], code + ' 全国と同じ人数です');
    const rank = 1 + data.rows.filter((r) => share(r, keys[group]) > share(row, keys[group])).length;
    const name = prefectureShortName(row.areaName);
    return { labels, year, stages: [{ name, counts: mine }, { name: '全国', counts: all }, { name, counts: mine }], versus: { group, rank } };
  }
  return {
    labels, year,
    stages: [data.national, most('university'), most('employment')].map((r) => ({ name: prefectureShortName(r.areaName), counts: hundred(r) })),
  };
}
