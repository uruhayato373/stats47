import { to2DigitPrefCode } from "../../../../packages/area/src/utils/area-code";
import { custom, type CustomResult } from "./custom";
import { FOOD, k11Compute } from "./k11run";
import { mean, round } from "./lib";
import { n, signed } from "./md";

const BEFORE = [2007, 2008, 2009], AFTER = [2023, 2024, 2025], EARLY = [2000, 2001, 2002];

interface R extends CustomResult {
  fromYear: number; toYear: number; categories: number; timeline: Array<{ label: string; d: number }>; laterShare: number; distFrom: number; distTo: number; distChange: number; cvDown: number; cvUp: number; upNames: string; citiesFarther: number;
  seafood: { from: number; to: number }; prepared: { from: number; to: number };
  rows: Array<{ label: string; from: number; to: number }>;
  outliers: Array<{ name: string; d: number }>;
}

const CITY = "札幌市 青森市 盛岡市 仙台市 秋田市 山形市 福島市 水戸市 宇都宮市 前橋市 さいたま市 千葉市 東京都区部 横浜市 新潟市 富山市 金沢市 福井市 甲府市 長野市 岐阜市 静岡市 名古屋市 津市 大津市 京都市 大阪市 神戸市 奈良市 和歌山市 鳥取市 松江市 岡山市 広島市 山口市 徳島市 高松市 松山市 高知市 福岡市 佐賀市 長崎市 熊本市 大分市 宮崎市 鹿児島市 那覇市".split(" ");
const SHORT = ["穀類", "魚介", "肉", "乳卵", "野菜", "果物", "調味", "菓子", "調理", "飲料", "酒", "外食"];

