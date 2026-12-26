import { custom, type CustomResult } from "./custom";
import { prepareWomen, women } from "./defs";
import { at, estat, load, mean, median, round } from "./lib";
import { n, signed } from "./md";

interface R extends CustomResult {
  decline: { births: number; women20: number; women49: number };
  womenDown: Array<{ name: string; adult: number; y2039: number }>;
  birthsFromMan: number; birthsToMan: number; birthsFrom: number; birthsTo: number; change: number; women20: number; women49: number; womenShare: number; rateShare: number; ageGroups: number;
  coarse49: number; coarse39: number; womenMajor: number; tokyoShare: number; prefMedian: number;
  rows: Array<{ label: string; women: number; rate: number }>;
  groups: Array<{ label: string; women: number; womenChange: number; rateChange: number }>;
}
/** 母の年齢の区分と、対応する女性の 5 歳階級 (国勢調査の区分番号。04=15〜19歳 … 10=45〜49歳) */
/** 値が無い年は 0 として足さず止める (母の年齢別の出生数は 2015 年から) */
const must = (m: Parameters<typeof at>[0], code: string, year: number) => {
  const v = at(m, code, year);
  if (v === null) throw new Error(`出生数の値がない ${code} ${year}`);
  return v;
};
const AGE: Array<{ label: string; metric: string; codes: string[] }> = [
  { label: "15〜24歳", metric: "births-mother-under25", codes: ["04", "05"] },
  { label: "25〜29歳", metric: "births-mother-age25to29", codes: ["06"] },
  { label: "30〜34歳", metric: "births-mother-age30to34", codes: ["07"] },
  { label: "35〜39歳", metric: "births-mother-age35to39", codes: ["08"] },
  { label: "40歳以上", metric: "births-mother-age40plus", codes: ["09", "10"] },
];

/** 国勢調査の県の女性の 5 歳階級人口。不詳は、わかる年齢の割合で配る (prepareWomen と同じ扱い) */
async function womenByBand(params: Record<string, string>, ageKey: string) {
  const by = new Map<string, Record<string, number>>();
  for (const row of await estat(params)) {
    const v = Number(row.$);
    if (!Number.isFinite(v)) continue;
    const o = by.get(row["@area"]) ?? {};
    o[row[ageKey]] = v;
    by.set(row["@area"], o);
  }
  return (code: string, codes: string[]) => {
    const o = by.get(code);
    if (!o) throw new Error(`女性人口がない ${code}`);
    let known = 0;
    for (const [k, v] of Object.entries(o)) if (/^(0[1-9]|1\d|2[01])$/.test(k)) known += v;
    return codes.reduce((s, c) => s + (o[c] ?? 0), 0) * (o["00"] ? o["00"] / known : 1);
  };
}

