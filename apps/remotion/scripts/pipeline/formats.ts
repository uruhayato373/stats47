/**
 * 見る人の関わり方が違う8つの型の内部見本を作る。投稿・予約・投稿台帳には触れない。
 *   npm run review-formats --workspace stats47-remotion [-- --only=receipt,voice]
 * 語りは macOS の読み上げ (Kyoko) による仮の声。配信に使うときは、商用で使える音声に差し替える。
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { PREFECTURE_COUNT, prefCodeFromTopoProperties, prefectureShortName, to2DigitPrefCode } from '@stats47/area';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '@stats47/r2-storage/keys';
import { geoPath } from 'd3-geo';
import type { Feature } from 'geojson';
import { fittedMercator, topologyFeatures } from '../../../../packages/gis/src/map/geometry.mjs';
import { computeBuzzMapGeo } from '../../src/features/buzz-map/geo';
import type { DailyProps, DuelProps, GuessProps, PlatesProps, ReceiptProps, SeasonProps, VoiceProps } from '../../src/features/sns-review/Formats';
import { makeWebpackOverride } from '../../src/webpack-override';
import { shortCount } from '../../src/features/sns-review/short-count';
import { aerial, railLines } from './map-lab2';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const out = path.join(root, '.local/video-review');
const cache = path.join(os.tmpdir(), 'stats47-map-motion');
const json = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = (file: string) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
let inputs: Record<string, string> = {};
async function load(key: string): Promise<string> {
  const file = path.join(cache, key);
  if (!fs.existsSync(file)) {
    const res = await fetch(R2_PUBLIC_ORIGIN + '/' + key);
    need(res.ok, key + ' HTTP ' + res.status);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  inputs[key] = sha(file);
  return file;
}
type Row = { areaCode: string; areaName: string; yearCode: string; value: number };
const HOKKAIDO = '01000';
/** 47都道府県の値を大きい順に返す。year が無ければ最新年。 */
async function ranked(key: string, year?: string) {
  const rows = (json(await load(statsR2Key(key, 'prefecture'))).rows as (Row & { value: number | null })[]).filter((r) => r.value !== null && !/^0+$/.test(r.areaCode)) as Row[];
  const y = year ?? rows.reduce((m, r) => (r.yearCode > m ? r.yearCode : m), '');
  const list = rows.filter((r) => r.yearCode === y).sort((a, b) => b.value - a.value);
  need(list.length === PREFECTURE_COUNT, key + ' ' + y + ' の県の数 ' + list.length);
  return { year: y, list, of: (code: string) => ({ value: list.find((r) => r.areaCode === code)!.value, rank: 1 + list.filter((r) => r.value > list.find((x) => x.areaCode === code)!.value).length }), sum: list.reduce((s, r) => s + r.value, 0) };
}
/** 家計調査の値は県庁所在市のもの。県名と違う市だけを書く。 */
const CITY: Record<string, string> = { 北海道: '札幌市', 岩手県: '盛岡市', 宮城県: '仙台市', 茨城県: '水戸市', 栃木県: '宇都宮市', 群馬県: '前橋市', 埼玉県: 'さいたま市', 東京都: '東京23区', 神奈川県: '横浜市', 石川県: '金沢市', 山梨県: '甲府市', 愛知県: '名古屋市', 三重県: '津市', 滋賀県: '大津市', 兵庫県: '神戸市', 島根県: '松江市', 香川県: '高松市', 愛媛県: '松山市', 沖縄県: '那覇市' };
const cityOf = (pref: string) => CITY[pref] ?? prefectureShortName(pref) + '市';

