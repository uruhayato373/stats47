import { custom, type CustomResult } from "./custom";
import { prepareWomen, women } from "./defs";
import { at, load, mean, median, round } from "./lib";
import { n, signed } from "./md";

interface R extends CustomResult {
  birthsFrom: number; birthsTo: number; change: number; women20: number; women49: number; share49: number; share39: number; perShare39: number; perShare49: number; womenMajor: number; tokyoShare: number;
  rows: Array<{ label: string; women: number; rate: number }>;
}

export default custom<R>({
  key: "births-decline-decomposition", issue: "issue:A03-1", slug: "births-decline-women-or-rate",
  question: "出生数が減ったのは、母親になる世代が減ったからか、1人当たりの出生が減ったからか",
  typeReason: "出生数の減少を女性の人数の変化と女性1人当たりの出生の変化に分ける",
  questionTerms: ["出生数", "母親になる世代"],
  metrics: [{ alias: "births", key: "births", years: [2014, 2015, 2016, 2019, 2020, 2021] }],
  sources: "国勢調査の女性の年齢5歳階級人口 (e-Stat 0004019348・0003445162) と人口動態調査の出生数",
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/ranking/total-fertility-rate", "合計特殊出生率の県別ランキング"]],
  sourceLinks: [["/ranking/births", "出生数を県別に見る"], ["/ranking/total-fertility-rate", "合計特殊出生率を県別に見る"]],
  async run() {
    await prepareWomen();
    const births = await load("births"), pop = await load("total-population");
    const items = [...pop.keys()].map((code) => {
      const a = women.get(2015)!.get(code), b = women.get(2020)!.get(code);
      if (!a || !b) throw new Error(`女性人口がない ${code}`);
      return { code, name: pop.get(code)!.name, p: mean([2014, 2015, 2016].map((y) => at(births, code, y)!)), q: mean([2019, 2020, 2021].map((y) => at(births, code, y)!)), a, b };
    });
    const split = (xs: typeof items, age: "adult" | "y2039") => {
      const B = Math.log(xs.reduce((s, x) => s + x.q, 0) / xs.reduce((s, x) => s + x.p, 0));
      const W = Math.log(xs.reduce((s, x) => s + x.b[age], 0) / xs.reduce((s, x) => s + x.a[age], 0));
      return (W / B) * 100;
    };
    const s49 = split(items, "adult"), s39 = split(items, "y2039");
    const perPref = items.map((x) => ({ name: x.name, share: (Math.log(x.b.y2039 / x.a.y2039) / Math.log(x.q / x.p)) * 100 }));
    const sumP = items.reduce((s, x) => s + x.p, 0), sumQ = items.reduce((s, x) => s + x.q, 0);
    const change = (age: "adult" | "y2039") => round((items.reduce((s, x) => s + x.b[age], 0) / items.reduce((s, x) => s + x.a[age], 0) - 1) * 100, 1);
    return {
      n: items.length, birthsFrom: Math.round(sumP), birthsTo: Math.round(sumQ), change: round((sumQ / sumP - 1) * 100, 1),
      women20: change("y2039"), women49: change("adult"), share49: round(s49, 0), share39: round(s39, 0), perShare39: round(100 - round(s39, 0), 0), perShare49: round(100 - round(s49, 0), 0),
      womenMajor: perPref.filter((x) => x.share > 50).length,
      tokyoShare: round(perPref.find((x) => x.name === "東京都")!.share, 0),
      rows: [{ label: "20〜39歳の女性で分ける", women: round(s39, 0), rate: round(100 - round(s39, 0), 0) }, { label: "15〜49歳の女性で分ける", women: round(s49, 0), rate: round(100 - round(s49, 0), 0) }],
      shares: { "女性の人数の減少": round(s39, 1), "女性1人当たりの出生の減少": round(100 - round(s39, 1), 1) },
      baseline: { womenShare: round(s39, 1), medianPref: round(median(perPref.map((x) => x.share)), 1) },
      robustness: [
        { case: "20〜39歳の女性を基準", value: round(s39, 1) },
        { case: "15〜49歳の女性を基準", value: round(s49, 1) },
        { case: "東京都を除く20〜39歳基準", value: round(split(items.filter((x) => x.code !== "13000"), "y2039"), 1) },
      ],
      counter: perPref.sort((a, b) => b.share - a.share).slice(0, 5).map((x) => ({ name: x.name, share: round(x.share, 0) })),
    };
  },
  finding: (r) => `出生数の減少のうち、母親になる世代の女性が減ったことで説明できるのは、20〜39歳を基準にすると${n(r.share39)}%、15〜49歳を基準にすると${n(r.share49)}%で、残りは女性1人当たりの出生が減ったことによる。`,
  caveats: ["分け方は女性の年齢の範囲で大きく変わる。20〜39歳のほうが出産の中心の年代に近い。", "女性1人当たりの出生の減少には、結婚する人の減少と夫婦の子どもの数の減少の両方が含まれる。"],
  claims: (r) => [[`出生数は${signed(r.change, 1)}%。`, "change"], [`20〜39歳の女性は${signed(r.women20, 1)}%。`, "women20"], [`20〜39歳を基準にした女性の人数の寄与は${n(r.share39)}%。`, "share39"]],
  figure: { name: "births-decline-split-bars", template: "grouped-bar", title: "出生数の減少の内訳", reads: "基準にする年齢の範囲で女性の人数の寄与が変わり、どちらでも1人当たりの減少が無視できない", scope: "prefecture", supports: ["share39"], alt: "出生数の減少を女性の人数と1人当たりの出生に分けた割合", meta: "出生数の減少に占める割合（%）・2014〜16年から2019〜21年", source: "国勢調査・人口動態調査", rows: "rows", category: "label", series: [{ label: "女性の人数の減少", field: "women" }, { label: "1人当たりの出生の減少", field: "rate" }], unit: "%", transform: "出生数の対数の変化を、女性の人数の対数の変化と女性1人当たり出生数の対数の変化に分け、それぞれの割合を出す", displaySources: [{ label: "国勢調査", surveyId: "census" }, { label: "人口動態調査" }] },
  views: (r) => ({
    question: `女性の人数の寄与は20〜39歳基準で${n(r.share39)}%、15〜49歳基準で${n(r.share49)}%。`,
    data: "人口動態調査の出生数 (各3年平均) と国勢調査の女性人口 (2015年・2020年)。",
    population: "全国は47都道府県の合計。",
    decomposition: "出生数の対数の変化を女性の人数と1人当たりに分けると合計100%。",
    robustness: `20〜39歳基準${n(r.robustness[0].value, 1)}%、15〜49歳基準${n(r.robustness[1].value, 1)}%、東京都を除く20〜39歳基準${n(r.robustness[2].value, 1)}%。`,
    measurement: "1人当たりの出生は、女性の年齢の範囲全体で割った値で、年齢の中の偏りを含む。",
    baseline: `県ごとの女性の人数の寄与の中央値は${n(r.baseline.medianPref, 1)}%。`,
    counterexample: `女性の人数の寄与が半分を超える県が${n(r.womenMajor)}ある。`,
    limits: "出生率が下がった理由は分けていない。",
    figures: "2つの基準での内訳の違いを読む。",
  }),
  title: "出生数が減ったのは、女性が減ったからか、産む数が減ったからか", seoTitle: "出生数の減少の原因は？母親の世代の人数と1人当たりに分解",
  description: (r) => `2014〜16年と2019〜21年の出生数の減少を、女性の人数と1人当たりの出生に分けました。20〜39歳を基準にすると、女性の人数の減少で説明できるのは${n(r.share39)}%です。`,
  lead: (r) => `**出生数の減少は、母親になる世代が減ったことと、1人当たりの出生が減ったことの両方で起きています。** 年間の出生数の平均は、2014〜2016年の約${n(r.birthsFrom)}人から2019〜2021年の約${n(r.birthsTo)}人へ、${signed(r.change, 1)}%変わりました。

この間に20〜39歳の女性は${signed(r.women20, 1)}%、15〜49歳の女性は${signed(r.women49, 1)}%変わっています。出生数の減少のうち、女性の人数の減少で説明できる割合は、どちらを基準にするかで大きく違います。`,
  figureHeading: "2つの基準で内訳を比べる",
  reading: (r) => `20〜39歳の女性を基準にすると、女性の人数の寄与は${n(r.share39)}%、1人当たりの出生の寄与は${n(r.perShare39)}%です。15〜49歳を基準にすると、女性の人数の寄与は${n(r.share49)}%に下がります。

違いが大きいのは、出産の多い20代後半から30代の女性が、15〜49歳全体より速く減っているためです。15〜49歳を基準にすると、この年齢の偏りが「1人当たりの減少」に入ってしまいます。分析を読むときは、どの年齢の女性を分母にしたかを確かめる必要があります。

それでも、どちらの基準でも共通することがあります。女性の人数が変わらなかったとしても、出生数は大きく減っていたということです。結婚する人の割合や、夫婦が持つ子どもの数の変化を別に調べることが、次の手がかりになります。`,
  method: `出生数は人口動態調査の県別の値を3年で平均しました。女性の人数は国勢調査の5歳階級の人口で、2015年は不詳を補った値、2020年は年齢不詳の分を総数に合わせて配分しました。出生数の対数の変化を、女性の人数の対数の変化と、女性1人当たりの出生数の対数の変化の和に分けています。

対数を使うのは、掛け算の関係を足し算に分けるためです。出生数は女性の人数と1人当たりの出生数の掛け算なので、それぞれの変化の割合を足すと全体の変化になります。`,
  robust: (r) => `東京都を除いて20〜39歳を基準にすると、女性の人数の寄与は${n(r.robustness[2].value, 1)}%でした。県ごとに分けると、女性の人数の寄与の中央値は${n(r.baseline.medianPref, 1)}%です。女性の人数の減り方が大きい県が多く、そうした県では寄与も大きくなります。`,
  counter: (r) => `女性の人数の減少が出生数の減少の大部分を占める県もあります。${n(r.womenMajor)}県では、20〜39歳の女性の減少の寄与が半分を超えました。

${r.counter.slice(0, 3).map((c: any) => `- ${c.name}は女性の人数の寄与が${n(c.share)}%です`).join("\n")}

こうした県では、若い女性が地域に残るか戻るかが、出生数の行方に大きく関わります。一方で東京都では、女性の人数の寄与が${n(r.tokyoShare)}%とマイナスになります。20〜39歳の女性は増えたのに、出生数は減ったためです。出生数を増やす手だてを考えるときは、地域の状況によって効く場所が違うことになります。女性が集まる大都市では1人当たりの出生をどう支えるか、女性が減る地域では暮らし続けたいと思える仕事や住まいをどう用意するかが、問いの中心になります。`,
  limits: ["1人当たりの出生の減少を、結婚の減少と夫婦の子どもの減少に分けていません。", "2019〜2021年には感染症の流行の時期が含まれます。", "5年間の2時点の比較で、それ以前や以後の動きは扱っていません。", "内訳は足し算の分け方の一つで、女性の人数と1人当たりの出生が互いに影響し合うことは考えていません。"],
  data: `出生数は厚生労働省の人口動態調査、女性の人口は総務省の国勢調査の値です。`,
  closing: "県ごとの出生数と出生率は次のランキングで確かめられます。子育ての支援を調べるときは、出生数の増減の理由が地域で違うことを考えに入れてください。自分の町の状況は、市町村が公表する人口の資料で、女性の年齢別の人数と出生数を並べて見ると分かりやすくなります。",
});