export default custom<R>({
  key: "city-food-convergence", issue: "issue:K11", slug: "city-food-spending-convergence",
  question: "この 19 年で、47 の県庁所在市の食卓は似てきたのか",
  typeReason: "問いの台帳 K11 に答える。食料費の12区分の構成比が都市の間でどれだけ違うかを2時点で比べる",
  questionTerms: ["食卓", "似てきた"],
  metrics: [...FOOD.map(([key], i) => ({ alias: `f${i + 1}`, key, years: [...EARLY, ...BEFORE, ...AFTER] })), { alias: "total", key: "food-expenditure-total", years: [...EARLY, ...BEFORE, ...AFTER] }],
  links: [["/themes/household-food-spending", "食の家計支出のテーマ"], ["/ranking/food-expenditure-total", "食料費の県庁所在市ランキング"]],
  sourceLinks: [["/ranking/prepared-foods-group-consumption-expenditure", "調理食品の支出を都市別に見る"], ["/ranking/seafood-consumption-expenditure", "魚介類の支出を都市別に見る"]],
  async run() {
    const { measure, codes } = await k11Compute();
    // 家計調査の値は県庁所在市の世帯のもの。県名で書かない
    const cityOf = (name: string) => CITY[Number(to2DigitPrefCode(codes.find((c) => c.name === name)!.code)) - 1];
    const before = measure(BEFORE), after = measure(AFTER), early = measure(EARLY);
    const periods = [[2007, 2008, 2009], [2010, 2011, 2012], [2013, 2014, 2015], [2016, 2017, 2018], [2019, 2020, 2021], [2022, 2023, 2024]];
    const timeline = periods.map((y) => ({ label: `${String(y[0]).slice(2)}〜${String(y[2]).slice(2)}年`, d: round(measure(y).meanDistance, 2) }));
    const noOut = FOOD.map((_, i) => i).filter((i) => !["外食", "酒類"].includes(FOOD[i][1]));
    const b2 = measure(BEFORE, noOut), a2 = measure(AFTER, noOut);
    const idx = (name: string) => FOOD.findIndex((f) => f[1] === name);
    const farther = after.distances.filter((d) => d.d > before.distances.find((x) => x.name === d.name)!.d);
    const up = FOOD.filter((_, j) => after.cv[j] > before.cv[j]).map((f) => f[1]);
    const change = (a: number, b: number) => round((b / a - 1) * 100, 1);
    return {
      timeline,
      laterShare: round(((timeline[3].d - after.meanDistance) / (timeline[0].d - after.meanDistance)) * 100, 0),
      n: after.distances.length, fromYear: BEFORE[0], toYear: AFTER[2], categories: FOOD.length,
      distFrom: round(before.meanDistance, 2), distTo: round(after.meanDistance, 2), distChange: change(before.meanDistance, after.meanDistance),
      cvDown: FOOD.length - up.length, cvUp: up.length, upNames: up.join("と"), citiesFarther: farther.length,
      seafood: { from: round(before.avg[idx("魚介類")], 1), to: round(after.avg[idx("魚介類")], 1) },
      prepared: { from: round(before.avg[idx("調理食品")], 1), to: round(after.avg[idx("調理食品")], 1) },
      rows: FOOD.map(([, label], j) => ({ label, short: SHORT[j], from: round(before.cv[j], 1), to: round(after.cv[j], 1) })),
      outliers: [...after.distances].sort((a, b) => b.d - a.d).slice(0, 3).map((d) => ({ name: cityOf(d.name), d: round(d.d, 1) })),
      shares: Object.fromEntries(FOOD.map(([, label], j) => [label, after.avg[j]])),
      baseline: { distance2007: round(before.meanDistance, 2), distance2000: round(early.meanDistance, 2) },
      robustness: [
        { case: "都市の隔たりの中央値の変化率", value: change(before.medianDistance, after.medianDistance) },
        { case: "2000〜2002年からの変化率", value: change(early.meanDistance, after.meanDistance) },
        { case: "外食と酒類を除く10区分の変化率", value: change(b2.meanDistance, a2.meanDistance) },
      ],
      counter: farther.sort((a, b) => b.d - a.d).slice(0, 5).map((d) => ({ name: cityOf(d.name), to: round(d.d, 1), from: round(before.distances.find((x) => x.name === d.name)!.d, 1) })),
    };
  },
  finding: (r) => `47の県庁所在市の食卓は、支出の構成で見ると少し似てきた (平均の隔たり${n(r.distFrom, 2)}→${n(r.distTo, 2)}ポイント)。ただし縮みの約${n(r.laterShare)}%は2016〜2018年より後の分で、この19年を通じて一様に似てきたわけではない。`,
  caveats: ["支出の金額の構成で、食べた量や栄養の構成ではない。", "家計調査の県庁所在市の値は世帯の標本が小さく、年ごとの揺れがある。"],
  claims: (r) => [[`平均の構成からの隔たりは${n(r.distTo, 2)}ポイントに縮んだ。`, "distTo"], [`魚介類の割合は${n(r.seafood.to, 1)}%に下がった。`, "seafood.to"], [`調理食品の割合は${n(r.prepared.to, 1)}%に上がった。`, "prepared.to"]],
  figure: { name: "food-category-variation-bars", template: "grouped-bar", title: "費目ごとの都市の間の差", reads: "多くの費目で都市の間の差は2007〜2009年より2023〜2025年が小さい", scope: "prefecture", supports: ["distTo"], alt: "食料費12区分の構成比の都市間の変動係数の2時点", meta: "都市の間のばらつき（%）・47県庁所在市", source: "家計調査", rows: "rows", category: "short", series: [{ label: "2007〜2009年", field: "from" }, { label: "2023〜2025年", field: "to" }], unit: "%", transform: "食料費の12区分の構成比を都市ごとに3年平均し、区分ごとに47市の標準偏差を平均で割る", displaySources: [{ label: "家計調査", surveyId: "kakei-chousa" }] },
  moreFigures: [{ name: "food-distance-timeline-bars", template: "grouped-bar", scope: "prefecture", title: "平均からの隔たりはいつ縮んだか", reads: "2013〜2015年まではほぼ横ばいで、縮んだのはその後", supports: ["distTo"], alt: "47の県庁所在市の食料費の構成が平均から離れている幅の、3年平均6区間の推移", meta: "平均の構成からの隔たり（ポイント）・47市の平均・横軸は西暦の下2桁", source: "家計調査", rows: "timeline", category: "label", series: [{ label: "隔たり", field: "d" }], unit: "ポイント", transform: "3年平均の構成比について、47市の平均との差の絶対値を費目で足して2で割り、47市で平均する", displaySources: [{ label: "家計調査", surveyId: "kakei-chousa" }] }],
  views: (r) => ({
    question: `都市の隔たりは${n(r.distFrom, 2)}から${n(r.distTo, 2)}ポイント。`,
    data: "家計調査の県庁所在市 (東京は区部) の食料費12区分、二人以上の世帯。",
    population: "47都市すべて、各期間3年の平均。",
    decomposition: `${n(r.categories)}区分の構成比は合計100%。2007〜2025年の各区分を足すと食料費の合計に一致する。`,
    robustness: `中央値で${signed(r.robustness[0].value, 1)}%、2000年起点で${signed(r.robustness[1].value, 1)}%、外食と酒類を除くと${signed(r.robustness[2].value, 1)}%。`,
    measurement: "隔たりは、都市の構成比と47市の平均の構成比の差の合計の半分。",
    baseline: `2000〜2002年は${n(r.baseline.distance2000, 2)}ポイント。`,
    counterexample: `${n(r.citiesFarther)}市は平均から遠くなった。${r.upNames}は都市の間の差が広がった。`,
    limits: "量の変化、世帯構成の違い、調査方法の改定の影響は分けていない。",
    figures: "費目ごとの都市の間のばらつきの2時点を読む。",
  }),
  title: "47の県庁所在市の食卓は、この19年で似てきたのか", seoTitle: "食卓の地域差は縮んだ？家計調査の食料費の構成を都市で比較",
  description: (r) => `家計調査の食料費を${n(r.categories)}区分に分け、47の県庁所在市の構成の違いを2007〜2009年と2023〜2025年で比べました。違いは少し小さくなりましたが、外食と酒類は差が広がっています。`,
  lead: (r) => `**47の県庁所在市の食卓は、支出の構成で見ると少し似てきましたが、その変化は後半に偏っています。** 食料費を${n(r.categories)}の費目に分け、各都市の構成が47市の平均からどれだけ離れているかを計算すると、平均の隔たりは2007〜2009年の${n(r.distFrom, 2)}ポイントから2023〜2025年の${n(r.distTo, 2)}ポイントに縮みました。縮みの約${n(r.laterShare)}%は2017〜2019年より後に起きていて、この時期は感染症の流行を含みます。

隔たりの値は、ある都市の支出を平均の構成に合わせるために、費目の間で移し替える必要がある割合を表します。縮み方は${signed(r.distChange, 1)}%で、地域差が消えたと言える大きさではありません。`,
  figureHeading: "費目ごとの都市の差を比べる",
  reading: (r) => `図は費目ごとの、都市の間の構成比のばらつきです。値が小さいほど、どの都市でも同じ割合を使っていることを示します。${n(r.categories)}区分のうち${n(r.cvDown)}区分でばらつきが小さくなりました。広がったのは${r.upNames}です。

背景の一つは、全国で同じ方向に起きた変化です。調理食品の割合は${n(r.prepared.from, 1)}%から${n(r.prepared.to, 1)}%に増え、魚介類は${n(r.seafood.from, 1)}%から${n(r.seafood.to, 1)}%に減りました。魚をよく買う都市ほど減り方が大きければ、都市の差は縮みます。

どの都市でも調理食品や外食の形で食べる場面が増えると、家で買う食材の違いは目立ちにくくなります。スーパーや飲食の全国展開が進んだことも考えられますが、この比較ではその影響を測っていません。地域の食文化を知りたいときは、大きな区分よりも、品目ごとの順位を見るほうが違いが分かります。この分析は大きな区分だけを見ていて、品目ごとの差が縮んだかは確かめていません。`,
  method: `家計調査の二人以上の世帯について、県庁所在市 (東京は区部) の食料費の12区分の支出額を使いました。各区分を3年分平均してから、その合計に占める割合を出しています。12区分の合計は食料費の合計と一致します。

都市の隔たりは、都市の割合と47市の平均の割合の差の絶対値を区分ごとに足して2で割った値です。費目ごとのばらつきは、47市の割合の標準偏差を平均で割った値 (変動係数) です。

構成比を使うのは、世帯の収入や物価の水準が都市で違っても、食料費の中の配分を比べられるようにするためです。3年の平均にするのは、家計調査の都市ごとの値が年によって大きく動くためです。`,
  robust: (r) => `3年ずつの平均で並べると、隔たりは${r.timeline.map((t) => `${t.label}が${n(t.d, 2)}`).join("、")}ポイントです。2013〜2015年まではほぼ横ばいで、下がったのはその後です。\n\n隔たりの中央値で比べると${signed(r.robustness[0].value, 1)}%、起点を2000〜2002年にすると${signed(r.robustness[1].value, 1)}%でした。外食と酒類を除いた10区分では${signed(r.robustness[2].value, 1)}%です。比べ方や起点を変えても、違いが少し縮んだという向きは同じですが、時期の偏りがあるため、同じ速さで似てきたとは読めません。`,
  counter: (r) => `すべての都市が平均に近づいたわけではありません。47市のうち${n(r.citiesFarther)}市は、2007〜2009年より平均の構成から遠くなりました。

${r.counter.slice(0, 3).map((c: any) => `- ${c.name}は隔たりが${n(c.from, 1)}ポイントから${n(c.to, 1)}ポイントになりました`).join("\n")}

2023〜2025年に平均から最も離れている都市は${r.outliers.map((o) => `${o.name}の${n(o.d, 1)}ポイント`).join("、")}です。`,
  limits: ["金額の構成なので、値上がりした費目の割合は、食べる量が変わらなくても増えます。", "都市の世帯の年齢や人数の違いは調整していません。高齢の世帯が多い都市では、外食の割合が小さくなりやすい傾向があります。", "家計調査は2018年に調査の方法が一部改定されました。2時点の差には、その影響が含まれる可能性があります。"],
  data: `総務省の家計調査の二人以上の世帯の値です。県庁所在市の値で、県全体の食卓ではありません。`,
  closing: "都市ごとの支出は次のランキングで確かめられます。気になる費目は、複数の年で順位の動きを見ると、一時の揺れと長い傾向を分けられます。",
});
