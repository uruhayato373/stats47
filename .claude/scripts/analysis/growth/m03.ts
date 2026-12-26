import { DEFS } from "./defs";
import { at, load, partial, round, type Obs, type Pair } from "./lib";
import { n } from "./md";
import { relationAnalysis } from "./relation";

let extraData: { area: Map<string, Obs>; orders: Map<string, Obs>; pop: Map<string, Obs> };

export default relationAnalysis({
  ...DEFS.m03,
  async prepare() {
    extraData = { area: await load("habitable-area"), orders: await load("public-construction-contract-amount"), pop: await load("total-population") };
  },
  /** 可住地の人口密度 (人口÷可住地面積) の影響を引いた相関。請負額の年を 2020 と 2022 で比べる */
  extra(_data, _size, pairs: Pair[]) {
    const { area, orders, pop } = extraData;
    const year = Math.max(...Object.keys(area.get("13000")!.byYear).map(Number).filter((y) => y <= 2022));
    const density = pairs.map((p) => Math.log(at(pop, p.code, 2020)! / at(area, p.code, year)!));
    const y2022 = pairs.map((p) => (at(orders, p.code, 2022)! / at(pop, p.code, 2022)!) * 100);
    const x = pairs.map((p) => p.x);
    return { densityPartial2020: round(partial(x, pairs.map((p) => p.y), density), 2), densityPartial2022: round(partial(x, y2022, density), 2) };
  },
  alt: (r: any) => `請負額は人がまばらな県ほど1人当たりで大きくなります。可住地の人口密度の影響を引くと、2020年の相関は${n(r.densityPartial2020, 2)}に下がります。請負額を2022年の値に替えて同じように引くと${n(r.densityPartial2022, 2)}で、関係は弱くなります。`,
  claims: (r: any) => [[`可住地の人口密度を引いた相関は${n(r.densityPartial2020, 2)}。`, "densityPartial2020"], [`2022年の請負額では${n(r.densityPartial2022, 2)}。`, "densityPartial2022"]],
  key: "construction-workers-public-works", issue: "issue:M03", slug: "construction-workers-public-works-contracts",
  question: "建設業で働く人が多い県は公共工事も多いのか",
  typeReason: "問いの台帳 M03 に答える。建設業の就業者の割合と1人当たりの公共工事の請負額を県で比べる",
  questionTerms: ["建設業で働く人", "公共工事"],
  words: { area: "都道府県", x: "人口千人当たりの建設業で働く人", y: "1人当たりの公共工事の請負額", xUnit: "人", yUnit: "万円", high: "建設業が多い県", low: "建設業が少ない県" },
  groupLabels: ["少ない", "中くらい", "多い"], digits: 2,
  links: [["/themes/local-economy", "地域経済のテーマ"], ["/ranking/construction-employed-residents", "建設業の就業者のランキング"]],
  sourceLinks: [["/ranking/public-construction-contract-amount", "公共工事の請負額を県別に見る"], ["/ranking/construction-employed-residents", "建設業の就業者を県別に見る"]],
  title: "建設業で働く人が多い県は、公共工事も多いのか", seoTitle: "建設業の就業者が多い県は公共工事も多い？2020年の47都道府県",
  description: () => "2020年の人口千人当たりの建設業就業者と、1人当たりの公共工事の請負額を47都道府県で比べました。多い県ほど請負額も多い傾向がありますが、どちらが先かは分かりません。",
  finding: (r) => `建設業で働く人の割合が大きい県ほど、1人当たりの公共工事の請負額も多い (相関係数${n(r.correlation, 2)}、区分の中央値は${n(r.groups[0].medianY, 2)}万円と${n(r.groups[2].medianY, 2)}万円)。`,
  caveats: ["同じ年の比較なので、工事が多いから建設業の人が増えたのか、建設業の会社が多い県に工事が回るのかは分からない。", "公共工事の請負額は大型工事の有無で年ごとに大きく動く。"],
  lead: (r) => `**建設業で働く人が多い県は、公共工事も多い傾向があります。** 2020年の47都道府県で、人口千人当たりの建設業就業者と、人口1人当たりの公共工事の請負額を比べると、相関係数は${n(r.correlation, 2)}でした。東京都を除いても${n(r.correlationExcluded, 2)}で、ほぼ変わりません。

公共工事は道路や河川、公共の建物などを国や自治体が発注するもので、請負額は面積や災害の有無、過去に整備した施設の量で変わります。人口の少ない県は、1人当たりで見ると大きくなりやすい指標です。建設業の就業者も人口の少ない県で割合が高い傾向があるため、両方が同じ理由で大きくなっている可能性を確かめる必要があります。`,
  reading: (r) => `建設業の就業者が少ない区分の請負額の中央値は${n(r.groups[0].medianY, 2)}万円、多い区分は${n(r.groups[2].medianY, 2)}万円でした。人口の規模の影響を引いた相関は${n(r.partialLogSize, 2)}で、規模をそろえても傾向は残りますが、人の住む密度をそろえると弱まります（次の節）。

ただし、建設業で働く人が多い割に請負額が多くない県もあります。山口県や石川県は就業者の割合が高い側ですが、請負額は中央値を下回りました。建設業の仕事には民間の住宅や工場の工事も含まれます。公共工事の量だけで建設業の雇用を説明できるわけではありません。`,
  method: `建設業で働く人は国勢調査の就業者のうち建設業の人数を、住んでいる県で数えた値です。公共工事は公共工事前払金保証統計の請負額で、工事の場所で数えます。どちらも2020年の値で、人口で割って千人当たりと1人当たりにしました。`,
  limits: ["就業者は住んでいる県、工事は工事の場所で数えます。県をまたぐ現場があると一致しません。", "請負額は前払金保証を使う工事が中心で、すべての公共工事ではありません。", "1年の値は大型事業や災害復旧で大きく動きます。複数年で平均すると順位は変わり得ます。"],
  data: `建設業の就業者は総務省の国勢調査、公共工事の請負額は公共工事前払金保証統計の値です。人口は同じ年の総人口を使いました。比較は都道府県の合計に基づくもので、市町村ごとの事情や、どの種類の工事が多いかは読み取れません。`,
  closing: "元の指標は次のページで県ごとに確かめられます。",
  measurement: "建設業の多さは住所地の就業者数、公共工事は前払金保証の請負額で測った。",
  figure: { name: "construction-share-public-works-bars", title: "建設業の割合と公共工事", reads: "建設業の就業者が多い区分ほど1人当たりの請負額の中央値が大きい", meta: "1人当たり請負額の中央値（万円）・2020年", source: "国勢調査・公共工事前払金保証統計", transform: "人口千人当たりの建設業就業者で3区分し、区分ごとの1人当たり公共工事請負額の中央値を計算する", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "公共工事前払金保証統計" }] },
});
