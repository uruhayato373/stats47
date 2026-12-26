import { custom, type CustomResult } from "./custom";
import { at, load, mean, median, round } from "./lib";
import { n, signed } from "./md";
import { REGIONS, regionOf } from "./regions";

const span = (from: number) => Array.from({ length: 10 }, (_, k) => from + k);
interface R extends CustomResult {
  firstFrom: number; firstTo: number; lastFrom: number; lastTo: number; up: number; medianDiff: number; max: { name: string; d: number }; min: { name: string; d: number }; years: number;
  rows: Array<{ label: string; from: number; to: number }>;
  gapCount: number;
  top: Array<{ name: string; d: number }>; bottom: Array<{ name: string; d: number }>;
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
    const by = [...items].sort((x, y) => y.d - x.d);
    const diffMid = (yearsA: number[], yearsB: number[]) => median(items.map((i) => avg(i.code, yearsB) - avg(i.code, yearsA)));
    const show = (xs: typeof items) => xs.map((x) => ({ name: x.name, d: round(x.d, 2) }));
    return {
      n: items.length, firstFrom: 1975, firstTo: 1984, lastFrom: 2015, lastTo: 2024, years: 10,
      up: items.filter((i) => i.d > 0).length, medianDiff: round(median(items.map((i) => i.d)), 2),
      max: show(by.slice(0, 1))[0], min: show(by.slice(-1))[0],
      gapCount: new Set(missing).size,
      top: show(by.slice(0, 5)), bottom: show(by.slice(-5).reverse()),
      rows: REGIONS.map(([label]) => { const xs = items.filter((i) => regionOf(i.code) === label); return { label, from: round(mean(xs.map((x) => x.a)), 1), to: round(mean(xs.map((x) => x.b)), 1) }; }),
      baseline: { medianDiff: round(median(items.map((i) => i.d)), 2), meanDiff: round(mean(items.map((i) => i.d)), 2) },
      robustness: [
        { case: "10年平均 1975-1984 と 2015-2024", value: round(diffMid(span(1975), span(2015)), 2) },
        { case: "10年平均 1985-1994 と 2015-2024", value: round(diffMid(span(1985), span(2015)), 2) },
        { case: "5年平均 1975-1979 と 2020-2024", value: round(diffMid(span(1975).slice(0, 5), span(2015).slice(5)), 2) },
      ],
      counter: show(by.slice(-3).reverse()),
    };
  },
  finding: (r) => `${n(r.n)}都道府県すべてで気温は上がった。1975〜1984年と2015〜2024年の10年平均の差の中央値は${signed(r.medianDiff, 2)}℃で、最も大きい${r.max.name}は${signed(r.max.d, 2)}℃、小さい${r.min.name}でも${signed(r.min.d, 2)}℃だった。`,
  caveats: ["値は各県の代表の観測地点の年平均気温で、県全体の平均ではない。", "都市化の影響や観測地点の移転を分けていない。"],
  claims: (r) => [[`中央値は${n(r.medianDiff, 2)}℃の上昇。`, "medianDiff"], [`気温が上がった県は${n(r.up)}。`, "up"]],
  figure: { name: "region-temperature-rise-bars", template: "grouped-bar", title: "地方ごとの10年平均の気温", reads: "どの地方でも2015〜2024年の平均は1975〜1984年より高い", scope: "prefecture", supports: ["medianDiff"], alt: "地方ごとの1975〜1984年と2015〜2024年の年平均気温", meta: "地方内の県の10年平均の気温（℃）", source: "気象庁の観測をもとにした社会・人口統計体系", rows: "rows", category: "label", series: [{ label: "1975〜1984年", field: "from" }, { label: "2015〜2024年", field: "to" }], unit: "℃", transform: "県ごとに各期間の年平均気温を10年平均し、地方内の県で平均する", displaySources: [{ label: "社会・人口統計体系" }] },
  views: (r) => ({
    question: `上がった県は${n(r.up)}、中央値は${n(r.medianDiff, 2)}℃。`,
    data: "県の年平均気温 (1975〜1984年と2015〜2024年)。",
    population: `47都道府県。期間内に欠けた年がある県は${n(r.gapCount)}で、残りの年の平均を使った。`,
    robustness: `10年平均で${n(r.robustness[0].value, 2)}℃、起点を1985年にすると${n(r.robustness[1].value, 2)}℃、5年平均では${n(r.robustness[2].value, 2)}℃。`,
    measurement: "代表地点の観測値。",
    baseline: `中央値${n(r.baseline.medianDiff, 2)}℃、平均${n(r.baseline.meanDiff, 2)}℃。`,
    counterexample: `上昇が最も小さい県でも${n(r.min.d, 2)}℃上がった。下がった県はない。`,
    limits: "都市化の影響と気候の変化の影響は分けていない。",
    figures: "地方ごとの2期間の平均を読む。",
  }),
  title: "どの県の気温が上がったのか｜40年の10年平均で比べる", seoTitle: "気温が上昇した都道府県は？1975〜84年と直近10年の平均で比較",
  description: (r) => `1975〜1984年と2015〜2024年の年平均気温の10年平均を47都道府県で比べました。すべての県で上がり、中央値は${signed(r.medianDiff, 2)}℃です。`,
  lead: (r) => `**すべての県で、気温は上がっていました。** 1975〜1984年の10年平均と2015〜2024年の10年平均を比べると、${n(r.n)}都道府県の上昇の中央値は${signed(r.medianDiff, 2)}℃でした。

1年の気温は天候で大きく揺れるため、10年の平均どうしを比べます。差は40年の間に気温の水準がどれだけ移ったかを表します。

10年の区切りで比べると、たまたま暑い年や寒い年があっても、結果は大きく動きにくくなります。ここでは県の代表の観測値を使い、同じ計算を全県に当てはめました。上昇の大きさを県の順位として読むだけでなく、すべての県で同じ向きだったことに注目してください。`,
  figureHeading: "地方ごとに2つの期間を比べる",
  reading: (r) => `図は地方ごとの10年平均です。どの地方も2015〜2024年が高くなっています。県ごとに見ると、上昇が大きいのは${r.top.slice(0, 3).map((x) => `${x.name}の${signed(x.d, 2)}℃`).join("、")}です。反対に小さいのは${r.bottom.slice(0, 3).map((x) => `${x.name}の${signed(x.d, 2)}℃`).join("、")}です。

県の間の差は、観測地点のまわりの都市化や、地点の移転の影響を受けます。上昇の大きい県が、気候の変化をより強く受けたとは限りません。

地方で見ると、気温の低い北海道や東北でも、気温の高い九州・沖縄でも、同じように水準が上がりました。寒い地域では雪の降り方や暖房の使い方に、暑い地域では冷房の使い方や熱中症の危険に影響が出やすくなります。気温の上昇の受け止め方は、もともとの気候と暮らし方で違います。`,
  method: (r) => `社会・人口統計体系の県の年平均気温を使い、1975〜1984年と2015〜2024年のそれぞれで平均して差を出しました。県の値は、県を代表する観測地点の記録をもとにしています。地方の値は、地方の県の10年平均を単純に平均しました。期間の中に値の無い年がある県が${n(r.gapCount)}あり、その県は残りの年で平均しています。

気温の上昇は、農作物の育ち方や熱中症の危険、冷房と暖房の使い方に関わります。県ごとの値は、地域の備えを考えるときの出発点になります。

順位よりも、どの県でも同じ向きに変わったという事実が、この比較のいちばんの結果です。上昇の幅は、次の10年の平均を出すときにも同じ方法で確かめ直せます。`,
  robust: (r) => `比べる起点を1985〜1994年にすると中央値は${signed(r.robustness[1].value, 2)}℃、5年平均の1975〜1979年と2020〜2024年では${signed(r.robustness[2].value, 2)}℃でした。期間の取り方で上昇の大きさは変わりますが、気温が上がったという向きは同じです。`,
  counter: (r) => `気温が下がった県はありませんでした。上昇が小さい県でも次のとおり上がっています。

${r.counter.map((c: any) => `- ${c.name}は${signed(c.d, 2)}℃`).join("\n")}

順位の下の県が、暑さの影響を受けにくいという意味ではありません。もともとの気温が高い県では、小さい上昇でも暑い日が増えます。`,
  limits: ["代表の地点の値で、県内の山間部や沿岸部の違いは分かりません。", "都市化による気温の上昇と、地球全体の気候の変化を分けていません。", "年平均の値なので、猛暑の日や熱帯夜の増え方は分かりません。"],
  data: `社会・人口統計体系の年平均気温の値です。`,
  closing: "県ごとの気温と降水量は次のランキングで確かめられます。暑さへの備えを考えるときは、年の平均だけでなく、夏の猛暑の日の数もあわせて確かめてください。高齢者のいる家庭では、室内の温度を測って冷房を早めに使うことが、身近な備えになります。自治体の公表する熱中症の注意の情報も、夏の間は確かめてください。農業や観光の計画を考えるときも、直近の年だけでなく長い期間の平均を合わせて見ると、変化の向きをつかみやすくなります。",
});
