import { custom, type CustomResult } from "./custom";
import { at, estat, load, mean, pearson, round, spearman } from "./lib";
import { n } from "./md";

const PRODUCTS: Array<[string, string]> = [["120", "米"], ["210", "野菜"], ["220", "果実"], ["260", "畜産"]];
const CLIMATE_YEARS = Array.from({ length: 10 }, (_, i) => 2008 + i);
interface R extends CustomResult {
  year: number; climateFrom: number; climateTo: number;
  riceLand: number; riceTemp: number; riceSun: number; riceClimate: number; fruitSun: number; fruitTemp: number; vegTemp: number; liveTemp: number; liveLand: number;
  rows: Array<{ label: string; land: number; climate: number }>;
  detail: Array<{ product: string; paddy: number; temperature: number; sunshine: number; precipitation: number; strongestClimate: string }>;
}

export default custom<R>({
  key: "agriculture-climate-or-land", issue: "issue:M02", parked: "農業・漁業の産地の土地条件 (地形・土壌) が測れていない", slug: "agriculture-output-climate-or-land",
  question: "農業・漁業の産地は、気候と土地のどちらで決まるのか",
  typeReason: "問いの台帳 M02 のうち農業を扱う。品目ごとの産出額の割合が田の割合と気候のどちらに対応するかを比べる",
  questionTerms: ["気候", "土地"],
  metrics: [{ alias: "paddy", key: "cultivated-land-area-paddy", years: [2017] }, { alias: "farm", key: "cultivated-area", years: [2017] }, { alias: "temp", key: "average-temperature", years: CLIMATE_YEARS }, { alias: "sun", key: "annual-sunshine-duration", years: CLIMATE_YEARS }, { alias: "rain", key: "annual-precipitation", years: CLIMATE_YEARS }],
  sources: "農林水産省の生産農業所得統計の品目別の産出額構成比 (e-Stat 0003273643)、耕地面積統計、気象の観測値",
  links: [["/themes/agriculture-production", "農業生産のテーマ"], ["/ranking/agricultural-output", "農業産出額の県別ランキング"]],
  sourceLinks: [["/ranking/agricultural-output", "農業産出額を県別に見る"], ["/ranking/cultivated-area", "耕地面積を県別に見る"]],
  async run() {
    const shares = await estat({ statsDataId: "0003273643" });
    const paddy = await load("cultivated-land-area-paddy"), farm = await load("cultivated-area"), temp = await load("average-temperature"), sun = await load("annual-sunshine-duration"), rain = await load("annual-precipitation");
    const climate = (m: typeof temp, code: string) => {
      const v = CLIMATE_YEARS.map((y) => at(m, code, y)).filter((x): x is number => x !== null);
      if (v.length < 8) throw new Error(`気候の欠損が多い ${code}`);
      return mean(v);
    };
    const share = (code: string, item: string) => {
      const row = shares.find((r) => r["@area"] === code && r["@cat01"] === item && r["@time"].startsWith("2017"));
      const v = Number(row?.$);
      return Number.isFinite(v) ? v : 0;
    };
    const items = [...paddy.keys()].map((code) => ({
      code, name: paddy.get(code)!.name, paddy: (at(paddy, code, 2017)! / at(farm, code, 2017)!) * 100,
      temp: climate(temp, code), sun: climate(sun, code), rain: climate(rain, code),
      s: Object.fromEntries(PRODUCTS.map(([id]) => [id, share(code, id)])) as Record<string, number>,
    }));
    const corr = (id: string, f: (i: (typeof items)[number]) => number, xs = items) => pearson(xs.map(f), xs.map((i) => i.s[id]));
    const detail = PRODUCTS.map(([id, label]) => {
      const c = { "年平均気温": corr(id, (i) => i.temp), "日照時間": corr(id, (i) => i.sun), "降水量": corr(id, (i) => i.rain) };
      const strongest = Object.entries(c).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0][0];
      return { product: label, paddy: round(corr(id, (i) => i.paddy), 2), temperature: round(c["年平均気温"], 2), sunshine: round(c["日照時間"], 2), precipitation: round(c["降水量"], 2), strongestClimate: strongest };
    });
    const rows = detail.map((d) => ({ label: d.product, land: Math.abs(d.paddy), climate: Math.max(Math.abs(d.temperature), Math.abs(d.sunshine), Math.abs(d.precipitation)) }));
    const noHokkaido = items.filter((i) => i.code !== "01000");
    const byRice = [...items].sort((a, b) => b.s["120"] - a.s["120"]);
    return {
      n: items.length, year: 2017, climateFrom: CLIMATE_YEARS[0], climateTo: CLIMATE_YEARS[9],
      riceLand: detail[0].paddy, riceTemp: detail[0].temperature, riceSun: detail[0].sunshine, riceClimate: rows[0].climate, fruitSun: detail[2].sunshine, fruitTemp: detail[2].temperature, vegTemp: detail[1].temperature, liveTemp: detail[3].temperature, liveLand: detail[3].paddy,
      rows, detail,
      baseline: { riceShareMean: round(mean(items.map((i) => i.s["120"])), 1), paddyMean: round(mean(items.map((i) => i.paddy)), 1) },
      robustness: [
        { case: "米の割合と田の割合 (47県)", value: detail[0].paddy },
        { case: "米の割合と田の割合 (北海道を除く)", value: round(corr("120", (i) => i.paddy, noHokkaido), 2) },
        { case: "米の割合と田の割合 (順位の相関)", value: round(spearman(items.map((i) => i.paddy), items.map((i) => i.s["120"])), 2) },
      ],
      counter: byRice.filter((i) => i.paddy > 70 && i.s["120"] < 20).slice(0, 5).map((i) => ({ name: i.name, paddy: round(i.paddy, 0), rice: i.s["120"] })),
    };
  },
  finding: (r) => `米の産地は気候より土地の条件との結びつきが強い。米の産出額の割合は田の割合との相関係数が${n(r.riceLand, 2)}で、気候の3要素で最も強い日照時間との${n(r.riceSun, 2)}より大きい。野菜・果実・畜産は、どちらとの対応も米より弱い。`,
  caveats: ["土地の条件は耕地に占める田の割合だけで、傾斜や土壌は含まない。", "漁業の産地は扱っていない。"],
  claims: (r) => [[`米の割合と田の割合の相関は${n(r.riceLand, 2)}。`, "riceLand"], [`米の割合と日照時間の相関は${n(r.riceSun, 2)}。`, "riceSun"]],
  figure: { name: "product-land-climate-correlation-bars", template: "grouped-bar", title: "品目ごとの土地と気候との対応", reads: "米だけは田の割合との対応が目立って強く、他の品目はどちらとも弱い", scope: "prefecture", supports: ["riceLand"], alt: "米、野菜、果実、畜産の産出額の割合と、田の割合や気候との相関の強さ", meta: "相関係数の絶対値（気候は3つのうち最大）・47都道府県・2017年", source: "生産農業所得統計・耕地面積統計・気象観測", rows: "rows", category: "label", series: [{ label: "土地（田の割合）", field: "land" }, { label: "気候（最も強い要素）", field: "climate" }], unit: "相関係数", transform: "県ごとの品目の産出額の割合と、耕地に占める田の割合、10年平均の気温・日照時間・降水量との相関係数の絶対値を計算する", displaySources: [{ label: "生産農業所得統計" }, { label: "耕地及び作付面積統計" }] },
  views: (r) => ({
    question: `米の割合と田の割合の相関は${n(r.riceLand, 2)}。`,
    data: "品目別の産出額の構成比 (2017年)、耕地に占める田の割合 (2017年)、気温・日照・降水量の10年平均。",
    population: "47都道府県すべて。",
    robustness: `北海道を除くと${n(r.robustness[1].value, 2)}、順位の相関では${n(r.robustness[2].value, 2)}。`,
    measurement: "土地は田の割合、気候は県の代表地点の観測値。",
    baseline: `米の割合の平均は${n(r.baseline.riceShareMean, 1)}%、田の割合の平均は${n(r.baseline.paddyMean, 1)}%。`,
    counterexample: `田の割合が高いのに米の割合が低い県が${n(r.counter.length)}ある。`,
    limits: "田の割合は米作りのための土地改良の結果でもあり、どちらが先かは分からない。",
    figures: "品目ごとに土地と気候の対応の強さを読む。",
  }),
  title: "農業の産地は、気候と土地のどちらで決まるのか", seoTitle: "農業の産地は気候か土地か？米・野菜・果実・畜産を県で比較",
  description: (r) => `品目ごとの産出額の割合を、田の割合と気温・日照・降水量と比べました。米は田の割合との対応が強く、相関係数は${n(r.riceLand, 2)}です。他の品目はどちらとの対応も弱めです。`,
  lead: (r) => `**米の産地は、気候よりも土地の条件との結びつきが強く出ました。** 47都道府県で、農業産出額に占める米の割合と、耕地に占める田の割合の相関係数は${n(r.riceLand, 2)}でした。気候の要素の中で最も対応が強い日照時間でも${n(r.riceSun, 2)}でした。日照時間が短い県ほど米の割合が高いという向きです。

産地は気候で決まるという説明がよくされます。ここでは品目ごとに、土地を田の割合、気候を気温・日照時間・降水量の${r.climateFrom}〜${r.climateTo}年の平均で表して、どちらとの対応が強いかを比べました。`,
  figureHeading: "品目ごとに土地と気候を比べる",
  reading: (r) => `図は相関係数の大きさです。気候は3つの要素のうち最も大きい値を使っています。米は土地との対応が目立って大きくなりました。

果実と年平均気温の相関は${n(r.fruitTemp, 2)}、日照時間との相関は${n(r.fruitSun, 2)}です。野菜と気温は${n(r.vegTemp, 2)}、畜産と気温は${n(r.liveTemp, 2)}でした。果実は、りんごとみかんのように適した気温が違う品目をまとめているため、全体では気候との対応が見えにくくなっている可能性があります。畜産は、飼料を外から運んで育てられるため、田や気候の条件に左右されにくいと考えられます。\n\n「気候で決まる」という説明は、個々の作物では当てはまることがあります。一方で、県の農業を金額の構成で見ると、気温の高い低いだけでは並びを説明できません。大きな消費地に近いことや、産地づくりの歴史、担い手の数など、ここで扱っていない条件もあります。\n\nこのページの問いは漁業も含みますが、漁業の産地は海に面しているかどうかで大きく分かれ、田の割合のような土地の値では比べられません。そのため、ここでは農業だけを扱いました。漁業の産地を調べるには、海の条件を表す別の値が必要です。`,
  method: `産出額の構成比は生産農業所得統計の${2017}年の値です。田の割合は耕地面積のうち田の面積の割合で、同じ年の値を使いました。気候は社会・人口統計体系の県の値を10年で平均しました。品目ごとに47都道府県で相関係数を計算しています。\n\n相関係数は、2つの値がそろって動く度合いを表します。1か-1に近いほど結びつきが強く、0に近いほど関係が見えません。値が大きくても、片方がもう片方の原因であることを示すものではありません。`,
  robust: (r) => `北海道を除くと米の割合と田の割合の相関は${n(r.robustness[1].value, 2)}、順位の相関では${n(r.robustness[2].value, 2)}でした。特定の県を外したり、値の並びだけで比べたりしても、米と田の対応が強いという結果は変わりません。`,
  counter: (r) => r.counter.length ? `田の割合が高くても、米の割合が低い県があります。施設園芸や果樹など、米以外の金額が大きい県です。

${r.counter.slice(0, 4).map((c: any) => `- ${c.name}は田の割合が${n(c.paddy)}%で、米の割合は${n(c.rice, 1)}%です`).join("\n")}` : `田の割合が7割を超えて米の割合が2割を下回る県はありませんでした。`,
  limits: ["田の多さは、米作りのために水路や土地を整えてきた結果でもあります。土地が米を決めたのか、米作りが土地を変えたのかは分かりません。", "金額の構成なので、価格の高い品目の割合が大きく見えます。", "漁業の産地は、海の地形や海流など別の条件が必要で、ここでは扱っていません。"],
  data: `産出額は農林水産省の生産農業所得統計、耕地は農林水産省の耕地及び作付面積統計、気候は社会・人口統計体系の値です。`,
  closing: "県ごとの農業産出額と耕地面積は次のランキングで確かめられます。移住して農業を始めることを考えるときは、県の平均だけでなく、市町村の土地と気候の条件も確かめてください。作りたい品目が決まっているときは、県の農業の相談窓口で、その品目の産地や研修の受け入れ先を聞くと具体的な情報が得られます。",
});
