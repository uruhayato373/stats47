import { DEFS } from "./defs";
import type { Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.family,
  key: "family-moves-together", issue: "issue:B08-2", slug: "thirties-children-migration-municipalities",
  question: "30代が転入する町には、子どもも一緒に転入しているのか",
  typeReason: "子育て世代の移動が家族で起きているかを町ごとの30代と0〜14歳の移動で確かめる",
  questionTerms: ["30代", "子ども"],
  words: { area: "市区町村", x: "30代の転入超過率", y: "0〜14歳の転入超過率", xUnit: "‰", yUnit: "‰", high: "30代が多く入る町", low: "30代が出ていく町" },
  groupLabels: ["出ていく", "中くらい", "入ってくる"], digits: 2,
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/municipalities/ranking/net-migration-aged-30s", "30代の転入超過の市区町村ランキング"]],
  sourceLinks: [["/municipalities/ranking/net-migration-aged-30s", "30代の転入超過を市区町村で見る"], ["/municipalities/ranking/net-migration-aged-0-14", "0〜14歳の転入超過を市区町村で見る"]],
  title: "30代が移る町に、子どもも移っているのか", seoTitle: "30代が転入する町は子どもも増える？市区町村の年齢別の移動で確認",
  description: () => "2020〜2022年の30代と0〜14歳の転入超過を市区町村で比べました。30代が多く入る町には子どもも入る傾向が強く、家族での移動が見えます。",
  /** 30代と子どもの向きが分かれる町。30代の移動が大きい順 */
  extra(_data, _size, pairs: Pair[]) {
    const pick = (test: (p: Pair) => boolean) => [...pairs].filter(test).sort((a, b) => Math.abs(b.x * b.y) - Math.abs(a.x * a.y)).slice(0, 3).map((p) => ({ name: p.name, thirty: Number(p.x.toFixed(2)), child: Number(p.y.toFixed(2)) }));
    return { minPop: 5000, onlyThirty: pick((p) => p.x > 0 && p.y < 0 && p.size >= 10000), onlyChild: pick((p) => p.x < 0 && p.y > 0 && p.size >= 10000) };
  },
  finding: (r) => `30代が転入超過の町では、子どもも転入超過になる傾向が強い (相関係数${n(r.correlation, 2)}、区分の中央値は${signed(r.groups[0].medianY, 2)}‰と${signed(r.groups[2].medianY, 2)}‰)。`,
  caveats: ["30代と0〜14歳が同じ世帯で移ったかは統計からは分からない。", "2020〜2022年は感染症の影響で移動の向きが変わった時期である。"],
  lead: (r) => `**30代が多く入る町には、子どもも多く入っています。** 2020〜2022年の住民の移動を市区町村ごとに比べると、30代の転入超過率と0〜14歳の転入超過率の相関係数は${n(r.correlation, 2)}でした。

20代の移動は進学や就職が中心で、1人で動く人が多くなります。30代は子どもを持つ人が増える年代です。町に家族が移ってくるかを見るには、30代と子どもの移動を一緒に見ると分かりやすくなります。`,
  reading: (r) => `30代が出ていく区分の子どもの転入超過率は${signed(r.groups[0].medianY, 2)}‰、入ってくる区分は${signed(r.groups[2].medianY, 2)}‰でした。‰は人口千人当たりの人数です。区分の順に、子どもの移動も同じ向きに変わります。

それでも、30代が入るのに子どもが出ていく町もあります。人口1万人以上で向きが分かれた町を、移動の大きい順に挙げます。30代は入るのに子どもは出た町は、${(r as any).onlyThirty.map((c: any) => `${c.name}（30代${signed(c.thirty, 2)}‰、子ども${signed(c.child, 2)}‰）`).join("、")}です。反対に30代は出るのに子どもは入った町は、${(r as any).onlyChild.map((c: any) => `${c.name}（30代${signed(c.thirty, 2)}‰、子ども${signed(c.child, 2)}‰）`).join("、")}です。向きが分かれる理由は、この値からは分かりません。移住の受け入れを考えるときは、年代ごとの移動を分けて見る必要があります。`,
  method: `住民基本台帳人口移動報告の30代と0〜14歳の転入超過を2020〜2022年の3年分足し、2020年の国勢調査の人口で割りました。小さな町は値が大きく揺れるので、人口の少ない町村は除いています。`,
  limits: ["同じ世帯の移動かは分かりません。親子が別の年に移る場合もあります。", "転入超過は出入りの差で、入れ替わりの多さは分かりません。", "移った理由 (住宅、仕事、子育ての支援) はこの値では分けられません。"],
  data: `移動は総務省の住民基本台帳人口移動報告、人口は国勢調査の値です。政令指定都市は市の合計で数えています。`,
  closing: "町ごとの年代別の移動は次のランキングで確かめられます。住み替えを考えるときは、保育所の空きや通勤の時間も町の公式情報で確認してください。",
  measurement: "家族の移動は30代と0〜14歳の転入超過で代わりに測った。",
  figure: { name: "thirties-children-migration-bars", title: "30代の移動と子どもの移動", reads: "30代が入る区分ほど子どもの転入超過率の中央値が高い", meta: "0〜14歳の転入超過率の中央値（‰）・2020〜2022年", source: "住民基本台帳人口移動報告", transform: "30代の転入超過率で市区町村を3区分し、区分ごとの0〜14歳の転入超過率の中央値を計算する", displaySources: [{ label: "住民基本台帳人口移動報告" }] },
});