/** 市の一覧が同じ色で続かないよう、地方ごとに背景を変える。 */
const REGION_BACK: [number, string][] = [[1, '#2b5c8a'], [7, '#3b4a86'], [14, '#1f6f6b'], [23, '#7a4a1e'], [30, '#1f6f6b'], [35, '#2f6b3a'], [39, '#8a5a12'], [47, '#8a3346']];
const pad = (n: number) => String(n).padStart(2, '0') + '000';
async function receipt(code: string): Promise<ReceiptProps> {
  const FOOD: [string, string][] = [['米・パン・めん', 'cereals-group'], ['魚介', 'seafood'], ['肉', 'meat-group'], ['乳製品・卵', 'dairy-eggs-group'], ['野菜・海藻', 'vegetables-seaweed-group'], ['果物', 'fruits-group'], ['油・調味料', 'oils-seasonings-group'], ['お菓子', 'confectionery'], ['総菜・弁当', 'prepared-foods-group'], ['飲み物', 'beverages-group'], ['お酒', 'alcoholic-beverages-group'], ['外食', 'dining-out']];
  const total = await ranked('food-expenditure-total');
  const items = await Promise.all(FOOD.map(async ([name, key]) => ({ name, ...(await ranked(key + '-consumption-expenditure', total.year)).of(code) })));
  const own = total.of(code);
  // 公表値は1円未満を四捨五入しているので、数円のずれは許す (画面に注記)。
  const gap = Math.abs(items.reduce((s, r) => s + r.value, 0) - own.value);
  need(gap <= 3, '食費の内訳と合計が合いません ' + gap);
  const prefCode = Number(to2DigitPrefCode(code));
  return { city: cityOf(total.list.find((r) => r.areaCode === code)!.areaName), year: total.year, items, total: own.value, totalRank: own.rank, gap, back: REGION_BACK.find(([to]) => prefCode <= to)![1] };
}
type Plate = { key: string; size: number; icon: PlatesProps['icon']; back: string; ink: string; accent: string; title: [string, string]; note: string; amount: (v: number) => string };
const kg = (v: number) => (v / 1000).toFixed(1) + 'kg';
const grams = (v: number) => v.toLocaleString('ja-JP') + 'g';
const yenOf = (v: number) => v.toLocaleString('ja-JP') + '円';
const litre = (v: number) => (v < 100 ? v.toFixed(1) : Math.round(v)) + 'L';
const BROWN = { back: '#fbf1dc', ink: '#5a2a12', accent: '#c8471f' };
const BLUE = { back: '#e4f0fa', ink: '#16365c', accent: '#1f62b0' };
const PINK = { back: '#fdeaea', ink: '#5c1c2c', accent: '#c93a55' };
const GREEN = { back: '#ecf4e0', ink: '#24401c', accent: '#3f7d1f' };
const GOLD = { back: '#fff3cf', ink: '#54380a', accent: '#b56a00' };
const PLATES: Record<string, Plate> = {
  gyoza: { key: 'gyoza-frozen-consumption-expenditure', size: 100, icon: 'gyoza', ...BROWN, title: ['1年に買うぎょうざを', 'お皿に並べてみた'], note: '1個＝100円分　冷凍食品と外食は入らない', amount: yenOf },
  kerosene: { key: 'kerosene-consumption-quantity', size: 18, icon: 'tank', ...BLUE, title: ['1年に買う灯油を', 'ポリタンクで並べてみた'], note: '1缶＝18L', amount: litre },
  shumai: { key: 'shumai-consumption-expenditure', size: 100, icon: 'shumai', ...GREEN, title: ['1年に買うしゅうまいを', 'お皿に並べてみた'], note: '1個＝100円分　外食は入らない', amount: yenOf },
  castella: { key: 'castella-consumption-expenditure', size: 100, icon: 'castella', ...GOLD, title: ['1年に買うカステラを', '切って並べてみた'], note: '1切れ＝100円分', amount: yenOf },
  udon: { key: 'fresh-udon-soba-consumption-quantity', size: 200, icon: 'udon', ...BLUE, title: ['1年に買ううどん・そばを', '玉で並べてみた'], note: '1玉＝200gとして　乾めんと外食は入らない', amount: kg },
  peach: { key: 'peach-consumption-quantity', size: 250, icon: 'peach', ...PINK, title: ['1年に買う桃を', '並べてみた'], note: '1個＝250gとして', amount: kg },
  clam: { key: 'freshwater-clam-consumption-quantity', size: 100, icon: 'clam', ...BLUE, title: ['1年に買うしじみを', '並べてみた'], note: '貝の絵1つ＝100g', amount: grams },
  bonito: { key: 'bonito-consumption-quantity', size: 100, icon: 'bonito', ...PINK, title: ['1年に買うかつおを', '切り身で並べてみた'], note: '1切れ＝100gとして　外食は入らない', amount: grams },
  pear: { key: 'pear-consumption-quantity', size: 300, icon: 'pear', ...GREEN, title: ['1年に買う梨を', '並べてみた'], note: '1個＝300gとして', amount: kg },
  apple: { key: 'apple-consumption-quantity', size: 300, icon: 'apple', ...GOLD, title: ['1年に買うりんごを', '並べてみた'], note: '1個＝300gとして', amount: kg },
  mandarin: { key: 'mandarin-consumption-quantity', size: 1000, icon: 'mandarin', ...GREEN, title: ['1年に買うみかんを', '袋で並べてみた'], note: '1袋＝1kg', amount: kg },
  milk: { key: 'milk-consumption-quantity', size: 1, icon: 'milk', ...BLUE, title: ['1年に買う牛乳を', 'パックで並べてみた'], note: '1本＝1L', amount: litre },
  bread: { key: 'white-bread-consumption-quantity', size: 340, icon: 'bread', ...BROWN, title: ['1年に買う食パンを', '1斤ずつ並べてみた'], note: '1斤＝340gとして', amount: kg },
  tofu: { key: 'tofu-consumption-quantity', size: 1, icon: 'tofu', ...GREEN, title: ['1年に買う豆腐を', '1丁ずつ並べてみた'], note: '絵1つ＝1丁', amount: (v) => Math.round(v) + '丁' },
  rice: { key: 'rice-consumption-quantity', size: 5, icon: 'rice', ...GOLD, title: ['1年に買うお米を', '袋で並べてみた'], note: '1袋＝5kg　外食と弁当は入らない', amount: (v) => v.toFixed(1) + 'kg' },
  shochu: { key: 'shochu-consumption-quantity', size: 1800, icon: 'bottle', ...PINK, title: ['1年に買う焼酎を', '一升瓶で並べてみた'], note: '1本＝1.8L　外で飲んだ分は入らない', amount: (v) => (v / 1000).toFixed(1) + 'L' },
  gasoline: { key: 'gasoline-consumption-quantity', size: 40, icon: 'pump', ...BROWN, title: ['1年に入れるガソリンを', '給油の回数にしてみた'], note: '1回＝40Lとして', amount: litre },
};
async function plates(name: string): Promise<PlatesProps> {
  const { key, size, amount, icon, back, ink, accent, title, note } = PLATES[name];
  const { year, list } = await ranked(key);
  const bottom = list.filter((r) => r.value === list[PREFECTURE_COUNT - 1].value);
  need(new Set(list.slice(0, 4).map((r) => r.value)).size === 4 && bottom.length <= 2, name + ' に同じ値が並んでいます');
  // 1つ以上は四捨五入した数を並べ、1つに満たないときだけ割合を残す。
  const count = (v: number) => (v / size < 1 ? v / size : Math.round(v / size));
  return { year, icon, back, ink, accent, title, note, rows: [...list.slice(0, 3).map((r) => [r]), bottom].map((same, i) => ({ city: same.map((r) => cityOf(r.areaName)).join('・'), amount: amount(same[0].value), count: count(same[0].value), rank: i < 3 ? i + 1 : PREFECTURE_COUNT + 1 - bottom.length })) };
}
async function duel(answer: boolean): Promise<DuelProps> {
  const rows = json(await load(statsR2Key('annual-sunshine-duration', 'prefecture'))).rows as Row[];
  const [from, to] = ['2015', '2024'];
  const mean = (code: string) => {
    const v = rows.filter((r) => r.areaCode === code && r.yearCode >= from && r.yearCode <= to);
    need(v.length === 10, '日照時間の年数 ' + v.length);
    return v.reduce((s, r) => s + r.value, 0) / v.length;
  };
  return { answer, from, to, a: { pref: '沖縄', spot: '那覇市', hours: mean('47000') }, b: { pref: '埼玉', spot: '熊谷市', hours: mean('11000') } };
}
const prefShapes = () => topologyFeatures(json(path.join(root, 'apps/remotion/public/prefecture.topojson'))).features as Feature[];
async function daily(): Promise<DailyProps> {
  const [area, towns, milk, temp] = await Promise.all(['total-area-excluding-northern-territories-and-takeshima', 'municipality-count', 'raw-milk-production', 'average-temperature'].map((k) => ranked(k)));
  const share = (r: typeof area) => String(Math.round((r.of(HOKKAIDO).value / r.sum) * 100));
  need(area.of(HOKKAIDO).rank === 1 && towns.of(HOKKAIDO).rank === 1 && milk.of(HOKKAIDO).rank === 1 && temp.of(HOKKAIDO).rank === PREFECTURE_COUNT, '北海道の順位が変わりました');
  need(area.year === temp.year && area.year === towns.year, '年がそろっていません');
  const shape = prefShapes().find((f) => prefCodeFromTopoProperties(f.properties) === to2DigitPrefCode(HOKKAIDO))!;
  const projection = fittedMercator([[150, 240], [930, 820]], { type: 'FeatureCollection', features: [shape] } as never);
  return {
    no: 1, name: '北海道', shape: geoPath(projection)(shape)!,
    facts: [
      { big: share(area), unit: '%', label: '全国の面積に占める割合' },
      { big: String(towns.of(HOKKAIDO).value), unit: '市町村', label: '市町村の数　全国1位' },
      { big: share(milk), unit: '%', label: '全国の生乳に占める割合' },
      { big: temp.of(HOKKAIDO).value.toFixed(1), unit: '℃', label: '札幌の年平均気温　47位' },
    ],
    sources: [`面積・気温・市町村数 ${area.year}年　生乳 ${milk.year}年（面積は北方領土を除く）`, 'e-Stat「社会・人口統計体系」、農林水産省「牛乳乳製品統計」など'],
  };
}
type Guess = { key: string; stop: number; from?: number; unit: string; title: [string, string]; sub?: string; max: number; step: number; before?: { max: number; step: number }; note: string; source?: string };
const SSDS = 'e-Stat「社会・人口統計体系」47都道府県の合計';
const GUESSES: Record<string, Guess> = {
  crime: { key: 'criminal-recognition-count', stop: 2002, unit: '件', title: ['日本の犯罪の数は', 'ここまで増えた'], sub: 'ただし2021年からは増えている', max: 4e6, step: 1e6, note: '警察が認知した刑法犯の件数（交通事故の罪は除く）' },
  traffic: { key: 'traffic-accident-count', stop: 2004, unit: '件', title: ['交通事故の数は', 'ここまで増えた'], max: 1.3e6, step: 3e5, note: '1年間の件数（物が壊れただけの事故は除く）' },
  divorce: { key: 'divorces', stop: 2002, unit: '組', title: ['離婚の数は', 'ここまで増えた'], max: 4e5, step: 1e5, note: '1年間に離婚した夫婦の数', source: '厚生労働省「人口動態統計」47都道府県の合計' },
  college: { key: 'junior-college-students', stop: 1993, unit: '人', title: ['短大に通う人は', 'ここまで増えた'], max: 7e5, step: 2e5, note: '短期大学の学生の数' },
  nursery: { key: 'nursery-waiting-children-count', stop: 2003, unit: '人', title: ['保育所の空きを待つ子は', 'ここまで増えた'], max: 35000, step: 10000, note: '保育所等を利用できずに待っている児童の数' },
  strike: { key: 'labor-dispute-participants-count', stop: 1981, unit: '人', title: ['ストなどに参加した人は', '1981年に291万人'], max: 5e6, step: 1e6, note: '労働争議のうち、争議行為に参加した人の数' },
  phone: { key: 'public-phone-count', from: 1976, stop: 1984, unit: '台', title: ['公衆電話の数は', 'ここまで増えた'], max: 1.25e6, step: 3e5, note: '設置されている公衆電話の数（1986〜89年は値がない）' },
  bath: { key: 'public-bath-count', stop: 1990, unit: '軒', title: ['町の銭湯の数は', 'ここまで減った'], max: 22000, step: 5000, note: '一般公衆浴場の数（スーパー銭湯などは別の区分）' },
  passport: { key: 'general-passport-issuance-count', stop: 1996, unit: '件', title: ['パスポートの発行は', 'ここまで増えた'], sub: '2021年には51.4万件まで減った', max: 8.5e6, step: 2e6, note: '1年間に発行された一般旅券の数' },
  laundry: { key: 'laundry-business-count', stop: 1997, unit: '施設', title: ['クリーニングの店は', 'ここまで増えた'], max: 220000, step: 50000, note: 'クリーニング業の施設の数' },
  jobs: { key: 'high-school-new-graduates-job-openings', stop: 1991, unit: '人', title: ['高校生への求人は', '1991年に167万人分'], sub: '2010年には19.7万人まで減った', max: 2.3e6, step: 5e5, note: '高校を卒業する人への求人数（2011年は一部地域を除く）' },
  centenarian: { key: 'population-age-100plus', stop: 2000, unit: '人', title: ['100歳以上の人は', 'ここまで増えた'], max: 100000, step: 20000, before: { max: 20000, step: 5000 }, note: '5年ごとの国勢調査による人口' },
  worker85: { key: 'employed-persons-age-85plus', stop: 2000, unit: '人', title: ['85歳を過ぎて働く人は', 'ここまで増えた'], max: 320000, step: 100000, before: { max: 140000, step: 40000 }, note: '85歳以上の就業者の数　5年ごとの国勢調査' },
  school15: { key: 'junior-high-school-graduates-employed', stop: 1985, unit: '人', title: ['中学を出てすぐ働く人は', '1985年に68,722人'], max: 100000, step: 20000, note: '中学校を卒業した人のうち、就職した人の数' },
  postal: { key: 'postal-savings-balance', stop: 1999, unit: '億円', title: ['郵便局の貯金は', 'ここまで増えた'], max: 3.5e6, step: 1e6, note: '郵便貯金の残高' },
};
async function guess(name: string): Promise<GuessProps> {
  const g = GUESSES[name];
  const rows = json(await load(statsR2Key(g.key, 'prefecture'))).rows as (Row & { value: number | null })[];
  const years = new Map<number, number[]>();
  for (const r of rows) if (r.value !== null && !/^0+$/.test(r.areaCode)) years.set(Number(r.yearCode), [...(years.get(Number(r.yearCode)) ?? []), r.value]);
  const points = [...years].filter(([y]) => y >= (g.from ?? 0)).sort((a, b) => a[0] - b[0]).map(([year, v]) => {
    need(v.length === PREFECTURE_COUNT, name + ' ' + year + '年の県の数 ' + v.length);
    return { year, value: v.reduce((s, n) => s + n, 0) };
  });
  const stop = points.find((p) => p.year === g.stop)!;
  const last = points.at(-1)!;
  const peak = points.reduce((m, p) => (p.value > m.value ? p : m));
  const since = peak === stop ? 'ピーク' : stop.year + '年';
  const ratio = last.value / stop.value;
  const times = 1 / ratio;
  const change = ratio > 1 ? `約${ratio.toFixed(1)}倍に` : ratio < 0.28 ? `約${(times >= 100 ? Math.round(times / 100) * 100 : Math.round(times)).toLocaleString('ja-JP')}分の1に` : `約${Math.round(ratio * 10)}割に`;
  const after = { max: g.max, step: g.step };
  return { points, stop: g.stop, unit: g.unit, title: g.title, result: [since + 'の' + change, g.sub ?? `${last.year}年は${shortCount(last.value, g.unit)}`], notes: [g.note, g.source ?? SSDS], scale: { before: g.before ?? after, after } };
}
async function season(): Promise<SeasonProps> {
  const { year, list } = await ranked('sardine-consumption-expenditure');
  const geo = computeBuzzMapGeo(json(path.join(root, 'apps/remotion/public/prefecture.topojson')), null, { level: 'pref', ratio: '45', type: 'A', insetBox: { x: 56, y: 300, width: 400, height: 260 } });
  const value = new Map(list.map((r) => [to2DigitPrefCode(r.areaCode), r.value]));
  return { year, prefs: [...geo.mainland, ...(geo.inset ?? [])].map(({ code, d }) => ({ d, value: value.get(to2DigitPrefCode(code))! })), top: list.slice(0, 4).map((r) => ({ city: cityOf(r.areaName), value: r.value })) };
}

