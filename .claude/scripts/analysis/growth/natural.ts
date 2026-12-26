import { custom, type CustomResult } from "./custom";
import { at, load, median, round } from "./lib";
import { n, signed } from "./md";

const BIRTH_YEARS = [2016, 2017, 2018, 2019, 2020];
interface R extends CustomResult {
  declined: number; naturalMain: number; natural: number; social: number; total: number; naturalShare: number; socialShare: number; socialUp: number;
  rows: Array<{ label: string; natural: number; social: number }>;
}

export default custom<R>({
  key: "population-decline-natural-social", issue: "issue:B11-1", slug: "population-decline-natural-or-migration",
  question: "人口が減った県では、自然減と転出のどちらが大きいのか",
  typeReason: "2015〜2020年の人口の変化を出生と死亡の差と、それ以外の移動に分ける",
  questionTerms: ["自然減", "転出"],
  metrics: [{ alias: "pop", key: "total-population", years: [2015, 2020] }, { alias: "births", key: "births", years: BIRTH_YEARS }, { alias: "deaths", key: "death-count", years: BIRTH_YEARS }],
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/ranking/natural-increase-rate", "自然増減率の県別ランキング"]],
  sourceLinks: [["/ranking/total-population", "総人口を県別に見る"], ["/ranking/births", "出生数を県別に見る"]],
  async run() {
    const pop = await load("total-population"), births = await load("births"), deaths = await load("death-count");
    const items = [...pop.keys()].map((code) => {
      const p0 = at(pop, code, 2015)!, p1 = at(pop, code, 2020)!;
      const natural = BIRTH_YEARS.reduce((s, y) => s + at(births, code, y)! - at(deaths, code, y)!, 0);
      return { code, name: pop.get(code)!.name, p0, change: p1 - p0, natural, social: p1 - p0 - natural };
    });
    const down = items.filter((i) => i.change < 0);
    const naturalMain = down.filter((i) => i.natural < i.social);
    const s = (xs: typeof items, f: (i: (typeof items)[number]) => number) => xs.reduce((a, i) => a + f(i), 0);
    const share = (xs: typeof items) => (s(xs, (i) => i.natural) / s(xs, (i) => i.change)) * 100;
    const pct = (i: (typeof items)[number], v: number) => round((v / i.p0) * 100, 1);
    const byRate = [...down].sort((a, b) => a.change / a.p0 - b.change / b.p0);
    return {
      n: items.length, declined: down.length, naturalMain: naturalMain.length,
      total: round(s(items, (i) => i.change) / 1e4, 0), natural: round(s(items, (i) => i.natural) / 1e4, 0), social: round(s(items, (i) => i.social) / 1e4, 0),
      naturalShare: round(share(down), 0), socialShare: round(100 - share(down), 0),
      socialUp: items.filter((i) => i.social > 0).length,
      rows: byRate.slice(0, 8).map((i) => ({ label: i.name, natural: pct(i, i.natural), social: pct(i, i.social) })),
      shares: { "自然減": round(share(down), 1), "移動などの差": round(100 - round(share(down), 1), 1) },
      baseline: { medianNaturalPct: round(median(items.map((i) => (i.natural / i.p0) * 100)), 1), medianSocialPct: round(median(items.map((i) => (i.social / i.p0) * 100)), 1) },
      robustness: [
        { case: "人口が減った全県の合計", value: round(share(down), 1) },
        { case: "減り方の大きい8県", value: round(share(byRate.slice(0, 8)), 1) },
        { case: "減り方の小さい8県", value: round(share(byRate.slice(-8)), 1) },
      ],
      counter: items.filter((i) => i.change > 0).map((i) => ({ name: i.name, natural: pct(i, i.natural), social: pct(i, i.social), change: pct(i, i.change) })),
    };
  },
  finding: (r) => `2015〜2020年に人口が減った${n(r.declined)}道県のうち${n(r.naturalMain)}道県で、自然減の影響が転出などの移動より大きかった。減った分の合計のうち自然減で説明できるのは${n(r.naturalShare)}%だった。`,
  caveats: ["移動の分は、国勢調査の人口の変化から出生と死亡の差を引いた残りで、外国人の出入国や調査の差を含む。", "出生と死亡は暦年、人口は10月の値で、期間が数か月ずれる。"],
  claims: (r) => [[`人口が減った県は${n(r.declined)}。`, "declined"], [`そのうち自然減が大きいのは${n(r.naturalMain)}。`, "naturalMain"], [`自然減の割合は${n(r.naturalShare)}%。`, "naturalShare"]],
  figure: { name: "natural-social-change-bars", template: "grouped-bar", title: "減り方が大きい県の内訳", reads: "人口の減り方が大きい県でも、自然減の割合が移動などの減少より大きい", scope: "prefecture", supports: ["naturalShare"], alt: "人口の減り方が大きい8県の自然増減と移動などの増減の割合", meta: "2015年の人口に対する割合（%）・2015〜2020年", source: "国勢調査・人口動態調査", rows: "rows", category: "label", series: [{ label: "自然増減", field: "natural" }, { label: "移動などの増減", field: "social" }], unit: "%", transform: "2020年と2015年の人口の差から、2016〜2020年の出生数と死亡数の差を引いて移動などの増減とし、それぞれ2015年の人口で割る", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "人口動態調査" }] },
  views: (r) => ({
    question: `自然減が大きい道県は${n(r.declined)}のうち${n(r.naturalMain)}。`,
    data: "国勢調査の総人口 (2015・2020年) と人口動態調査の出生数・死亡数 (2016〜2020年)。",
    population: `47都道府県。人口が減ったのは${n(r.declined)}。`,
    decomposition: "減った県の合計の人口減を自然増減と移動などに分けると合計100%。",
    robustness: `自然減の割合は全体${n(r.robustness[0].value, 1)}%、減り方の大きい8県${n(r.robustness[1].value, 1)}%、小さい8県${n(r.robustness[2].value, 1)}%。`,
    measurement: "移動は直接の数ではなく残りの計算。",
    baseline: `県の中央値は自然増減${n(r.baseline.medianNaturalPct, 1)}%、移動など${n(r.baseline.medianSocialPct, 1)}%。`,
    counterexample: `人口が増えた県が${n(r.counter.length)}あり、移動の増加が自然減を上回った。`,
    limits: "移動の内訳 (国内と国外、年齢) は分けていない。",
    figures: "減り方の大きい県の自然増減と移動の差を読む。",
  }),
  title: "人口が減った県では、自然減と転出のどちらが大きいのか", seoTitle: "人口減少の原因は自然減か転出か｜2015〜2020年の都道府県で分解",
  description: (r) => `2015〜2020年の都道府県の人口の変化を、出生と死亡の差と移動などに分けました。人口が減った${n(r.declined)}道県のうち${n(r.naturalMain)}道県で、自然減の影響が大きくなっています。`,
  lead: (r) => `**人口が減った県の多くで、主な原因は転出より自然減でした。** 2015年から2020年の人口の変化を、生まれた数と亡くなった数の差 (自然増減) と、残りの移動などに分けると、人口が減った${n(r.declined)}道県のうち${n(r.naturalMain)}道県で自然減のほうが大きくなりました。

人口の減少は若者の流出が原因だと語られがちです。実際の数で分けると、亡くなる人が生まれる人を大きく上回る影響が目立ちます。全国では自然増減が${signed(r.natural)}万人、移動などが${signed(r.social)}万人で、合わせて${signed(r.total)}万人の変化でした。`,
  figureHeading: "減り方が大きい県の内訳を見る",
  reading: (r) => `図は人口の減り方が大きい8県の内訳です。値は2015年の人口に対する割合で、下向きの長さが減少の大きさを示します。どの県でも自然減が移動などの減少と同じか、それより大きくなっています。

人口が減った県の合計で見ると、減少の${n(r.naturalShare)}%が自然減、${n(r.socialShare)}%が移動などです。移動などがプラスの県は${n(r.socialUp)}あり、移動で人口が増えても自然減を打ち消しきれない県があります。

秋田県のように、自然減と移動の減少が重なる県では減り方が大きくなります。自然減は、亡くなる人の多い高齢の世代が多いことと、子どもを産む世代が少ないことの両方から生まれます。どちらも短い期間では変わりにくいため、移動を増やすだけでは人口の減少を止めるのが難しい県があります。`,
  method: `国勢調査の2015年と2020年の総人口の差から、2016〜2020年の人口動態調査の出生数と死亡数の差を引き、残りを移動などの増減としました。割合は2015年の人口で割っています。

残りの分には、国内の転入と転出のほか、外国人の入国と出国、国勢調査の漏れや年齢不詳の扱いの違いも含まれます。出生と死亡は日本人を中心とした統計なので、外国人の出生と死亡も残りの分に入ります。`,
  robust: (r) => `減り方の大きい8県だけでは自然減の割合は${n(r.robustness[1].value, 1)}%でした。小さい8県では自然減の大きさが人口の減少を上回り、移動の増加が一部を打ち消しています。どの区切りでも自然減の影響が大きいという結果は同じです。`,
  counter: (r) => `人口が増えた県は${n(r.counter.length)}あります。これらの県では、移動などの増加が自然減を上回ったか、出生が死亡を上回りました。

${r.counter.slice(0, 5).map((c: any) => `- ${c.name}は自然増減が${signed(c.natural, 1)}%、移動などが${signed(c.social, 1)}%です`).join("\n")}`,
  limits: ["移動の分は直接数えた値ではなく、人口の差と出生・死亡の差の残りです。外国人の増加が大きい県では国内の転出が隠れます。", "年齢別には分けていないため、若い世代の転出が将来の出生を減らす影響は含みません。", "5年間の変化で、その後の動きは扱っていません。"],
  data: `人口は総務省の国勢調査、出生と死亡は厚生労働省の人口動態調査の値です。`,
  closing: "県ごとの人口と出生の推移は次のランキングで確かめられます。地域の人口の対策を読むときは、出生と死亡の話と転入転出の話を分けて確かめてください。自然減の背景は、年齢の構成の違いが大きく関わります。移住の受け入れや子育ての支援の効果を見るときは、短い期間の人口の増減だけで判断しないようにしてください。市町村ごとに見ると、同じ県の中でも自然減と移動の割合は大きく違います。住んでいる町の人口の見通しは、町の公表する人口の資料でも確かめられます。自然減と移動の両方が大きい地域では、暮らしを支える店や医療、交通の維持が早くから課題になります。どちらの影響が大きいかを分けて知ることが、対策の順番を考える手がかりになります。",
});
