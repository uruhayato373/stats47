import { DEFS } from "./defs";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.h081,
  key: "furusato-resident-income", issue: "issue:H08-1", slug: "furusato-donation-resident-income-change",
  question: "ふるさと納税が多い町は住民の所得も増えるのか",
  typeReason: "問いの台帳 H08-1 に答える。受入額の多い町と少ない町で住民の課税対象所得の伸びを比べる",
  questionTerms: ["ふるさと納税", "所得"],
  words: { area: "市区町村", x: "1人当たりのふるさと納税の受入額", y: "納税者1人当たり所得の増減率", xUnit: "万円", yUnit: "%", high: "受入が多い町", low: "受入が少ない町" },
  groupLabels: ["受入が少ない", "中くらい", "受入が多い"], digits: 2,
  links: [["/themes/local-finance", "地方財政のテーマ"], ["/municipalities/ranking/per-taxpayer-taxable-income", "課税対象所得の市区町村ランキング"]],
  sourceLinks: [["/municipalities/ranking/furusato-donation-amount-city", "ふるさと納税の受入額を市区町村で見る"], ["/municipalities/ranking/per-taxpayer-taxable-income", "課税対象所得を市区町村で見る"]],
  title: "ふるさと納税の受入が多い町は住民の所得も伸びたのか｜1,740市区町村", seoTitle: "ふるさと納税の多い町は住民の所得も増える？市区町村で比較",
  description: () => "2018〜2020年度のふるさと納税の受入額と、2017年から2024年の住民の所得の伸びを市区町村で比べました。受入の多い町ほど所得が伸びた、という関係は見えません。",
  finding: (r) => `ふるさと納税が多い町ほど住民の所得が大きく増えた、とは言えない (相関係数${n(r.correlation, 2)}、区分の中央値は${signed(r.groups[0].medianY, 2)}%と${signed(r.groups[2].medianY, 2)}%)。`,
  caveats: ["受入額は自治体の収入で、住民の所得には直接入らない。返礼品の事業者の所得は住民の平均に一部しか現れない。", "所得の伸びは全国の賃金の上昇や年金の増減でも動く。"],
  lead: (r) => `**ふるさと納税の受入が多い町で、住民の所得がとくに伸びたわけではありません。** 2018〜2020年度の受入額を人口で割り、2017年度から2024年度の納税者1人当たり所得の増減率と比べると、相関係数は${n(r.correlation, 2)}でした。

ふるさと納税で寄附を集める町では、返礼品を作る事業者の売上が増えます。その効果が町の人の所得にまで広がるなら、受入の多い町ほど所得が伸びるはずです。ここでは受入の時期より後の所得を使って確かめました。`,
  reading: (r) => `受入が少ない区分の所得の伸びは${signed(r.groups[0].medianY, 2)}%、多い区分は${signed(r.groups[2].medianY, 2)}%でした。区分の差は小さく、順位の相関も${n(r.rankCorrelation, 2)}にとどまります。

ただし弱い偏りはあります。所得の伸びが全市区町村の中央値を上回る町の割合は、受入が少ない区分で${n(r.groups[0].shareAbove, 1)}%、多い区分で${n(r.groups[2].shareAbove, 1)}%でした。割合には差がありますが、区分の中央値の伸びの差は小さいままです。

町の小ささによる揺れも大きく、人口の少ない町では所得の伸びが一部の人の収入で大きく振れます。北海道猿払村や福島県の一部の町村のように、受入が多くても所得が下がった町もあります。漁業の漁獲や災害後の状況など、所得を動かす別の要因があるためです。`,
  claims: (r) => [[`中央値を上回る町は受入が少ない区分で${n(r.groups[0].shareAbove, 1)}%。`, "groups.0.shareAbove"], [`受入が多い区分では${n(r.groups[2].shareAbove, 1)}%。`, "groups.2.shareAbove"]],
  method: `受入額は総務省のふるさと納税の現況調査の2018〜2020年度の平均で、2020年の人口で割って万円にしました。所得は市町村税課税状況の課税対象所得を納税義務者数で割った値で、2024年度と2017年度を比べています。`,
  limits: ["受入が多くても、返礼品の事業者が町の外の会社なら住民の所得には現れにくくなります。", "所得は納税者の平均で、町の中の一部の事業者の伸びは平均に埋もれます。", "寄附の受入と所得の伸びの順序以外の条件は、そろえていません。"],
  data: `受入額は総務省、課税対象所得は市町村税課税状況等の調をもとにした値です。ふるさと納税の受入額には募集や返礼の経費も含まれ、町に残る額とは違います。`,
  closing: "町ごとの受入額と所得は次のランキングで確かめられます。",
  measurement: "町の経済への効果は住民の所得で代わりに測った。事業者の売上や雇用は測っていない。",
  figure: { name: "furusato-income-change-bars", title: "受入額の区分と所得の伸び", reads: "受入の区分で所得の伸びの中央値はほぼ同じ", meta: "所得の増減率の中央値（%）・{n}市区町村", source: "ふるさと納税の現況調査・市町村税課税状況等の調", transform: "1人当たりの受入額 (2018〜2020年度の平均) で市区町村を3区分し、区分ごとの納税者1人当たり所得の増減率 (2017→2024年度) の中央値を計算する", displaySources: [{ label: "ふるさと納税の現況調査" }, { label: "市町村税課税状況等の調" }] },
});
