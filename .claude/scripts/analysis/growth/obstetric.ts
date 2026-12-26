import { to5DigitPrefCode } from "../../../../packages/area/src/utils/area-code";
import { custom, type CustomResult } from "./custom";
import { load, median, pearson, round, sum } from "./lib";
import { n, signed } from "./md";
import { obstetricAreas, type Area } from "./obstetric-areas";

interface R extends CustomResult {
  areaCount: number; changedMembers: number; missingBirths: number; national0: number; national1: number; nationalChange: number;
  lost: number; zeroNow: number; small: number; smallLost: number; smallKept: number; smallLostMedian: number; smallKeptMedian: number;
  births0: number; births1: number; birthsChange: number; facilityCorr: number;
  groups: Array<{ label: string; count: number; value: number }>;
  rows: Array<{ label: string; value: number }>;
  decreased: number; kept: number; increased: number;
}
const change = (a: Area) => (a.b1 / a.b0 - 1) * 100;
const med = (xs: Area[]) => round(median(xs.map(change)), 1);

export default custom<R>({
  key: "obstetric-facilities-births", issue: "issue:F11", slug: "obstetric-facility-decline-births",
  question: "産婦人科が減った地域で、出産はどうなったか",
  typeReason: "問いの台帳 F11 に答える。二次医療圏の分娩を扱う施設の増減で分けて、住所地の出生数の増減を比べる",
  questionTerms: ["産婦人科", "出産"],
  metrics: [{ alias: "births", key: "births", years: [2014, 2023] }],
  links: [["/themes/healthcare", "医療のテーマ"], ["/ranking/births", "出生数の県別ランキング"]],
  sourceLinks: [["/municipalities/ranking/births", "出生数を市区町村で見る"], ["/ranking/births", "出生数を県別に見る"]],
  async run() {
    const prefs = await load("total-population");
    // 二次医療圏のコードは県の 2 桁 + 連番 2 桁 (市区町村コードではない)
    const prefName = (code: string) => prefs.get(to5DigitPrefCode(Math.floor(Number(code) / 100)))!.name;
    const d = await obstetricAreas();
    const a = d.areas;
    const decreased = a.filter((x) => x.f1 < x.f0), same = a.filter((x) => x.f1 === x.f0), up = a.filter((x) => x.f1 > x.f0);
    const lost = a.filter((x) => x.f0 > 0 && x.f1 === 0);
    // 無くなった圏は小さいので、はじめの出生数が 1,000 人未満の圏どうしでも比べる
    const small = a.filter((x) => x.b0 < 1000 && x.f0 > 0), smallLost = small.filter((x) => x.f1 === 0), smallKept = small.filter((x) => x.f1 > 0);
    const groups = [
      { label: "無くなった", count: lost.length, value: med(lost) },
      { label: "減った (残る)", count: decreased.length - lost.length, value: med(decreased.filter((x) => x.f1 > 0)) },
      { label: "同じ", count: same.length, value: med(same) },
      { label: "増えた", count: up.length, value: med(up) },
    ];
    return {
      n: a.length, areaCount: d.areaCount, changedMembers: d.changedMembers, missingBirths: d.missingBirths,
      national0: d.national0, national1: d.national1, nationalChange: round((d.national1 / d.national0 - 1) * 100, 1),
      lost: lost.length, zeroNow: d.zero1, small: 1000, smallLost: smallLost.length, smallKept: smallKept.length, smallLostMedian: med(smallLost), smallKeptMedian: med(smallKept),
      births0: sum(a.map((x) => x.b0)), births1: sum(a.map((x) => x.b1)), birthsChange: round((sum(a.map((x) => x.b1)) / sum(a.map((x) => x.b0)) - 1) * 100, 1),
      facilityCorr: round(pearson(a.filter((x) => x.f0 > 0).map((x) => x.f1 / x.f0 - 1), a.filter((x) => x.f0 > 0).map((x) => x.b1 / x.b0 - 1)), 2),
      decreased: decreased.length, kept: same.length, increased: up.length,
      groups, rows: groups.map((g) => ({ label: g.label, value: g.value })),
      smallRows: [{ label: `無くなった ${smallLost.length}圏`, value: med(smallLost) }, { label: `残った ${smallKept.length}圏`, value: med(smallKept) }],
      lostAreas: [...lost].sort((x, y) => x.code.localeCompare(y.code)).map((x) => ({ pref: prefName(x.code), name: x.name, from: x.b0, to: x.b1, change: round(change(x), 1) })),
      baseline: { allMedian: med(a) },
      robustness: [
        { case: "出生数1,000人未満の圏で、施設が無くなった圏", value: med(smallLost) },
        { case: "出生数1,000人未満の圏で、施設が残った圏", value: med(smallKept) },
        { case: "施設が減った圏 (無くなった圏を含む)", value: med(decreased) },
        { case: "施設の数が同じだった圏", value: med(same) },
      ],
      counter: [...lost].sort((x, y) => change(y) - change(x)).slice(0, 3).map((x) => ({ name: x.name, change: round(change(x), 1) })),
    };
  },
  finding: (r) => `分娩を扱う産婦人科などの施設が無くなった二次医療圏の出産の数 (住む人の出生数) は全体より大きく減ったが、出生数の少ない圏どうしで比べると、無くなった圏 (中央値${signed(r.smallLostMedian, 1)}%) と残った圏 (${signed(r.smallKeptMedian, 1)}%) の差はほとんどない。施設が無くなったことで出生がさらに減った、とは読めない。`,
  caveats: ["出生数は母の住所地の数で、どこで産んだかではない。", "出生数が減ったために施設が分娩をやめる向きも、施設が無くなって人が移る向きもありうる。"],
  claims: (r) => [[`無くなった圏全体の出生数の中央値は${signed(r.groups[0].value, 1)}%。`, "groups.0.value"], [`分娩を扱う施設は全国で${n(r.national0)}から${n(r.national1)}へ。`, "national1"], [`施設が無くなった圏は${n(r.lost)}。`, "lost"], [`小さい圏どうしでは無くなった圏が${signed(r.smallLostMedian, 1)}%。`, "smallLostMedian"], [`残った圏は${signed(r.smallKeptMedian, 1)}%。`, "smallKeptMedian"]],
  figure: { name: "obstetric-facility-births-change-bars", template: "grouped-bar", scope: "prefecture", title: "分娩を扱う施設の増減と出生数の変化", reads: "施設が無くなった圏の減り方は大きく見えるが、施設が減っただけの圏では同じだった圏と変わらない", supports: ["groups.0.value"], alt: "分娩を扱う施設の増減で分けた二次医療圏の、出生数の増減率の中央値", meta: "出生数の増減率の中央値（%）・二次医療圏・2014年から2023年", source: "医療施設調査・人口動態調査", rows: "rows", category: "label", series: [{ label: "出生数の増減率", field: "value" }], unit: "%", transform: "分娩を取り扱う病院と診療所の数の増減で二次医療圏を分け、圏の市区町村の出生数を合計した増減率の中央値を計算する", displaySources: [{ label: "医療施設調査" }, { label: "人口動態調査" }] },
  moreFigures: [{ name: "obstetric-small-area-births-change-bars", template: "grouped-bar", scope: "prefecture", title: "出生数の少ない圏どうしで比べる", reads: "出生数1,000人未満の圏では、施設が無くなった圏と残った圏の出生数の減り方がほぼ同じ", supports: ["smallLostMedian"], alt: "出生数1,000人未満の二次医療圏で、分娩を扱う施設が無くなった圏と残った圏の出生数の増減率の中央値", meta: "2014年の出生数1,000人未満の圏の増減率の中央値（%）", source: "医療施設調査・人口動態調査", rows: "smallRows", category: "label", series: [{ label: "出生数の増減率（2014年から2023年）", field: "value" }], unit: "%", transform: "2014年の出生数が1,000人未満の二次医療圏を、2023年に分娩を扱う施設が無いか残るかで分け、出生数の増減率の中央値を計算する", displaySources: [{ label: "医療施設調査" }, { label: "人口動態調査" }] }],
  views: (r) => ({
    question: `施設が無くなった圏の出生数の中央値は${signed(r.groups[0].value, 1)}%、全体は${signed(r.baseline.allMedian, 1)}%。`,
    data: "医療施設調査の分娩取扱施設数 (二次医療圏、2014年と2023年) と人口動態調査の市区町村の出生数。",
    population: `二次医療圏${n(r.areaCount)}のうち、市区町村の顔ぶれが同じで値のそろう${n(r.n)}圏。`,
    robustness: `出生数1,000人未満の圏でも、無くなった圏は${signed(r.smallLostMedian, 1)}%、残った圏は${signed(r.smallKeptMedian, 1)}%。`,
    measurement: "出産の体制は分娩を取り扱う病院と診療所の数、出産は住所地の出生数で測った。",
    baseline: `全圏の出生数の増減率の中央値は${signed(r.baseline.allMedian, 1)}%。`,
    counterexample: `施設が無くなっても減り方が全体より小さめの圏がある。`,
    limits: "出産した場所と通院の時間は分からない。",
    figures: "施設の増減の区分ごとの出生数の変化を読む。",
  }),
  title: "産婦人科の分娩が無くなった地域で、出産はどうなったのか", seoTitle: "産婦人科の減少と出生数は？分娩取扱施設を二次医療圏で比較",
  description: (r) => `分娩を扱う施設の増減で二次医療圏を分け、2014年と2023年の出生数を比べました。施設が無くなった圏は出生数が大きく減りましたが、同じくらい小さい圏で施設が残った場合も同じくらい減っています。`,
  lead: (r) => `**分娩を扱う施設が無くなった地域の出産の数は大きく減りましたが、同じくらい出生数の少ない地域と比べると差はほとんどありません。** 二次医療圏ごとに2014年と2023年を比べると、分娩を扱う産婦人科などの病院と診療所が無くなった${n(r.lost)}圏の出生数は中央値で${signed(r.groups[0].value, 1)}%、全${n(r.n)}圏の中央値は${signed(r.baseline.allMedian, 1)}%でした。

この数字だけを見ると、分娩をやめると出産が減るように見えます。しかし、施設が無くなる圏と残る圏では、はじめの出生数や若い世代の人数が違います。

施設が減っても残った圏の中央値は${signed(r.groups[1].value, 1)}%、数が同じだった圏は${signed(r.groups[2].value, 1)}%で、減ったこと自体で大きな差は見えません。全国の分娩を扱う施設は${n(r.national0)}から${n(r.national1)}へ、${signed(r.nationalChange, 1)}%減りました。`,
  figureHeading: "施設の増減で分けて比べる",
  reading: (r) => `無くなった圏は${n(r.groups[0].count)}、減ったが残る圏は${n(r.groups[1].count)}、同じ圏は${n(r.groups[2].count)}、増えた圏は${n(r.groups[3].count)}です。

施設が無くなる圏は、はじめから出生数が少ない地域に多くあります。そこで2014年の出生数が${n(r.small)}人未満の圏どうしに絞ると、施設が無くなった${n(r.smallLost)}圏は${signed(r.smallLostMedian, 1)}%、残った${n(r.smallKept)}圏は${signed(r.smallKeptMedian, 1)}%でした。出生数の少ない地域はもともと減り方が大きいため、無くなった圏の大きな減り方を、施設が無くなった影響とは言えません。`,
  method: (r) => `医療施設調査の二次医療圏の表から、分娩を取り扱う病院と一般診療所の数を2014年と2023年で足しました。出生数は人口動態調査の市区町村の値を、圏に含まれる市区町村で合計しました。圏の区分は年で変わるため、市区町村の顔ぶれが同じ圏だけを比べています。顔ぶれが違う${n(r.changedMembers)}圏と、出生数がそろわない${n(r.missingBirths)}圏は除きました。`,
  robust: (r) => `施設が減った圏を、無くなった圏を含めてまとめると中央値は${signed(r.robustness[2].value, 1)}%で、数が同じだった圏の${signed(r.robustness[3].value, 1)}%より小さい減り方でした。大きな都市の圏は施設が多いぶん数が減りやすく、出生数の減り方が小さいためかもしれませんが、確かめていません。「施設が減った」だけでは、出生への影響は読み取れません。

比べた圏の出生数を合計すると${n(r.births0)}人から${n(r.births1)}人へ、${signed(r.birthsChange, 1)}%でした。圏の中央値より減り方が小さいのは、出生数の多い都市の圏の影響が合計に大きく出るためです。施設の数の増減率と出生数の増減率の相関係数は${n(r.facilityCorr, 2)}で、弱い関係にとどまります。`,
  counter: (r) => `施設が無くなった圏がすべて大きく減ったわけではありません。

${r.counter.map((c: any) => `- ${c.name}圏は${signed(c.change, 1)}%でした`).join("\n")}

近くの圏の施設に通える地域では、出生の動きは違う形になりえます。

ここでいう二次医療圏は、入院の医療をまとめて考えるための、複数の市町村からなる区域です。圏の中に施設が残っていても、住む町から遠い場合があります。反対に圏に施設が無くても、隣の圏の施設が近いこともあります。圏の数だけで、通院のしやすさは判断できません。出生数の少なさと施設の閉鎖は同じ地域で重なりやすいので、片方だけを原因と考えないことが大切です。`,
  limits: ["出生数は住所地の数です。里帰り出産や、隣の圏の施設で産んだ人も住む圏に数えます。", "出産できる施設までの距離や時間は分かりません。", "2014年と2023年の2時点の比較で、施設がいつ分娩をやめたかは分かりません。出生の減少が先か、施設の閉鎖が先かは、途中の年を追う必要があります。", "圏の区分が変わった地域は含みません。"],
  data: `施設の数は厚生労働省の医療施設調査、出生数は人口動態調査の値です。`,
  closing: "町ごとの出生数は次のランキングで確かめられます。出産の場所を調べるときは、市町村の母子保健の窓口や、都道府県の公表する分娩を扱う施設の一覧を確かめてください。",
});
