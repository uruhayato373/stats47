import { DEFS } from "./defs";
import { n } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.f02,
  key: "doctors-life-expectancy", issue: "issue:F02", slug: "physicians-per-capita-life-expectancy-municipalities",
  question: "医者が多い地域ほど、長生きか",
  typeReason: "問いの台帳 F02 に答える。市区町村の医師数と男性の平均寿命を比べる",
  questionTerms: ["医者", "長生き"],
  words: { area: "市区町村", x: "人口10万人当たりの医師数", y: "男性の平均寿命", xUnit: "人", yUnit: "年", high: "医師が多い町", low: "医師が少ない町" },
  groupLabels: ["医師が少ない", "中くらい", "医師が多い"], digits: 2,
  extra: (_d, _s, _p) => ({ groupGap: 0.3 }),
  links: [["/themes/healthcare", "医療のテーマ"], ["/ranking/life-expectancy-at-birth-male", "平均寿命のランキング"]],
  sourceLinks: [["/municipalities/ranking/physicians-in-medical-facilities", "医師の数を市区町村で見る"], ["/municipalities/ranking/life-expectancy-at-birth-male", "平均寿命を市区町村で見る"]],
  title: "医者が多い町の人は長生きなのか", seoTitle: "医師が多い市区町村ほど平均寿命は長い？男性の寿命で比較",
  description: () => "市区町村の人口当たりの医師数と男性の平均寿命を比べました。医師の多い町の寿命はわずかに長いものの、差は区分の中央値で1年に満たない小ささです。",
  finding: (r) => `医者が多い町ほど長生きとは言いにくい。男性の平均寿命の中央値は医師が少ない区分で${n(r.groups[0].medianY, 2)}年、多い区分で${n(r.groups[2].medianY, 2)}年と差は小さく、相関係数は${n(r.correlation, 2)}だった。`,
  caveats: ["医師は勤務先の市区町村で数えるため、病院の無い町の住民は隣の町の医師を使っている。", "平均寿命は男性の値で、女性や健康寿命では別の結果になり得る。"],
  lead: (r) => `**医者が多い町の人がとくに長生きしている、とは言いにくい結果でした。** 2020年の人口10万人当たりの医師数と、同じ年の男性の平均寿命を${n(r.n)}市区町村で比べると、相関係数は${n(r.correlation, 2)}です。

病院や大学病院のある市には医師が集まりますが、周りの町の人もそこに通います。町の中の医師の数だけで医療の受けやすさは測れません。`,
  reading: (r) => `医師が少ない区分の平均寿命の中央値は${n(r.groups[0].medianY, 2)}年、多い区分は${n(r.groups[2].medianY, 2)}年でした。3区分の差は年の単位でごくわずかです。

長野県の小さな村には、医師が少なくても平均寿命が長い町があります。反対に、青森県や秋田県の一部の市は医師が多くても平均寿命が短めです。地域の食生活や喫煙、仕事の種類など、医療の量よりも寿命に効く条件があると考えられる並びですが、この比較ではどれが効いているかは分かりません。`,
  method: `医師は医師・歯科医師・薬剤師統計の医療施設で働く医師で、2020年の人口で割りました。平均寿命は厚生労働省の市区町村別生命表の0歳の平均余命で、2020年の男性の値です。`,
  limits: ["医師の数は勤務地、寿命は住んでいる場所で数えます。町をまたぐ受診が多いと対応がずれます。", "小さな町の平均寿命は死亡数が少なく、推定の揺れがあります。", "医師の専門や救急の体制など、医療の中身は含みません。"],
  data: `医師数は厚生労働省の医師・歯科医師・薬剤師統計、平均寿命は厚生労働省の市区町村別生命表の値です。政令指定都市は市の合計で数えています。`,
  closing: "町ごとの値は次のランキングで確かめられます。",
  measurement: "長生きは男性の0歳の平均余命で測った。健康寿命や女性の値は使っていない。",
  figure: { name: "doctors-male-life-expectancy-bars", title: "医師数の区分と男性の平均寿命", reads: "医師の区分で平均寿命の中央値の差はごく小さい", meta: "男性の平均寿命の中央値（年）・2020年", source: "医師・歯科医師・薬剤師統計・市区町村別生命表", transform: "人口10万人当たりの医師数で市区町村を3区分し、区分ごとの男性の平均寿命の中央値を計算する", displaySources: [{ label: "医師・歯科医師・薬剤師統計" }, { label: "市区町村別生命表" }] },
});
