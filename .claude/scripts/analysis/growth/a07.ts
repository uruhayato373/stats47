import { DEFS, women } from "./defs";
import { at, load, median, pearson, round, type Obs, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

let births: Map<string, Obs>;
const basePrepare = DEFS.a07.prepare!;

export default relationAnalysis({
  ...DEFS.a07,
  async prepare() { await basePrepare(); births = await load("births", "city"); },
  /** 出生率の分母を 20〜39 歳に替えた場合と、出生数の変化との相関 */
  extra(_data, _size, pairs: Pair[]) {
    const mean = (code: string, years: number[]) => years.reduce((s, y) => s + at(births, code, y)!, 0) / years.length;
    const before = [2014, 2015, 2016], after = [2019, 2020, 2021];
    const rows = pairs.map((p) => {
      const a = women.get(2015)!.get(p.code)!, b = women.get(2020)!.get(p.code)!;
      return { code: p.code, x: p.x, alt: ((mean(p.code, after) / b.y2039) / (mean(p.code, before) / a.y2039) - 1) * 100, count: (mean(p.code, after) / mean(p.code, before) - 1) * 100 };
    });
    const byX = [...rows].sort((a, b) => a.x - b.x || a.code.localeCompare(b.code));
    const third = Math.round(byX.length / 3);
    const groups = [byX.slice(0, third), byX.slice(third, byX.length - third), byX.slice(byX.length - third)].map((g) => round(median(g.map((r) => r.alt)), 2));
    const thirds = [byX.slice(0, third), byX.slice(third, byX.length - third), byX.slice(byX.length - third)];
    const baseY = new Map(pairs.map((p) => [p.code, p.y]));
    const bothRows = thirds.map((g, i) => ({ label: ["大きく減った", "中くらい", "減っていない"][i], wide: round(median(g.map((r) => baseY.get(r.code)!)), 2), young: groups[i], count: round(median(g.map((r) => r.count)), 2) }));
    return { minWomen: 500, minBirths: 20, countRows: bothRows.map((r) => ({ label: r.label, count: r.count })), bothRows, altCorrelation: round(pearson(rows.map((r) => r.x), rows.map((r) => r.alt)), 2), altLow: groups[0], altMid: groups[1], altHigh: groups[2], countCorrelation: round(pearson(rows.map((r) => r.x), rows.map((r) => r.count)), 2) };
  },
  alt: (r: any) => `分母を15〜49歳から20〜39歳に替えると、相関は${n(r.correlation, 2)}から${n(r.altCorrelation, 2)}になり、区分の中央値は${signed(r.altLow, 2)}%、${signed(r.altMid, 2)}%、${signed(r.altHigh, 2)}%で差がなくなります。出生率の差は、分母に含める年齢の取り方で消える大きさです。\n\n一方、出生「数」の変化との相関は${n(r.countCorrelation, 2)}あります。若い女性が減った町で子どもの数が大きく減るのは、主に母親になる年代の人数が減るためで、1人当たりの出生率とは区別して読む必要があります。`,
  claims: (r: any) => [[`分母を20〜39歳にした相関は${n(r.altCorrelation, 2)}。`, "altCorrelation"], [`出生数の変化との相関は${n(r.countCorrelation, 2)}。`, "countCorrelation"], [`20〜39歳で割った大きく減った区分の中央値は${signed(r.bothRows[0].young, 2)}%。`, "bothRows.0.young"], [`大きく減った区分の出生数の増減の中央値は${signed(r.countRows[0].count, 2)}%。`, "countRows.0.count"]],
  key: "young-women-outflow-fertility", issue: "issue:A07", slug: "young-women-outflow-birth-rate-change",
  question: "若い女性が出ていく町ほど、出生率は下がるか",
  typeReason: "問いの台帳 A07 に答える。若い女性の人数の増減と女性当たりの出生数の変化を町で比べる",
  questionTerms: ["若い女性が出ていく町", "出生率"],
  words: { area: "市区町村", x: "同じ世代の女性の人数の増減率", y: "出生率の変化", xUnit: "%", yUnit: "%", high: "若い女性が残った町", low: "若い女性が減った町" },
  groupLabels: ["大きく減った", "中くらい", "減っていない"], digits: 2,
  chart: { title: "割る年齢で出生率の差が変わる", reads: "15〜49歳で割ると大きく減った町ほど下がり方が大きく見えるが、20〜39歳で割ると差はほぼ無い", rows: "bothRows", series: [{ label: "15〜49歳で割る", field: "wide" }, { label: "20〜39歳で割る", field: "young" }], supports: ["bothRows.0.young"], meta: "女性当たり出生数の変化の中央値（%）・2015年から2020年" },
  moreFigures: [{ name: "young-women-change-birth-count-bars", template: "grouped-bar", scope: "municipality", title: "出生数は若い女性が減った町ほど減った", reads: "若い女性が大きく減った町ほど出生数の減り方が大きい", supports: ["countRows.0.count"], alt: "同じ世代の女性の増減で3つに分けた市区町村の、出生数の増減率の中央値", meta: "出生数の増減率の中央値（%）・2014〜2016年と2019〜2021年", source: "国勢調査・人口動態調査", rows: "countRows", category: "label", series: [{ label: "出生数の増減率", field: "count" }], unit: "%", transform: "同じ世代の女性の人数の増減率で市区町村を3区分し、区分ごとの出生数 (3年平均) の増減率の中央値を計算する", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "人口動態調査" }] }],
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/ranking/total-fertility-rate", "合計特殊出生率のランキング"]],
  sourceLinks: [["/municipalities/ranking/births", "出生数を市区町村で見る"], ["/municipalities/ranking/net-migration-aged-20s-female", "20代女性の転入超過を市区町村で見る"]],
  title: "若い女性が出ていく町では、出生率も下がるのか", seoTitle: "若い女性が出ていく町は出生率も下がる？2015〜2020年の市区町村",
  description: () => "2015年と2020年の国勢調査で、同じ世代の女性の減り方と、女性当たりの出生数の変化を市区町村で比べました。出生率の差は分母の年齢の取り方で消え、出生数の差とは分けて読む必要があります。",
  finding: (r: any) => `若い女性が出ていく町ほど出生率の下がり方が大きいとは言えない。15〜49歳で割ると相関係数は${n(r.correlation, 2)}だが、20〜39歳で割ると${n(r.altCorrelation, 2)}で差が消える。出生数は若い女性の減り方と結びつく (相関係数${n(r.countCorrelation, 2)}) が、これは出生率の話ではない。`,
  caveats: ["ここでの出生率は15〜49歳の女性当たりの出生数で、合計特殊出生率とは違う。", "女性の人数の増減は同じ世代を5年後に数えた値で、死亡も含む (若い世代の死亡はごくわずか)。"],
  lead: (r: any) => `**若い女性が出ていく町ほど出生率が大きく下がる、とは言えません。** 2015年に15〜34歳だった女性が2020年に20〜39歳になった人数の増減と、女性当たりの出生数の変化を市区町村で比べると、15〜49歳で割った相関係数は${n(r.correlation, 2)}ですが、20〜39歳で割ると${n(r.altCorrelation, 2)}になります。

出生「数」は若い女性が減れば当然減ります。問いは、女性1人当たりの出生、つまり出生率まで下がるのかという点です。ここでは15〜49歳の女性1,000人当たりの出生数の変化を使いました。`,
  reading: (r) => `女性が大きく減った区分の出生率の変化は${signed(r.groups[0].medianY, 2)}%、減っていない区分は${signed(r.groups[2].medianY, 2)}%でした。どの区分も出生率は1割ほど下がっています。

出生率の低下は、若い女性が出ていく町に限った現象ではありません。若い女性が残る町でも下がるということは、移動だけでは説明できない要因が全国で働いていることを意味します。結婚の時期や子どもの数の変化は、この比較では分けていません。`,
  method: `女性の人数は国勢調査の5歳階級の値で、2015年は不詳を補った値、2020年は年齢不詳を除いた割合を女性の総数に掛けた値です。出生数は人口動態調査で、2014〜2016年と2019〜2021年の平均を使いました。出生率は15〜49歳の女性当たりです。女性や出生の数が少ない小さな町は、値が大きく揺れるので除きました。`,
  limits: ["女性の増減には、死亡のほか、国勢調査の調査漏れの違いも含まれます。", "町の出生率は年ごとの揺れが大きく、3年の平均でも小さな町では大きく動きます。", "出ていく理由や、出ていった先で子どもを産んだかは分かりません。"],
  data: `女性の人数は総務省の国勢調査（市区町村の年齢5歳階級別人口）、出生数は厚生労働省の人口動態調査の値です。政令指定都市は市の合計で数えています。`,
  closing: "町ごとの出生数と20代女性の移動は次のランキングで確かめられます。",
  measurement: "出生率は15〜49歳の女性当たりの出生数で測った。合計特殊出生率は使っていない。",
  figure: { name: "young-women-change-birth-rate-bars", title: "若い女性の増減と出生率の変化", reads: "女性の減り方の区分で出生率の変化の中央値の差は小さく、すべて低下", meta: "女性当たり出生数の変化の中央値（%）・2015年から2020年", source: "国勢調査・人口動態調査", transform: "2015年に15〜34歳の女性が2020年に20〜39歳になった人数の増減率で市区町村を3区分し、区分ごとの15〜49歳女性当たり出生数の変化の中央値を計算する", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "人口動態調査" }] },
});
