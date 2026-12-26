import { DEFS } from "./defs";
import { at, load, median, partial, pearson, round, type Obs, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

let extraData: { wage: Map<string, Obs>; jobs: Map<string, Obs> };

export default relationAnalysis({
  ...DEFS.d02,
  async prepare() { extraData = { wage: await load("minimum-wage-by-region"), jobs: await load("employment-insurance-insured-count") }; },
  /** もとの額 (2018年度) の影響を引いた相関と、上げ幅 (円) で見た前の 5 年 */
  extra(_data, _size, pairs: Pair[]) {
    const { wage, jobs } = extraData;
    const w = (code: string, y: number) => at(wage, code, y)!, j = (code: string, y: number) => at(jobs, code, y)!;
    const yen = pairs.map((p) => w(p.code, 2023) - w(p.code, 2018));
    const before = pairs.map((p) => w(p.code, 2019) - w(p.code, 2014));
    // もとの額 (2018年度) で3つに分け、引き上げ率と雇用の増減がどちらもこの差に沿うかを見る
    const byWage = [...pairs].sort((a, b) => w(a.code, 2018) - w(b.code, 2018) || a.code.localeCompare(b.code));
    const levelRows = ([["もとが低い", byWage.slice(0, 16)], ["中くらい", byWage.slice(16, 31)], ["もとが高い", byWage.slice(31)]] as const).map(([label, list]) => ({
      label, count: list.length, wageLow: w(list[0].code, 2018), wageHigh: w(list[list.length - 1].code, 2018), rate: round(median(list.map((p) => p.x)), 2), jobs: round(median(list.map((p) => p.y)), 2),
    }));
    return {
      levelRows, rateWageCorr: round(pearson(pairs.map((p) => p.x), pairs.map((p) => w(p.code, 2018))), 2), wageControlled: round(partial(pairs.map((p) => p.x), pairs.map((p) => p.y), pairs.map((p) => w(p.code, 2018))), 2),
      yenLow: Math.min(...yen), yenHigh: Math.max(...yen),
      beforeByYen: round(pearson(before, pairs.map((p) => (j(p.code, 2019) / j(p.code, 2014) - 1) * 100)), 2),
    };
  },
  alt: (r: any) => `引き上げ率の差は、主にもとの額の差から生まれます。2018年度から2023年度の上げ幅は、どの県も${n(r.yenLow)}円から${n(r.yenHigh)}円の範囲でした。2018年度の最低賃金の影響を引くと、引き上げ率と被保険者の増減率の相関は${n(r.correlation, 2)}から${n(r.wageControlled, 2)}になり、関係は消えます。\n\n期間と測り方を変えて、2014年度から2019年度を上げ幅（円）で比べると、相関は${n(r.beforeByYen, 2)}で、上げ幅の大きい県ほど被保険者が伸びる逆の向きでした。`,
  claims: (r: any) => [[`2018年度の最低賃金を引いた相関は${n(r.wageControlled, 2)}。`, "wageControlled"], [`もとが低い区分の引き上げ率の中央値は${n(r.levelRows[0].rate, 2)}%。`, "levelRows.0.rate"], [`2014〜2019年度の上げ幅との相関は${n(r.beforeByYen, 2)}。`, "beforeByYen"]],
  moreFigures: [{ name: "wage-level-raise-insured-change-bars", template: "grouped-bar", scope: "prefecture", title: "もとの賃金が低い県ほど率は高く雇用は弱い", reads: "2018年度の最低賃金が低い県の区分ほど、引き上げ率の中央値は高く、被保険者数の増減率の中央値は低い", supports: ["levelRows.0.rate"], alt: "2018年度の最低賃金で3つに分けた県の、引き上げ率と雇用保険の被保険者数の増減率の中央値", meta: "2018年度の最低賃金で3区分した中央値（%）", source: "地域別最低賃金・雇用保険事業年報", rows: "levelRows", category: "label", series: [{ label: "引き上げ率", field: "rate" }, { label: "被保険者数の増減率", field: "jobs" }], unit: "%", transform: "2018年度の最低賃金で47都道府県を3区分し、区分ごとの引き上げ率と雇用保険の被保険者数の増減率の中央値を計算する", displaySources: [{ label: "地域別最低賃金" }, { label: "雇用保険事業年報" }] }],
  key: "min-wage-employment", issue: "issue:D02", slug: "minimum-wage-raise-employment-change",
  question: "最低賃金を上げた県で、雇用は減ったか",
  typeReason: "問いの台帳 D02 に答える。引き上げ率と雇用保険の被保険者数の変化を県で比べる",
  questionTerms: ["最低賃金", "雇用"],
  words: { area: "都道府県", x: "最低賃金の引き上げ率", y: "雇用保険の被保険者数の増減率", xUnit: "%", yUnit: "%", high: "上げ率の大きい県", low: "上げ率の小さい県" },
  groupLabels: ["上げ率が小さい", "中くらい", "上げ率が大きい"], digits: 2,
  links: [["/themes/labor-wages", "労働と賃金のテーマ"], ["/ranking/minimum-wage-by-region", "地域別最低賃金のランキング"]],
  sourceLinks: [["/ranking/minimum-wage-by-region", "最低賃金を県別に見る"], ["/ranking/employment-insurance-insured-count", "雇用保険の被保険者数を県別に見る"]],
  title: "最低賃金を大きく上げた県で、雇用は減ったのか", seoTitle: "最低賃金の引き上げで雇用は減った？もとの賃金の差を引いて比べる",
  description: () => "2018年度から2023年度の最低賃金の引き上げ率と、雇用保険の被保険者数の増減を47都道府県で比べました。上げ率の高い県ほど伸びが小さく見えますが、もとの賃金の差を引くと関係は消えます。",
  finding: (r: any) => `最低賃金の引き上げ率が大きい県ほど雇用の伸びが小さく見えるのは、もとの賃金が低い県ほど率が大きくなるためで、2018年度の最低賃金の影響を引くと相関は${n(r.correlation, 2)}から${n(r.wageControlled, 2)}になる。2018〜2023年の県の比較からは、引き上げが雇用を減らしたとは言えない。`,
  caveats: ["最低賃金の引き上げ率は、もとの額が低い県ほど大きくなる。低い額の県は人口の減少も大きい。", "雇用保険の被保険者は雇用者の一部で、制度の改正でも数が動く。"],
  lead: (r: any) => `**最低賃金の引き上げ率が高い県ほど雇用の伸びは小さく見えますが、その差は、もとの賃金が低い県ほど率が大きくなることと重なっていて、もとの額をそろえると消えます。** 2018年度から2023年度の47都道府県で、引き上げ率と雇用保険の被保険者数の増減率の相関係数は${n(r.correlation, 2)}、2018年度の最低賃金の影響を引くと${n(r.wageControlled, 2)}でした。

最低賃金は国の目安をもとに都道府県ごとに決まります。近年は額の低い県で上げ幅を厚くする調整が続いたため、率で見るともとの額が低い県ほど上がり方が大きくなります。比べている「上げ率の大きい県」は、そのまま「もとの賃金が低く、人口が減っている県」に重なりやすい点を先に確かめる必要があります。県の合計の比較なので、個々の事業所や働く人への影響は分かりません。`,
  reading: (r) => `上げ率が小さい群の被保険者数は${signed(r.groups[0].medianY, 2)}%、大きい群は${signed(r.groups[2].medianY, 2)}%でした。期間中に全国の雇用が大きく崩れたわけではなく、伸びた県と少し減った県の差として読める大きさです。

上げ率が大きいのに被保険者が増えた県もあります。沖縄県は引き上げ率が高い側にいながら、被保険者は増えました。観光と人口の動きが違えば、同じ引き上げでも雇用の数は別の向きになります。`,
  method: `最低賃金は各年度の地域別最低賃金の時間額で、引き上げ率は2023年度の額を2018年度の額で割って1を引いたものです。雇用は雇用保険の被保険者数で、同じく2023年度と2018年度を比べました。被保険者数は一定の労働時間などの条件を満たす雇用者の数で、短時間の働き手の一部は含みません。`,
  limits: ["2018年から2023年は新型コロナの影響を含み、県によって産業の打撃が違いました。引き上げの効果とは分けられません。", "引き上げ率の大きい県は、もとの最低賃金が低い県です。人口の減り方や産業の構成も一緒に違います。", "雇用者数が同じでも、労働時間を減らす調整は被保険者数に現れません。"],
  data: `最低賃金は厚生労働省の地域別最低賃金、被保険者数は雇用保険事業年報の値を使っています。比較は都道府県単位で、事業所の所在地と働く人の住所がずれる通勤の影響は取り除いていません。最低賃金の影響を調べる研究では、同じ地域の中で最低賃金に近い賃金の人とそうでない人を分けて追う方法が使われます。県の合計値の比較は、その代わりにはなりません。`,
  closing: "県ごとの額の推移と、雇用の数の元データは次のページで確かめられます。",
  measurement: "雇用は雇用保険の被保険者数で代わりに測った。短時間の働き手や労働時間の調整は含まない。",
  figure: { name: "wage-raise-insured-change-bars", title: "引き上げ率の区分と雇用の増減", reads: "上げ率が大きい区分ほど被保険者の増減率の中央値が低いが、もとの賃金の差を含む", meta: "被保険者数の増減率の中央値（%）・2018年から2023年", source: "地域別最低賃金・雇用保険事業年報", transform: "最低賃金の引き上げ率で47都道府県を3区分し、区分ごとの雇用保険被保険者数の増減率の中央値を計算する", displaySources: [{ label: "地域別最低賃金" }, { label: "雇用保険事業年報" }] },
});
