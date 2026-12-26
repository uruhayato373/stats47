import { custom, type CustomResult } from "./custom";
import { at, load, round, sum } from "./lib";
import { n } from "./md";
import { REGIONS, regionOf } from "./regions";

interface R extends CustomResult {
  lowThreshold: number; fullThreshold: number;
  national: number; hokkaidoSupply: number; hokkaidoPop: number; topSupply: number; topPop: number; lowCount: number; lowPop: number;
  rows: Array<{ label: string; supplyShare: number; popShare: number }>;
  top: Array<{ name: string; supply: number; rate: number }>;
}

export default custom<R>({
  key: "food-self-sufficiency-support", issue: "issue:M02-2", slug: "food-self-sufficiency-which-prefectures-support",
  question: "日本の食料自給率はなぜ低いのか、県で見るとどこが支えているのか",
  typeReason: "問いの台帳 M02-2 に答える。県の自給率を人口で重み付け、国産の熱量をどの地域が担うかを出す",
  questionTerms: ["食料自給率", "支えている"],
  metrics: [{ alias: "rate", key: "food-self-sufficiency-rate-calorie", years: [2019, 2023] }, { alias: "pop", key: "total-population", years: [2019, 2023] }],
  links: [["/themes/agriculture-production", "農業生産のテーマ"], ["/ranking/food-self-sufficiency-rate-calorie", "食料自給率の県別ランキング"]],
  sourceLinks: [["/ranking/food-self-sufficiency-rate-calorie", "食料自給率を県別に見る"], ["/ranking/total-population", "人口を県別に見る"]],
  async run() {
    const rate = await load("food-self-sufficiency-rate-calorie"), pop = await load("total-population");
    const calc = (year: number) => {
      const items = [...rate.values()].map((o) => ({ code: o.code, name: o.name, rate: at(rate, o.code, year)!, pop: at(pop, o.code, year)! }));
      const total = sum(items.map((i) => i.rate * i.pop)), people = sum(items.map((i) => i.pop));
      return { items: items.map((i) => ({ ...i, supply: (i.rate * i.pop / total) * 100, popShare: (i.pop / people) * 100 })), national: total / people };
    };
    const now = calc(2023), before = calc(2019);
    const rows = REGIONS.map(([label]) => {
      const members = now.items.filter((i) => regionOf(i.code) === label);
      return { label, supplyShare: round(sum(members.map((m) => m.supply)), 1), popShare: round(sum(members.map((m) => m.popShare)), 1) };
    });
    const bySupply = [...now.items].sort((a, b) => b.supply - a.supply);
    const top5 = bySupply.slice(0, 5);
    const low = now.items.filter((i) => i.rate < 10);
    const hokkaido = now.items.find((i) => i.code === "01000")!;
    return {
      n: now.items.length,
      lowThreshold: 10,
      fullThreshold: 100,
      national: round(now.national, 1),
      hokkaidoSupply: round(hokkaido.supply, 1), hokkaidoPop: round(hokkaido.popShare, 1),
      topSupply: round(sum(top5.map((i) => i.supply)), 1), topPop: round(sum(top5.map((i) => i.popShare)), 1),
      top: top5.map((i) => ({ name: i.name, supply: round(i.supply, 1), rate: i.rate })),
      lowCount: low.length, lowPop: round(sum(low.map((i) => i.popShare)), 1),
      rows,
      shares: Object.fromEntries(rows.map((r) => [r.label, r.supplyShare])),
      baseline: { nationalEstimate: round(now.national, 1), hokkaidoRate: hokkaido.rate },
      robustness: [
        { case: "2023年度", value: round(now.national, 1) },
        { case: "2019年度", value: round(before.national, 1) },
        { case: "北海道を除く2023年度", value: round(sum(now.items.filter((i) => i.code !== "01000").map((i) => i.rate * i.pop)) / sum(now.items.filter((i) => i.code !== "01000").map((i) => i.pop)), 1) },
      ],
      counter: bySupply.filter((i) => i.rate >= 100 && !top5.some((t) => t.code === i.code)).map((i) => ({ name: i.name, rate: i.rate, supply: round(i.supply, 1) })),
    };
  },
  finding: (r) => `日本の食料自給率を県で見ると、国産の熱量の${n(r.hokkaidoSupply, 1)}%は北海道が支えている。自給率10%未満の${n(r.lowCount)}都府県には人口の${n(r.lowPop, 1)}%が住み、県の値を人口で重み付けた全体は${n(r.national, 1)}%である。これは熱量の内訳で、全体がなぜ低いかには答えていない。`,
  caveats: ["県の貢献は、県の自給率と人口から逆算した値で、農林水産省が公表する内訳ではない。", "食料自給率が低い理由のうち、品目ごとの内訳 (飼料や油脂の輸入など) はこの値からは分からない。"],
  claims: (r) => [[`北海道の国産熱量の割合は${n(r.hokkaidoSupply, 1)}%。`, "hokkaidoSupply"], [`人口の重み付けの全体値は${n(r.national, 1)}%。`, "national"], [`上位5道県で国産熱量の${n(r.topSupply, 1)}%。`, "topSupply"]],
  figure: { name: "region-food-supply-population-share-bars", template: "grouped-bar", title: "国産の熱量と人口の地方の割合", reads: "国産の熱量は北海道と東北の割合が人口の割合を大きく上回り、関東は下回る", scope: "prefecture", supports: ["hokkaidoSupply"], alt: "地方ごとの国産の熱量の割合と人口の割合", meta: "全国に占める割合（%）・2023年度", source: "都道府県別食料自給率・人口推計", rows: "rows", category: "label", series: [{ label: "国産の熱量", field: "supplyShare" }, { label: "人口", field: "popShare" }], unit: "%", transform: "県の自給率×人口を全国の合計で割って県の国産熱量の割合とし、地方ごとに合計する", displaySources: [{ label: "都道府県別食料自給率" }, { label: "人口推計" }] },
  views: (r) => ({
    question: `国産の熱量は北海道が${n(r.hokkaidoSupply, 1)}%、人口は${n(r.hokkaidoPop, 1)}%。`,
    data: "都道府県別食料自給率 (カロリーベース、2023年度確定値) と同じ年の総人口。",
    population: "47都道府県すべて。東京都は四捨五入で0%。",
    decomposition: "地方ごとの国産熱量の割合の合計は100%。",
    robustness: `全体値は2023年度${n(r.robustness[0].value, 1)}%、2019年度${n(r.robustness[1].value, 1)}%、北海道を除くと${n(r.robustness[2].value, 1)}%。`,
    measurement: "県の値は、1人当たりの供給熱量を全国で同じとして生産の熱量を割った指標なので、自給率×人口は生産の熱量に比例する。",
    baseline: `人口で重み付けた全体値は${n(r.national, 1)}%。`,
    counterexample: `自給率が100%以上でも国産熱量の割合が4%未満の県が${n(r.counter.length)}ある。`,
    limits: "品目ごとの原因はこの値では分けられない。",
    figures: "地方の国産熱量と人口の割合の差を読む。",
  }),
  title: "日本の食料自給率、国産の熱量はどの県が支えているか", seoTitle: "食料自給率はどの県が支えている？国産の熱量を人口で重み付け",
  description: (r) => `都道府県の食料自給率を人口で重み付けると、国産の熱量の${n(r.hokkaidoSupply, 1)}%は北海道が担っています。どの県が支えているかを示すもので、自給率がなぜ低いかは判定していません。`,
  lead: (r) => `**国産の熱量の${n(r.hokkaidoSupply, 1)}%は北海道が担っています。** 食料自給率 (カロリーベース) の県の値に人口を掛けると、その県の生産が全国の供給をどれだけ支えているかが分かります。北海道の人口は全国の${n(r.hokkaidoPop, 1)}%ですが、生産の熱量では${n(r.hokkaidoSupply, 1)}%を占めます。

自給率の県の順位を見るだけでは、全国への影響の大きさは分かりません。同じ自給率でも、人口の多い県と少ない県では生産している熱量がまったく違うためです。ここでは、県ごとの生産の大きさに直して、全国の国産の熱量の内訳を作りました。

県の値を人口で重み付けて全国の値を作ると${n(r.national, 1)}%になります。自給率が10%に満たない${n(r.lowCount)}都府県には人口の${n(r.lowPop, 1)}%が住んでいますが、人がどこに住むかを変えても、全国の生産の熱量と人口の合計が同じなら全国の値は変わりません。人の住む場所は、全国の自給率が低い理由ではありません。なぜ低いかには、ここでは答えていません。`,
  figureHeading: "地方ごとに人口の割合と比べる",
  reading: (r) => `国産の熱量の割合が大きい上位5道県は${r.top.map((t) => `${t.name}の${n(t.supply, 1)}%`).join("、")}で、合わせて${n(r.topSupply, 1)}%です。同じ5道県の人口は${n(r.topPop, 1)}%にすぎません。

地方で見ると、北海道と東北は人口の割合を大きく超えて生産を担い、関東と近畿は人口の割合を大きく下回ります。人が多く住む場所と、国産の熱量を作る場所は一致していません。

中部や九州・沖縄は、人口の割合と生産の割合が近い地方です。地方の中でも県の差は大きく、中部では新潟県の米の生産が大きな役割を持ちます。九州・沖縄は畜産が盛んな県もありますが、カロリーベースの自給率では、輸入した飼料で育てた分は国産に数えません。畜産の盛んな県ほど、金額で見た生産の大きさと熱量で見た貢献がずれます。`,
  method: `都道府県別食料自給率は、県内で生産した熱量を、県の人口に全国の1人当たり供給熱量を掛けた値で割ったものです。そのため、自給率に人口を掛けた値は県の生産の熱量に比例します。全国の値を作るときは、県の自給率×人口の合計を人口の合計で割りました。県の国産熱量の割合は、県の自給率×人口を全国の合計で割った値です。

こうして作った全国の値は、農林水産省が公表する全国のカロリーベースの自給率と同じ水準になります。公表値と完全には一致しないのは、県の値が整数に丸められていることや、県と全国で集計の扱いが一部違うためです。`,
  robust: (r) => `2019年度で同じ計算をすると全体は${n(r.robustness[1].value, 1)}%で、2023年度の${n(r.robustness[0].value, 1)}%と大きくは変わりません。北海道を除くと${n(r.robustness[2].value, 1)}%まで下がります。全体の値は、北海道の生産に大きく支えられています。`,
  counter: (r) => `自給率が100%を超える県が、すべて全国の大きな支えになるわけではありません。人口の少ない県は、自給率が高くても生産の量は限られます。

${r.counter.slice(0, 4).map((c: any) => `- ${c.name}は自給率${n(c.rate)}%ですが、国産の熱量に占める割合は${n(c.supply, 1)}%です`).join("\n")}`,
  limits: ["米、畜産、野菜などのどの品目が自給率を下げているかは、県の値からは分かりません。全国の食料需給表の品目別の内訳が必要です。", "カロリーベースは野菜や果物の貢献が小さく出ます。生産額ベースでは県の順位が変わります。", "県の値は整数の%に丸めて公表されるため、寄与の計算にも丸めの誤差があります。"],
  data: `食料自給率は農林水産省の都道府県別食料自給率の2023年度の確定値、人口は同じ年の総人口です。寄与の割合はこのサイトで計算した値で、公表された内訳ではありません。`,
  closing: "県ごとの値と推移は次のページで確かめられます。年度ごとの動きは天候や作柄で変わるので、気になる県は複数の年で見てください。",
});