const wavs: string[] = [];
async function voice(): Promise<VoiceProps> {
  const SCRIPT: [string, string[]][] = [
    ['島根と、広島の県境に、もう列車の来ない線路があります。', ['島根と広島の県境に、もう', '列車の来ない線路があります']],
    ['名前は、さんこうせん。長さは、およそ、ひゃくはちキロ。', ['名前は、三江線', '長さは、およそ108キロ']],
    ['少しずつ延びて、一本につながったのは、1975年でした。', ['少しずつ延びて、1本に', 'つながったのは1975年でした']],
    ['けれど、2018年に、廃止されます。', ['けれど、2018年に', '廃止されます']],
    ['一本の線路だったのは、およそ、43年でした。', ['1本の線路だったのは', 'およそ43年でした']],
    ['あなたの町にも、消えた線路は、ありますか。', ['あなたの町にも', '消えた線路はありますか？']],
  ];
  const photo = await aerial(load, cache, 'sanko');
  const topos = (await Promise.all(['32', '34'].map((c) => load('app/geo/history/railway/pref/' + c + '.topojson')))).map(json);
  const closed = topos.flatMap((t) => railLines(t, 'events')).filter((l) => l.k === 'close' && l.y === photo.year && l.n === photo.name);
  const world = ([lon, lat]: [number, number]): [number, number] => [(lon + 180) / 360, 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)];
  const first = world(closed[0].points[0]);
  const centre = [first[0] - photo.lines[0][0][0], first[1] - photo.lines[0][0][1]];
  const all = topos.flatMap((t) => railLines(t, 'lines')).filter((l) => /^三江[北南]?線$/.test(l.n ?? ''));
  // 名前が変わった区間は同じ線路が2回入る。古い区間を先に見せ、1975年に残りをつなぐ。
  const parts = all.map((l) => ({ opened: l.s, line: l.points.map((p) => { const [x, y] = world(p); return [x - centre[0], y - centre[1]] as [number, number]; }) }));
  const steps = [...new Set(parts.map((p) => p.opened))].sort((a, b) => a - b);
  need(steps.join() === '1950,1955,1963,1975', '三江線の開業の年 ' + steps);
  const dir = path.join(cache, 'voice');
  fs.mkdirSync(dir, { recursive: true });
  wavs.length = 0;
  let at = 0.6;
  const lines = SCRIPT.map(([say, text], i) => {
    const file = path.join(dir, i + '.wav');
    execFileSync('say', ['-v', 'Kyoko', '-r', '175', '--data-format=LEI16@44100', '-o', file, say]);
    const length = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));
    need(length > 1, '音声が空です ' + i);
    wavs.push(file);
    const line = { text, from: i ? at : 0, to: at + length };
    wavs[i] = file + '@' + Math.round(at * 1000);
    at += length + 0.7;
    return line;
  });
  return { levels: photo.levels.map(({ z, image }) => ({ z, image })), parts, lines, seconds: Math.ceil(at + 1) };
}
function mux(file: string) {
  const silent = file.replace(/\.mp4$/, '.silent.mp4');
  fs.renameSync(file, silent);
  const files = wavs.map((w) => w.split('@'));
  const filter = files.map(([, ms], i) => `[${i + 1}:a]adelay=${ms}:all=1[a${i}]`).join(';') + ';' + files.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${files.length}:normalize=0,loudnorm=I=-16:TP=-1.5,apad[a]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', silent, ...files.flatMap(([f]) => ['-i', f]), '-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-shortest', file]);
  fs.rmSync(silent);
}

