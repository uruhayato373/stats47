import { DEFS } from "./defs";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.farm,
  key: "farm-households-output", issue: "issue:M02-4", slug: "farm-households-decline-agricultural-output",
  question: "販売農家が大きく減った県で、農業産出額も減ったのか",
  typeReason: "農家の減少と産出額の変化を同じ期間で県ごとに比べる",
  questionTerms: ["販売農家", "農業産出額"],
  words: { area: "都道府県", x: "販売農家の増減率", y: "農業産出額の増減率", xUnit: "%", yUnit: "%", high: "農家の減り方が小さい県", low: "減り方が大きい県" },
  groupLabels: ["大きく減った", "中くらい", "減り方が小さい"], digits: 2,
  links: [["/themes/agriculture-production", "農業生産のテーマ"], ["/ranking/agricultural-output", "農業産出額のランキング"]],
  sourceLinks: [["/ranking/agricultural-output", "農業産出額を県別に見る"], ["/ranking/commercial-farm-households", "販売農家数を県別に見る"]],
  title: "農家が大きく減った県で、農業の産出額も減ったのか", seoTitle: "販売農家が減った県は農業産出額も減る？2009〜2019年の比較",
  description: () => "2009年から2019年の販売農家数と農業産出額の増減を47都道府県で比べました。農家はすべての県で大きく減りましたが、産出額は多くの県で増え、減り方との関係ははっきりしません。",
  finding: (r) => `販売農家が大きく減った県ほど農業産出額が減った、とは言えない (相関係数${n(r.correlation, 2)}、95%の幅${n(r.interval.low, 2)}〜${n(r.interval.high, 2)})。減り方が大きい区分でも産出額の中央値は${signed(r.groups[0].medianY, 2)}%だった。`,
  caveats: ["産出額は金額なので、価格の上昇で増えることがある。量の変化ではない。", "販売農家は一定の規模以上の農家で、法人の経営体は含まない。"],
  lead: (r) => `**農家が大きく減っても、産出額が同じように減ったわけではありません。** 2009年から2019年の10年で、販売農家はすべての県で2割を超える規模で減りました。一方、農業産出額の増減率の中央値は${signed(r.medianY, 2)}%で、増えた県のほうが多くなっています。

農家の減り方と産出額の増減の相関係数は${n(r.correlation, 2)}で、幅は${n(r.interval.low, 2)}から${n(r.interval.high, 2)}です。ゼロをまたぐため、はっきりした関係があるとは言えません。`,
  reading: (r) => `農家が大きく減った区分の産出額は${signed(r.groups[0].medianY, 2)}%、減り方が小さい区分は${signed(r.groups[2].medianY, 2)}%でした。

広島県や岩手県は農家が4割前後減っても産出額が1割以上増えました。畜産や大規模な経営に生産が集まれば、戸数が減っても金額は増えます。一方、東京都や神奈川県、佐賀県は産出額が1割ほど減っています。作る品目と価格の動きが県で違うことが背景にあると考えられますが、この比較では確かめていません。`,
  method: `販売農家は農林業センサスの販売農家数で、2019年は農林業センサス (2020年2月の調査) に基づく値です。農業産出額は生産農業所得統計の値で、2019年と2009年を比べました。`,
  limits: ["産出額は価格の影響を含みます。2009年と2019年では米や畜産の価格が違います。", "法人化で販売農家から外れた経営は、農家数の減少に含まれます。", "県の合計の比較で、産地ごとの集約の進み方は分かりません。"],
  data: `販売農家数は農林水産省の農林業センサス、産出額は農林水産省の生産農業所得統計の値です。どちらも2009年と2019年の調査を使い、同じ10年の幅でそろえています。`,
  closing: "県ごとの産出額と農家数は次のページで確かめられます。",
  measurement: "生産の規模は産出額 (金額) で測った。数量や耕地面積は使っていない。",
  figure: { name: "farm-decline-output-change-bars", title: "農家の減り方と産出額の変化", reads: "農家が大きく減った区分でも産出額の中央値は増えている", meta: "農業産出額の増減率の中央値（%）・2009年から2019年", source: "農林業センサス・生産農業所得統計", transform: "販売農家の増減率で47都道府県を3区分し、区分ごとの農業産出額の増減率の中央値を計算する", displaySources: [{ label: "農林業センサス" }, { label: "生産農業所得統計" }] },
});