export default custom<R>({
  key: "births-decline-decomposition", issue: "issue:A03-1", slug: "births-decline-women-or-rate",
  question: "出生数が減ったのは、母親になる世代が減ったからか、1人当たりの出生が減ったからか",
  typeReason: "出生数の減少を女性の人数の変化と女性1人当たりの出生の変化に分ける",
  questionTerms: ["出生数", "母親になる世代"],
  metrics: [{ alias: "births", key: "births", years: [2015, 2016, 2019, 2020, 2021] }, { alias: "u25", key: "births-mother-under25", years: [2015, 2016, 2019, 2020, 2021] }, ...[["a25", "25to29"], ["a30", "30to34"], ["a35", "35to39"], ["a40", "40plus"]].map(([alias, k]) => ({ alias, key: `births-mother-age${k}`, years: [2015, 2016, 2019, 2020, 2021] }))],
  sources: "国勢調査の女性の年齢5歳階級人口 (e-Stat 0004019348・0003445162) と人口動態調査の出生数",
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/ranking/total-fertility-rate", "合計特殊出生率の県別ランキング"]],
  sourceLinks: [["/ranking/births", "出生数を県別に見る"], ["/ranking/total-fertility-rate", "合計特殊出生率を県別に見る"]],
  async run() {
    await prepareWomen();
    const births = await load("births"), pop = await load("total-population");
    const byAge = await Promise.all(AGE.map((g) => load(g.metric)));
    const w15 = await womenByBand({ statsDataId: "0004019348", cdCat02: "0", cdCat03: "2" }, "@cat01");
    const w20 = await womenByBand({ statsDataId: "0003445162", cdCat01: "0", cdCat02: "2" }, "@cat03");
    const codes = [...pop.keys()].sort();
    const items = codes.map((code) => {
      const a = women.get(2015)!.get(code)!, b = women.get(2020)!.get(code)!;
      const bands = AGE.map((g, i) => ({
        W0: w15(code, g.codes), W1: w20(code, g.codes),
        B0: mean([2015, 2016].map((y) => must(byAge[i], code, y))), B1: mean([2019, 2020, 2021].map((y) => must(byAge[i], code, y))),
      }));
      return { code, name: pop.get(code)!.name, p: mean([2015, 2016].map((y) => must(births, code, y))), q: mean([2019, 2020, 2021].map((y) => must(births, code, y))), a, b, bands };
    });
    // 年齢の区分ごとに 女性の人数の変化 × 平均の出生率 と 出生率の変化 × 平均の人数 に分ける (合計は区分の出生数の変化と一致する)
    const bandSum = (xs: typeof items) => AGE.map((_, i) => xs.reduce((s, x) => ({ W0: s.W0 + x.bands[i].W0, W1: s.W1 + x.bands[i].W1, B0: s.B0 + x.bands[i].B0, B1: s.B1 + x.bands[i].B1 }), { W0: 0, W1: 0, B0: 0, B1: 0 }));
    const split = (xs: typeof items) => {
      let women_ = 0, rate = 0;
      for (const t of bandSum(xs)) {
        const f0 = t.B0 / t.W0, f1 = t.B1 / t.W1;
        women_ += (t.W1 - t.W0) * (f0 + f1) / 2;
        rate += (f1 - f0) * (t.W0 + t.W1) / 2;
      }
      return { women: (women_ / (women_ + rate)) * 100 };
    };
    // 年齢を粗くまとめた場合 (比べるため)
    const coarse = (age: "adult" | "y2039") => {
      const B = Math.log(items.reduce((s, x) => s + x.q, 0) / items.reduce((s, x) => s + x.p, 0));
      const W = Math.log(items.reduce((s, x) => s + x.b[age], 0) / items.reduce((s, x) => s + x.a[age], 0));
      return (W / B) * 100;
    };
    const main = split(items).women;
    const perPref = items.map((x) => ({ name: x.name, share: split([x]).women }));
    const sumP = items.reduce((s, x) => s + x.p, 0), sumQ = items.reduce((s, x) => s + x.q, 0);
    const change = (age: "adult" | "y2039") => round((items.reduce((s, x) => s + x.b[age], 0) / items.reduce((s, x) => s + x.a[age], 0) - 1) * 100, 1);
    const groups = bandSum(items).map((t, i) => ({ label: AGE[i].label, women: round(t.W1 / 1e4, 1), womenChange: round((t.W1 / t.W0 - 1) * 100, 1), rateChange: round(((t.B1 / t.W1) / (t.B0 / t.W0) - 1) * 100, 1) }));
    const womenShare = round(main, 0);
    // 15〜49歳の女性の減り方が大きい 5 県
    const womenDown = items.map((x) => ({ name: x.name, adult: round((x.b.adult / x.a.adult - 1) * 100, 1), y2039: round((x.b.y2039 / x.a.y2039 - 1) * 100, 1) })).sort((a, b) => a.adult - b.adult).slice(0, 5);
    return {
      womenDown,
      // 本文の「〜%減った」の表記に使う減少幅 (正の値)
      decline: { births: round((1 - sumQ / sumP) * 100, 1), women20: -change("y2039"), women49: -change("adult") },
      n: items.length, birthsFromMan: round(sumP / 1e4, 1), birthsToMan: round(sumQ / 1e4, 1), birthsFrom: Math.round(sumP), birthsTo: Math.round(sumQ), change: round((sumQ / sumP - 1) * 100, 1),
      women20: change("y2039"), women49: change("adult"), womenShare, rateShare: 100 - womenShare, ageGroups: AGE.length,
      coarse49: round(coarse("adult"), 0), coarse39: round(coarse("y2039"), 0),
      womenMajor: perPref.filter((x) => x.share > 50).length, prefMedian: round(median(perPref.map((x) => x.share)), 1),
      tokyoShare: round(perPref.find((x) => x.name === "東京都")!.share, 0),
      groups,
      rows: [
        { label: "5つの年齢で分ける", women: womenShare, rate: 100 - womenShare },
        { label: "20〜39歳をまとめる", women: round(coarse("y2039"), 0), rate: round(100 - round(coarse("y2039"), 0), 0) },
        { label: "15〜49歳をまとめる", women: round(coarse("adult"), 0), rate: round(100 - round(coarse("adult"), 0), 0) },
      ],
      shares: { "女性の人数と年齢構成": round(main, 1), "年齢ごとの出生率の低下": round(100 - round(main, 1), 1) },
      baseline: { womenShare: round(main, 1), medianPref: round(median(perPref.map((x) => x.share)), 1) },
      robustness: [
        { case: "5つの年齢で分ける", value: round(main, 1) },
        { case: "20〜39歳をまとめる", value: round(coarse("y2039"), 1) },
        { case: "東京都を除いて5つの年齢で分ける", value: round(split(items.filter((x) => x.code !== "13000")).women, 1) },
      ],
      counter: [...perPref].sort((a, b) => a.share - b.share).slice(0, 3).map((x) => ({ name: x.name, share: round(x.share, 0) })),
    };
  },
  finding: (r) => `出生数の減少は、母親になる世代の女性の人数と年齢の構成の変化 (${n(r.womenShare)}%) と、同じ年齢の女性1人当たりの出生の減少 (${n(r.rateShare)}%) がほぼ半々である。`,
  caveats: ["分け方は女性の年齢の区切りで変わる。年齢を粗くまとめると、年齢構成の変化が1人当たりの減少に入る。", "女性1人当たりの出生の減少には、結婚する人の減少と夫婦の子どもの数の減少の両方が含まれる。"],
  claims: (r) => [[`出生数は${signed(r.change, 1)}%。`, "change"], [`女性の人数と年齢構成の寄与は${n(r.womenShare)}%。`, "womenShare"], [`年齢ごとの出生率の低下の寄与は${n(r.rateShare)}%。`, "rateShare"]],
  figure: { name: "births-decline-split-bars", template: "grouped-bar", title: "出生数の減少の内訳", reads: "5つの年齢で分けると半々に近く、年齢をまとめるほど女性の人数の寄与が小さく出る", scope: "prefecture", supports: ["womenShare"], alt: "出生数の減少を女性の人数と年齢構成、年齢ごとの出生率に分けた割合", meta: "出生数の減少に占める割合（%）・2015〜16年から2019〜21年", source: "国勢調査・人口動態調査", rows: "rows", category: "label", series: [{ label: "女性の人数と年齢構成", field: "women" }, { label: "年齢ごとの出生率", field: "rate" }], unit: "%", transform: "母の年齢5区分ごとに、女性の人数の変化と出生率の変化の寄与を平均の値で分けて合計する", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "人口動態調査" }] },
  views: (r) => ({
    question: `全国では、女性の人数と年齢構成の寄与は${n(r.womenShare)}%、年齢ごとの出生率の低下は${n(r.rateShare)}%。`,
    data: "人口動態調査の母の年齢別の出生数 (2015〜16年と2019〜21年の平均) と国勢調査の女性の5歳階級人口 (2015年・2020年)。",
    population: "全国は47都道府県の合計。",
    decomposition: "出生数の変化を、年齢区分ごとの女性の人数の変化と出生率の変化に分けると合計100%。",
    robustness: `5区分${n(r.robustness[0].value, 1)}%、20〜39歳まとめ${n(r.robustness[1].value, 1)}%、東京都を除く5区分${n(r.robustness[2].value, 1)}%。`,
    measurement: "出生率は年齢区分の女性当たりの出生数で、合計特殊出生率とは違う。",
    baseline: `県ごとの女性の寄与の中央値は${n(r.baseline.medianPref, 1)}%。`,
    counterexample: `県の内訳では女性の寄与が半分を超える県が${n(r.womenMajor)}あり、全国の半々と違う。`,
    limits: "出生率が下がった理由は分けていない。",
    figures: "年齢の区切り方ごとの内訳の違いを読む。",
  }),
  title: "出生数が減ったのは、女性が減ったからか、産む数が減ったからか", seoTitle: "出生数の減少の原因は？母親の年齢別の人数と出生率に分解",
  description: (r) => `2015〜16年と2019〜21年の出生数の減少を、母の年齢5区分で女性の人数と年齢ごとの出生率に分けました。女性の人数と年齢構成が${n(r.womenShare)}%、出生率の低下が${n(r.rateShare)}%で、ほぼ半々です。`,
  lead: (r) => `**出生数の減少は、母親になる世代の女性が減ったことと、1人当たりの出生が減ったことがほぼ半々です。** 年間の出生数の平均は、2015〜2016年の約${r.birthsFrom}人から2019〜2021年の約${r.birthsTo}人へ、${signed(r.change, 1)}%変わりました。母の年齢を5つに分けて計算すると、女性の人数と年齢構成の変化が${n(r.womenShare)}%、年齢ごとの出生率の低下が${n(r.rateShare)}%でした。

この間に20〜39歳の女性は${signed(r.women20, 1)}%、15〜49歳の女性は${signed(r.women49, 1)}%変わっています。年齢をまとめて分けると、答えの数字は変わります。`,
  figureHeading: "年齢の区切り方で内訳を比べる",
  reading: (r) => `5つの年齢で分けると、女性の人数と年齢構成の寄与は${n(r.womenShare)}%です。20〜39歳をまとめると${n(r.coarse39)}%、15〜49歳をまとめると${n(r.coarse49)}%に下がります。

違いが出るのは、出産の多い20代後半から30代の女性が、女性全体より速く減っているためです。年齢を粗くまとめると、この年齢の偏りが「1人当たりの減少」に入ってしまい、1人当たりの減少が大きく見えます。分析を読むときは、どの年齢の区分で分けたかを確かめる必要があります。

年齢ごとに見ると、出生率も下がっています。${r.groups.map((g) => `${g.label}は女性が${signed(g.womenChange, 1)}%、出生率が${signed(g.rateChange, 1)}%`).join("、")}でした。`,
  method: (r) => `出生数は人口動態調査の母の年齢別の県の値を2015〜16年と2019〜21年で平均しました。女性の人数は国勢調査の5歳階級の人口で、不詳は年齢のわかる人の割合で配りました。年齢の区分ごとに、女性の人数の変化に平均の出生率を掛けた分と、出生率の変化に平均の人数を掛けた分に分け、区分を合計しました。この2つの合計は出生数の変化と一致します。

区分を分けるのは、20代後半と30代後半では出生率も女性の減り方も違うためです。母の年齢が分からない出生はごく少なく、内訳には含みません。`,
  robust: (r) => `東京都を除いて5つの年齢で分けると、女性の寄与は${n(r.robustness[2].value, 1)}%でした。県ごとに分けると、女性の人数と年齢構成の寄与の中央値は${n(r.baseline.medianPref, 1)}%です。女性の減り方が大きい県が多く、そうした県では寄与も大きくなります。`,
  counter: (r) => `県ごとに分けると、女性の人数と年齢構成の寄与が半分を超える県は${n(r.womenMajor)}県あります。全国で半々でも、多くの県では女性の減少のほうが大きいということです。反対に寄与が小さい地域もあります。

${r.counter.map((c: any) => `- ${c.name}は女性の寄与が${n(c.share)}%です`).join("\n")}

全国の値は出生数の多い都市部の影響を受けます。住んでいる県の値を全国の答えで置き換えないでください。`,
  limits: ["母の年齢別の出生数は2015年からの系列のため、はじめの期間は2015〜16年の2年の平均です。", "母の年齢の区分は5つで、区分の中の年齢の偏りは残ります。", "1人当たりの出生の減少を、結婚の減少と夫婦の子どもの減少に分けていません。", "2019〜2021年には感染症の流行の時期が含まれます。", "5年間の2時点の比較で、それ以前や以後の動きは扱っていません。", "内訳は足し算の分け方の一つで、女性の人数と1人当たりの出生が互いに影響し合うことは考えていません。"],
  data: `出生数は厚生労働省の人口動態調査、女性の人口は総務省の国勢調査の値です。`,
  closing: "県ごとの出生数と出生率は次のランキングで確かめられます。子育ての支援を調べるときは、出生数の増減の理由が地域で違うことを考えに入れてください。自分の町の状況は、市町村が公表する人口の資料で、女性の年齢別の人数と出生数を並べて見ると分かりやすくなります。",
});
