import { DEFS } from "./defs";
import { n } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.b13,
  key: "foreign-residents-vacancy", issue: "issue:B13", parked: "外国人の住宅形態が足りず、人口の増減をそろえると関係が残らない", slug: "foreign-residents-vacant-housing-municipalities",
  question: "外国人が多い町は空き家が少なくなるのか",
  typeReason: "問いの台帳 B13 に答える。市区町村の外国人の割合と空き家率を比べる",
  questionTerms: ["外国人", "空き家"],
  words: { area: "市区町村", x: "人口千人当たりの外国人", y: "空き家率", xUnit: "人", yUnit: "%", high: "外国人が多い町", low: "外国人が少ない町" },
  groupLabels: ["少ない", "中くらい", "多い"], digits: 2,
  links: [["/themes/foreign-residents", "外国人住民のテーマ"], ["/blog/vacant-houses-population-decline", "人口が減った町と空き家の分析"]],
  sourceLinks: [["/municipalities/ranking/vacant-housing-ratio", "空き家率を市区町村で見る"], ["/ranking/foreign-resident-count-per-100k", "外国人の人口を県別に見る"]],
  title: "外国人が多い町は空き家が少ないのか", seoTitle: "外国人が多い市区町村は空き家率が低い？約1,000の町で比較",
  description: () => "市区町村の外国人の割合と空き家率を比べました。外国人が多い町は空き家率がやや低いものの、関係は弱く、反対の町も数多くあります。",
  finding: (r) => `外国人が多い町は空き家率がやや低い (区分の中央値は${n(r.groups[0].medianY, 2)}%と${n(r.groups[2].medianY, 2)}%) が、相関係数は${n(r.correlation, 2)}と弱く、外国人が空き家を減らすとは言えない。`,
  caveats: ["空き家率の調査は人口の少ない町村の多くが対象外で、値のある町は市部に偏る。", "外国人が多い町は仕事のある町や都市部で、住宅の需要がもともと強い。"],
  lead: (r) => `**外国人が多い町は空き家率がやや低いものの、その差は小さいものでした。** 空き家率と外国人の人口がそろう${n(r.n)}市区町村で比べると、相関係数は${n(r.correlation, 2)}です。

外国人が増えると空き家が埋まるのではないか、という見方があります。ただし外国人が多く住むのは、工場や大学があって仕事のある町、あるいは大都市の周辺です。そうした町はもともと住宅の需要があり、空き家が少なくて当然かもしれません。`,
  reading: (r) => `外国人が少ない区分の空き家率は${n(r.groups[0].medianY, 2)}%、多い区分は${n(r.groups[2].medianY, 2)}%でした。人口の規模の影響を引くと相関は${n(r.partialLogSize, 2)}まで小さくなります。町の大きさが違うことで見えていた部分がある、ということです。

別荘地や保養地は外国人の割合が高くても空き家率が高くなります。住んでいない住宅が多い町では、誰が住んでいるかより建物の使われ方が空き家率を決めます。`,
  method: `外国人は2020年の国勢調査の人口10万人当たりの外国人数を千人当たりに直しました。空き家率は2023年の住宅・土地統計調査の値で、賃貸用や売却用、別荘などの二次的住宅も含みます。`,
  limits: ["2時点の変化ではなく、ある時点の町と町の違いを比べています。外国人が増えた町で空き家が減ったかは分かりません。", "別荘などの二次的住宅を含む空き家率は、観光地で高くなります。", "値がそろわない町村は除いています。小さな町ほど除かれやすく、結果は全市区町村には広げられません。"],
  data: `外国人数は総務省の国勢調査、空き家率は総務省の住宅・土地統計調査の値です。政令指定都市は区ではなく市の合計で数えています。`,
  closing: "市区町村ごとの値は次のランキングで確かめられます。",
  measurement: "空き家率は賃貸用・売却用・二次的住宅を含む総住宅数に対する割合で測った。",
  figure: { name: "foreign-share-vacancy-bars", title: "外国人の割合と空き家率", reads: "外国人の多い区分は空き家率の中央値がやや低いが差は小さい", meta: "空き家率の中央値（%）・{n}市区町村", source: "国勢調査・住宅・土地統計調査", transform: "人口千人当たりの外国人数で市区町村を3区分し、区分ごとの空き家率の中央値を計算する", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "住宅・土地統計調査", surveyId: "housing-land-survey" }] },
});
