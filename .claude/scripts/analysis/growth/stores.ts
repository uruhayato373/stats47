import { DEFS } from "./defs";
import { at, median, pearson, round, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

export default relationAnalysis({
  ...DEFS.stores,
  key: "population-food-stores", issue: "issue:H09-2", slug: "population-decline-food-store-closures",
  question: "人口が減った町ほど、食料品の店も大きく減ったのか",
  typeReason: "市区町村の人口の増減と飲食料品の店の増減を比べる",
  questionTerms: ["人口が減った町", "食料品の店"],
  words: { area: "市区町村", x: "人口の増減率", y: "食料品の店の増減率", xUnit: "%", yUnit: "%", high: "人口が保たれた町", low: "人口が大きく減った町" },
  groupLabels: ["大きく減った", "中くらい", "保たれた"], digits: 2,
  /** 1 店当たりの人口でなく人口 1 人当たりの店の増減と人口の増減の相関と、除く店数の線を変えた相関 */
  extra(data, size, pairs: Pair[]) {
    const pop = data.get("pop")!, stores = data.get("stores")!;
    const perCapita = (code: string) => ((at(stores, code, 2021)! / at(pop, code, 2020)!) / (at(stores, code, 2009)! / at(pop, code, 2010)!) - 1) * 100;
    const change = (code: string) => (at(pop, code, 2020)! / at(pop, code, 2010)! - 1) * 100;
    const cuts = [1, 5, 10, 20, 30, 50].map((cut) => {
      const codes = [...size.keys()].filter((c) => (at(stores, c, 2009) ?? 0) >= cut && at(stores, c, 2021) !== null && at(pop, c, 2010) && at(pop, c, 2020));
      const storeChange = codes.map((c) => (at(stores, c, 2021)! / at(stores, c, 2009)! - 1) * 100);
      return { cut, r: round(pearson(codes.map(change), storeChange), 2), perCapita: round(pearson(codes.map(change), codes.map(perCapita)), 2) };
    });
    const range = (v: number[]) => ({ low: Math.min(...v), high: Math.max(...v) });
    const byX = [...pairs].sort((a, b) => a.x - b.x || a.code.localeCompare(b.code)), third = Math.round(byX.length / 3);
    const bothRows = [byX.slice(0, third), byX.slice(third, byX.length - third), byX.slice(byX.length - third)].map((g, i) => ({ label: ["大きく減った", "中くらい", "保たれた"][i], stores: round(median(g.map((p) => p.y)), 1), perCapita: round(median(g.map((p) => perCapita(p.code))), 1), pop: round(median(g.map((p) => p.x)), 1) }));
    return { bothRows, perCapitaAll: round(median(pairs.map((p) => perCapita(p.code))), 1), perCapitaMain: round(pearson(pairs.map((p) => p.x), pairs.map((p) => perCapita(p.code))), 2), cuts, cutMin: 1, cutMax: 50, storeRange: range(cuts.map((c) => c.r)), perCapitaRange: range(cuts.map((c) => c.perCapita)) };
  },
  alt: (r: any) => `店の数の代わりに人口1人当たりの店の数の増減を見ると、人口の増減との相関は${n(r.perCapitaMain, 2)}しかありません。除く町の線を2009年の${n(r.cutMin)}店から${n(r.cutMax)}店まで変えると、店の数の増減との相関は${n(r.storeRange.low, 2)}〜${n(r.storeRange.high, 2)}、1人当たりの店の増減との相関は${n(r.perCapitaRange.low, 2)}〜${n(r.perCapitaRange.high, 2)}です。人口が減った町で店が大きく減ったのは、住む人が減った分とおおむね対応していて、減った町だけが1人当たりの店を大きく失ったとは言えません。`,
  claims: (r: any) => [[`人口1人当たりの店の増減との相関は${n(r.perCapitaMain, 2)}。`, "perCapitaMain"], [`大きく減った区分の1人当たりの店の増減の中央値は${signed(r.bothRows[0].perCapita, 1)}%。`, "bothRows.0.perCapita"]],
  chart: { title: "店の数と1人当たりの店の増減", reads: "店の数は人口が大きく減った区分ほど減ったが、人口1人当たりの店はどの区分も同じくらい減った", rows: "bothRows", series: [{ label: "店の数", field: "stores" }, { label: "人口1人当たりの店", field: "perCapita" }], supports: ["bothRows.0.perCapita"], meta: "増減率の中央値（%）・2009年から2021年" },
  links: [["/themes/geographic-access", "身近な施設への行きやすさのテーマ"], ["/themes/population-dynamics", "人口の動きのテーマ"]],
  sourceLinks: [["/municipalities/ranking/food-store-count", "食料品の店の数を市区町村で見る"], ["/municipalities/ranking/total-population", "人口を市区町村で見る"]],
  title: "人口が減る町ほど食料品の店は減ったのか｜1人当たりの店の数も比べる", seoTitle: "人口が減った町ほど食料品店は減る？2009〜2021年の市区町村",
  description: () => "市区町村の人口の増減と飲食料品の店の数の増減を比べました。人口が減った町ほど店の数は大きく減りましたが、人口1人当たりの店の数で見ると人口の増減とほとんど関係がありません。",
  finding: (r: any) => `人口が減った町ほど食料品の店の数は大きく減っていた (相関係数${n(r.correlation, 2)}、区分の中央値は${signed(r.groups[0].medianY, 2)}%と${signed(r.groups[2].medianY, 2)}%) が、人口1人当たりの店の増減は人口の増減とほとんど関係がなく (相関係数${n(r.perCapitaMain, 2)})、店が人口が減った町だけが人口の減り方以上に店を失ったわけではない。`,
  caveats: ["店の数は事業所の数で、大型店に置き換わって床面積が増えた町も数は減る。", "調査の名称と方法は2009年と2021年で一部違う。"],
  lead: (r: any) => `**人口が減った町ほど食料品の店の数は大きく減りましたが、人口が減った町だけが人口の減り方以上に店を失ったわけではありません。** 2009年と2021年の飲食料品の店の数を比べると、全国の市区町村の中央値は${signed(r.medianY, 2)}%で、人口の増減率との相関係数は${n(r.correlation, 2)}でした。人口1人当たりの店の数の増減にすると、相関は${n(r.perCapitaMain, 2)}になります。

ただし、人口が保たれた町でも店は減っています。店が減る理由は人口だけではなく、大型のスーパーやドラッグストアへの集約、後継者のいない店の廃業、通信販売の広がりもあります。`,
  reading: (r) => `人口が大きく減った区分では店が${signed(r.groups[0].medianY, 2)}%、人口が保たれた区分では${signed(r.groups[2].medianY, 2)}%でした。人口の区分の人口の増減の中央値はそれぞれ${signed(r.groups[0].medianX, 2)}%と${signed(r.groups[2].medianX, 2)}%で、店の減り方は人口の減り方よりずっと大きくなっています。

熊本県南小国町や北海道富良野市のように、人口が減っても店があまり減らなかった町もあります。観光客の需要がある町では、住民の人口だけでは店の数が決まりません。`,
  method: `人口は2010年と2020年の国勢調査の総人口、店の数は経済センサスの飲食料品小売業の事業所数で、2009年と2021年を比べました。2009年の店が20未満の町は、1店の増減で割合が大きく動くので除いています。`,
  limits: ["事業所の数は店の大きさや品ぞろえを表しません。買い物のしやすさは別の分析が必要です。", "人口と店の調査の年は少しずれています。", "店が減ったから人口が減った、という逆の向きもあり得ます。"],
  data: `人口は総務省の国勢調査、事業所数は総務省・経済産業省の経済センサスの値です。政令指定都市は市の合計で数えています。`,
  closing: "町ごとの店の数と人口は次のランキングで確かめられます。",
  measurement: "買い物の場は飲食料品小売業の事業所数で測った。距離や売り場の広さは含まない。",
  figure: { name: "population-change-food-store-change-bars", title: "人口の増減と食料品の店の増減", reads: "人口が大きく減った区分ほど店の増減率の中央値が低く、保たれた区分でも減っている", meta: "食料品の店の増減率の中央値（%）・2009年から2021年", source: "経済センサス・国勢調査", transform: "人口の増減率で市区町村を3区分し、区分ごとの飲食料品小売業の事業所数の増減率の中央値を計算する", displaySources: [{ label: "経済センサス" }, { label: "国勢調査", surveyId: "census" }] },
});
