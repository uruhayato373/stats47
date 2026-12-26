import { DEFS } from "./defs";
import { bootstrapCorrelation, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.brigade,
  key: "volunteer-firefighters-working-age", issue: "issue:C12-2", slug: "volunteer-firefighters-working-age-decline",
  question: "働き手の世代が大きく減った県ほど、消防団員も減ったのか",
  typeReason: "消防団の担い手の減少を、15〜64歳人口の減少と県ごとに並べて比べる",
  questionTerms: ["消防団員", "減った"],
  words: { area: "都道府県", x: "15〜64歳人口の増減率", y: "消防団員の増減率", xUnit: "%", yUnit: "%", high: "働き手の減り方が小さい県", low: "減り方が大きい県" },
  groupLabels: ["大きく減った", "中くらい", "減り方が小さい"], digits: 2,
  /** 東京都を除いた相関と、その 95% の幅 */
  extra(_data, _size, pairs: Pair[]) {
    const rest = pairs.filter((p) => p.code !== "13000");
    const moreDown = pairs.filter((p) => p.y < p.x).map((p) => ({ name: p.name, working: Number(p.x.toFixed(2)), members: Number(p.y.toFixed(2)) }));
    return { moreDownCount: moreDown.length, moreDown, restInterval: bootstrapCorrelation(rest.map((p) => p.x), rest.map((p) => p.y)) };
  },
  alt: (r: any) => `全都道府県の相関は${n(r.correlation, 2)}（95%の幅${n(r.interval.low, 2)}〜${n(r.interval.high, 2)}）ですが、東京都の1件を除くと${n(r.correlationExcluded, 2)}（${n(r.restInterval.low, 2)}〜${n(r.restInterval.high, 2)}）になり、幅がゼロをまたがなくなります。人口の規模の影響を引くと${n(r.partialLogSize, 2)}です。「はっきり言えない」という答えは東京都の1件に左右されます。東京都を外してよい理由はこの比較からは決められないため、両方の値を示します。`,
  claims: (r: any) => [[`東京都を除いた相関は${n(r.correlationExcluded, 2)}。`, "correlationExcluded"], [`人口を引いた相関は${n(r.partialLogSize, 2)}。`, "partialLogSize"]],
  links: [["/themes/safety", "安全のテーマ"], ["/ranking/volunteer-firefighters", "消防団員数のランキング"]],
  sourceLinks: [["/ranking/volunteer-firefighters", "消防団員数を県別に見る"], ["/ranking/total-population", "人口を県別に見る"]],
  title: "働き手が大きく減った県ほど、消防団員も減ったのか", seoTitle: "消防団員の減少は人口減が原因？15〜64歳の増減と県別に比較",
  description: () => "2010年から2020年の消防団員の増減と15〜64歳人口の増減を47都道府県で比べました。団員は多くの県で減りましたが、働き手の減り方との対応は、東京都を含むかどうかで見え方が変わります。",
  finding: (r: any) => `働き手の世代が大きく減った県ほど消防団員が大きく減ったかは、東京都を含むかで変わる (全県の相関係数${n(r.correlation, 2)}は幅が${n(r.interval.low, 2)}〜${n(r.interval.high, 2)}でゼロをまたぎ、東京都を除くと${n(r.correlationExcluded, 2)})。団員の増減率の中央値は${signed(r.medianY, 2)}%で、15〜64歳人口の${signed(r.medianX, 2)}%より小さい減り方だった。`,
  caveats: ["消防団員の数には機能別団員などの制度の違いが含まれる。", "15〜64歳の人口は市区町村の国勢調査の値を県に合計した値である。"],
  lead: (r: any) => `**消防団員は多くの県で減りました。働き手の減り方との関係は、東京都を含むかどうかで見え方が変わります。** 2010年から2020年の増減率の相関係数は、47都道府県では${n(r.correlation, 2)}（95%の幅はゼロをまたぐ）、東京都を除くと${n(r.correlationExcluded, 2)}です。団員の中央値は${signed(r.medianY, 2)}%、15〜64歳人口は${signed(r.medianX, 2)}%でした。

消防団は、仕事を持つ住民が火事や水害のときに出動する地域の組織です。担い手の年代が減れば団員も減りそうですが、減り方がそのまま重なるとは限りません。`,
  reading: (r) => `働き手が大きく減った区分の団員の増減率は${signed(r.groups[0].medianY, 2)}%、減り方が小さい区分は${signed(r.groups[2].medianY, 2)}%でした。区分の順には並びますが、全県の相関の幅はゼロをまたぎます（次の節）。

働き手が2割近く減っても、団員の減り方が3%ほどにとどまる県があります。鹿児島県や高知県、徳島県がその例です。一方、宮城県や静岡県のように、働き手の減り方が1割ほどでも団員が1割以上減った県もあります。勧誘の取り組みや団の定数の見直し、仕事の形の違いが関わると考えられますが、この比較では確かめていません。`,
  method: `消防団員の数は総務省消防庁の消防の統計の県別の値で、2010年と2020年を比べました。15〜64歳の人口は2010年と2020年の国勢調査の市区町村の値を県ごとに合計しています。`,
  limits: ["団員の数は、実際に出動できる人数とは一致しません。", "会社員の団員が増えると、昼間に出動できる人が減るなど、数に表れない変化があります。", "2010年の後に東日本大震災があり、被災地の団員数には別の事情が含まれます。"],
  data: `消防団員は総務省消防庁の統計、人口は総務省の国勢調査の値です。`,
  closing: "県ごとの団員数は次のランキングで確かめられます。地域の消防団の定員や活動は、市町村の公式の案内でも確認できます。",
  measurement: "担い手の供給は15〜64歳の人口で、地域の消防の体制は団員数で測った。",
  figure: { name: "working-age-volunteer-change-bars", title: "働き手の増減と消防団員の増減", reads: "働き手が大きく減った区分の団員の減り方がやや大きいが区分の差は小さい", meta: "消防団員の増減率の中央値（%）・2010年から2020年", source: "消防の統計・国勢調査", transform: "15〜64歳人口の増減率で47都道府県を3区分し、区分ごとの消防団員の増減率の中央値を計算する", displaySources: [{ label: "消防防災の統計" }, { label: "国勢調査", surveyId: "census" }] },
});
