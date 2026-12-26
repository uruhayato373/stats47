import { custom, type CustomResult } from "./custom";
import { at, load, mean, median, round } from "./lib";
import { n, signed } from "./md";
import { REGIONS, regionOf } from "./regions";

const span = (from: number) => Array.from({ length: 10 }, (_, k) => from + k);
interface R extends CustomResult {
  firstFrom: number; firstTo: number; lastFrom: number; lastTo: number; up: number; medianDiff: number; years: number; minRise: number;
  tokyo: { d: number; normalOld: number; normalNew: number; shift: number; adjusted: number };
  rows: Array<{ label: string; from: number; to: number }>;
  gapCount: number;
}

export default custom<R>({
  key: "temperature-rise-by-prefecture", issue: "issue:J01-1", slug: "prefecture-average-temperature-rise",
  question: "どの県で気温は上がったのか",
  typeReason: "10年平均の気温の変化を県ごとに比べる",
  questionTerms: ["気温", "県"],
  metrics: [{ alias: "t", key: "average-temperature", years: [...span(1975), ...span(2015)] }],
  links: [["/themes/climate", "気候のテーマ"], ["/ranking/average-temperature", "年平均気温の県別ランキング"]],
  sourceLinks: [["/ranking/average-temperature", "年平均気温を県別に見る"], ["/ranking/annual-precipitation", "年間の降水量を県別に見る"]],
  async run() {
    const t = await load("average-temperature");
    const missing: string[] = [];
    const avg = (code: string, years: number[]) => {
      const values = years.map((y) => at(t, code, y));
      const present = values.filter((v): v is number => v !== null);
      if (present.length < years.length - 2) throw new Error(`欠損が多い ${code} ${years[0]}`);
      if (present.length < years.length) missing.push(code);
      return mean(present);
    };
    const items = [...t.keys()].map((code) => ({ code, name: t.get(code)!.name, a: avg(code, span(1975)), b: avg(code, span(2015)) })).map((i) => ({ ...i, d: i.b - i.a }));
    // 東京の観測地点は 2014 年 12 月に移り、年平年値が 16.3℃ から 15.4℃ に変わった (気象庁の発表)。順位と地方の平均には使わない
    const rest = items.filter((i) => i.code !== "13000");
    const tokyo = items.find((i) => i.code === "13000")!;
    const [normalOld, normalNew] = [16.3, 15.4];
    const diffMid = (yearsA: number[], yearsB: number[]) => median(items.map((i) => avg(i.code, yearsB) - avg(i.code, yearsA)));
    return {
      n: items.length, firstFrom: 1975, firstTo: 1984, lastFrom: 2015, lastTo: 2024, years: 10,
      up: items.filter((i) => i.d > 0).length, medianDiff: round(median(items.map((i) => i.d)), 2),
      minRise: round(Math.min(...rest.map((i) => i.d)), 2),
      tokyo: { d: round(tokyo.d, 2), normalOld, normalNew, shift: round(normalOld - normalNew, 1), adjusted: round(tokyo.d + normalOld - normalNew, 1) },
      gapCount: new Set(missing).size,
      rows: REGIONS.map(([label]) => { const xs = rest.filter((i) => regionOf(i.code) === label); return { label, from: round(mean(xs.map((x) => x.a)), 1), to: round(mean(xs.map((x) => x.b)), 1) }; }),
      diffRows: REGIONS.map(([label]) => { const xs = rest.filter((i) => regionOf(i.code) === label); return { label, d: round(mean(xs.map((x) => x.b)) - mean(xs.map((x) => x.a)), 2) }; }),
      prefs: items.map((i) => ({ name: i.name, from: round(i.a, 1), to: round(i.b, 1), d: round(i.d, 2), gap: missing.includes(i.code) })).sort((a, b) => 0),
      baseline: { medianDiff: round(median(items.map((i) => i.d)), 2), meanDiff: round(mean(items.map((i) => i.d)), 2) },
      robustness: [
        { case: "10年平均 1975-1984 と 2015-2024", value: round(diffMid(span(1975), span(2015)), 2) },
        { case: "10年平均 1985-1994 と 2015-2024", value: round(diffMid(span(1985), span(2015)), 2) },
        { case: "5年平均 1975-1979 と 2020-2024", value: round(diffMid(span(1975).slice(0, 5), span(2015).slice(5)), 2) },
      ],
      counter: [{ name: tokyo.name, d: round(tokyo.d, 2) }],
    };
  },
  finding: (r) => `県を代表する観測地点の年平均気温は、${n(r.n)}都道府県すべてで上がった。${r.firstFrom}〜${r.firstTo}年と${r.lastFrom}〜${r.lastTo}年の10年平均の差の中央値は${signed(r.medianDiff, 2)}℃で、起点を1985年にすると${signed(r.robustness[1].value, 2)}℃になる。観測地点の移転を確かめていないため、県の順位は述べない。`,
  caveats: ["値は各県の代表の観測地点の年平均気温で、県全体の平均ではない。", "都市化の影響や観測地点の移転を分けていない。"],
  claims: (r) => [[`中央値は${n(r.medianDiff, 2)}℃の上昇。`, "medianDiff"], [`気温が上がった県は${n(r.up)}。`, "up"]],
  figure: { name: "region-temperature-rise-bars", template: "grouped-bar", title: "地方ごとの気温の上がり幅", reads: "どの地方でも10年平均の気温は上がった。移転のあった東京は除いている", scope: "prefecture", supports: ["medianDiff"], alt: "地方ごとの、1975〜1984年から2015〜2024年への年平均気温の上がり幅", meta: "10年平均の上昇幅（℃）・東京都を除く", source: "気象庁の観測をもとにした社会・人口統計体系", rows: "diffRows", category: "label", series: [{ label: "1975〜1984年から2015〜2024年の上昇", field: "d" }], unit: "℃", transform: "県ごとに各期間の年平均気温を10年平均し、東京都を除いて地方内の県で平均する", displaySources: [{ label: "社会・人口統計体系" }] },
  views: (r) => ({
    question: `上がった県は${n(r.up)}、中央値は${n(r.medianDiff, 2)}℃。`,
    data: "県の年平均気温 (1975〜1984年と2015〜2024年)。",
    population: `47都道府県。期間内に欠けた年がある県は${n(r.gapCount)}で、残りの年の平均を使った。`,
    robustness: `10年平均で${n(r.robustness[0].value, 2)}℃、起点を1985年にすると${n(r.robustness[1].value, 2)}℃、5年平均では${n(r.robustness[2].value, 2)}℃。`,
    measurement: "代表地点の観測値。",
    baseline: `中央値${n(r.baseline.medianDiff, 2)}℃、平均${n(r.baseline.meanDiff, 2)}℃。`,
    counterexample: `10年平均の差が下がった県はない。観測地点が移った東京は${signed(r.tokyo.d, 2)}℃だが、移転の影響を含む。`,
    limits: "観測地点の移転は東京以外を確かめていない。都市化と気候の変化の影響は分けていない。",
    figures: "地方ごとの2期間の平均を読む。",
  }),
  title: "どの県の気温が上がったのか｜40年の10年平均で比べる", seoTitle: "気温が上昇した都道府県は？1975〜84年と直近10年の平均で比較",
  description: (r) => `1975〜1984年と2015〜2024年の年平均気温の10年平均を47都道府県で比べました。すべての県で上がり、中央値は${signed(r.medianDiff, 2)}℃です。観測地点の移転があるため、県の順位は扱いません。`,
  lead: (r) => `**比べた${n(r.n)}都道府県すべてで、代表の観測地点の気温は上がっていました。** 1975〜1984年の10年平均と2015〜2024年の10年平均を比べると、上昇の中央値は${signed(r.medianDiff, 2)}℃でした。起点を1985〜1994年にすると${signed(r.robustness[1].value, 2)}℃で、起点の年によって上昇の大きさは変わります。

1年の気温は天候で大きく揺れるため、10年の平均どうしを比べます。差は40年の間に気温の水準がどれだけ移ったかを表します。

10年の区切りで比べると、たまたま暑い年や寒い年があっても、結果は大きく動きにくくなります。ここでは県の代表の観測値を使い、同じ計算を全県に当てはめました。ただし、観測地点が移った県では、移転の影響が差に混じります。このページでは県の順位を述べません。`,
  figureHeading: "地方ごとに2つの期間を比べる",
  reading: (r) => `図は地方ごとの10年平均です。どの地方も2015〜2024年が高くなっています。移転のあった東京都は、関東の平均から除いています。

地方で見ると、気温の低い北海道や東北でも、気温の高い九州・沖縄でも、同じように水準が上がりました。寒い地域では雪の降り方や暖房の使い方に、暑い地域では冷房の使い方や熱中症の危険に影響が出やすくなります。気温の上昇の受け止め方は、もともとの気候と暮らし方で違います。

県の間の差は、観測地点のまわりの都市化や、地点の移転の影響を受けます。差の大小を、気候の変化を受ける強さの違いとして読むことはできません。`,
  method: (r) => `社会・人口統計体系の県の年平均気温を使い、1975〜1984年と2015〜2024年のそれぞれで平均して差を出しました。県の値は、県を代表する観測地点の記録をもとにしています。地方の値は、地方の県の10年平均を単純に平均しました。期間の中に値の無い年がある県が${n(r.gapCount)}あり、その県は残りの年で平均しています。

気温の上昇は、農作物の育ち方や熱中症の危険、冷房と暖房の使い方に関わります。県ごとの値は、地域の備えを考えるときの出発点になります。

どの県でも同じ向きに変わったという事実が、この比較のいちばんの結果です。上昇の幅は、次の10年の平均を出すときにも同じ方法で確かめ直せます。`,
  robust: (r) => `比べる起点を1985〜1994年にすると中央値は${signed(r.robustness[1].value, 2)}℃、5年平均の1975〜1979年と2020〜2024年では${signed(r.robustness[2].value, 2)}℃でした。期間の取り方で上昇の大きさは変わりますが、気温が上がったという向きは同じです。`,
  counter: (r) => `10年平均の差がマイナスになった県はありませんでした。東京都を除くと、差が最も小さい県でも${signed(r.minRise, 2)}℃です。

東京都の値は、そのまま他の県と比べられません。気象庁の観測地点「東京」は2014年12月に大手町から北の丸公園へ移り、年の平年値が${n(r.tokyo.normalOld, 1)}℃から${n(r.tokyo.normalNew, 1)}℃に下がりました（[気象庁の発表](https://www.jma.go.jp/jma/press/1410/03b/20141003_tokyo_rojo.pdf)）。今回の計算で東京都の差は${signed(r.tokyo.d, 2)}℃ですが、移転で下がった${n(r.tokyo.shift, 1)}℃分を単純に足すと約${n(r.tokyo.adjusted, 1)}℃になります。この値は目安で、気象庁の補正値を使った計算ではありません。

東京都のほかの県についても、観測地点が移ったかどうかは、ここでは一次資料で確かめていません。`,
  limits: ["観測地点の移転がある県は、差に移転の影響が含まれます。移転の有無を確かめたのは東京都だけです。", "代表の地点の値で、県内の山間部や沿岸部の違いは分かりません。", "都市化による気温の上昇と、地球全体の気候の変化を分けていません。", "年平均の値なので、猛暑の日や熱帯夜の増え方は分かりません。"],
  data: `社会・人口統計体系の年平均気温の値です。`,
  closing: "県ごとの気温と降水量は次のランキングで確かめられます。暑さへの備えを考えるときは、年の平均だけでなく、夏の猛暑の日の数もあわせて確かめてください。高齢者のいる家庭では、室内の温度を測って冷房を早めに使うことが、身近な備えになります。自治体の公表する熱中症の注意の情報も、夏の間は確かめてください。農業や観光の計画を考えるときも、直近の年だけでなく長い期間の平均を合わせて見ると、変化の向きをつかみやすくなります。",
});