async function carousel() {
  const { year, list } = await ranked('sushi-dining-consumption-expenditure');
  const ramen = await ranked('ramen-dining-consumption-expenditure', year);
  need(list[0].areaName === '山形県' && ramen.list[0].areaName === '山形県', 'クイズの前提が変わりました');
  return {
    meta: { title: 'すしの外食費', subtitle: '県庁所在市の2人以上の世帯の年間支出', unit: '円', yearName: year + '年' },
    allEntries: list.map((r, i) => ({ rank: i && r.value === list[i - 1].value ? 0 : i + 1, areaCode: r.areaCode, areaName: cityOf(r.areaName), value: r.value })),
    quiz: {
      question: 'すし屋で一番\nお金を使う市は？', scopeNote: `県庁所在市・2人以上の世帯の年間支出（${year}年）`, choiceCodes: ['17', '16', '06'],
      hint: { headline: '正解の市は', accent: 'ラーメンの外食費も1位', body: '海の近くとは\n限りません', maskedCodes: ['17', '16', '06'] },
      sourceLabel: `総務省「家計調査」${year}年`, footnote: '県庁所在市の値で、県全体の値ではありません。順位は年によって入れ替わります', saveReason: '次の旅行の話のタネに',
    },
  };
}

async function main() {
  fs.mkdirSync(path.join(out, 'evidence'), { recursive: true });
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
  const makers: Record<string, [string, () => Promise<object>]> = {
    ...Object.fromEntries(Object.keys(PLATES).map((n) => ['plates-' + n, ['plates', () => plates(n)]])),
    ...Object.fromEntries(Object.keys(GUESSES).map((n) => ['guess-' + n, ['guess', () => guess(n)]])),
    ...Object.fromEntries(Array.from({ length: PREFECTURE_COUNT }, (_, i) => pad(i + 1)).map((c) => ['receipt-' + c, ['receipt', () => receipt(c)]])),
    voice: ['voice', voice], 'duel-1': ['duel', () => duel(false)], 'duel-2': ['duel', () => duel(true)],
    daily: ['daily', daily], season: ['season', season],
  };
  const wanted = (n: string) => !only || only.some((o) => o === n || o === n.split('-')[0]);
  const names = Object.keys(makers).filter(wanted);
  const browser = await openBrowser('chrome', { browserExecutable: process.env.CHROME_PATH ?? null, chromiumOptions: { gl: 'angle' } });
  const failed: string[] = [];
  const record = (name: string, files: string[], facts: object) => fs.writeFileSync(path.join(out, 'evidence', 'format-' + name + '.json'), JSON.stringify({ generatedAt: new Date().toISOString(), files: Object.fromEntries(files.map((f) => [path.basename(f), sha(f)])), facts: Object.fromEntries(Object.entries(facts).filter(([, v]) => JSON.stringify(v).length < 2500)), inputs }, null, 2) + '\n');
  const open = (entry: string) => bundle({ entryPoint: path.join(root, 'apps/remotion/src', entry), webpackOverride: makeWebpackOverride(path.join(root, 'apps/remotion/src')), publicDir: path.join(root, 'apps/remotion/public') });
  try {
    if (names.length) {
      const serveUrl = await open('features/sns-review/Formats.tsx');
      for (const name of names) {
        try {
          inputs = {};
          const [kind, make] = makers[name];
          const data = await make();
          const options = { serveUrl, inputProps: { kind, data }, puppeteerInstance: browser, chromiumOptions: { gl: 'angle' as const } };
          const composition = await selectComposition({ ...options, id: 'Formats' });
          const file = path.join(out, 'format-' + name + (composition.durationInFrames === 1 ? '.png' : '.mp4'));
          if (composition.durationInFrames === 1) await renderStill({ ...options, composition, output: file });
          else await renderMedia({ ...options, composition, codec: 'h264', outputLocation: file, muted: true, concurrency: 4 });
          if (kind === 'voice') mux(file);
          record(name, [file], data);
          console.log('OK', name);
        } catch (e) {
          failed.push(name);
          console.error('NG', name, String(e).slice(0, 500));
        }
      }
      fs.rmSync(serveUrl, { recursive: true, force: true });
    }
    if (wanted('swipe')) {
      inputs = {};
      const data = await carousel();
      const serveUrl = await open('index.ts');
      const files: string[] = [];
      for (const [i, slide] of ['question', 'hint', 'answer', 'table', 'outro'].entries()) {
        const options = { serveUrl, inputProps: { ...data, slide }, puppeteerInstance: browser, chromiumOptions: { gl: 'angle' as const } };
        const composition = await selectComposition({ ...options, id: 'RankingQuizInstagram-Carousel' });
        files.push(path.join(out, `format-swipe-${i + 1}.png`));
        await renderStill({ ...options, composition, output: files[i] });
      }
      fs.rmSync(serveUrl, { recursive: true, force: true });
      record('swipe', files, { quiz: data.quiz, top: data.allEntries.slice(0, 5) });
      console.log('OK swipe');
    }
    need(!failed.length, '作れなかったもの ' + failed.join());
  } finally {
    await browser.close({ silent: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
