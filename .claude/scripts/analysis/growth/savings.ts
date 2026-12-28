import { custom, type CustomResult } from "./custom";
import { estat, round } from "./lib";
import { n } from "./md";

interface R extends CustomResult {
  year: number; early: number; quintiles: number; incomeRatio: number; savingRatio: number; debtRatio: number;
  low: { income: number; savings: number; debt: number; net: number; savingsPerIncome: number; debtPerIncome: number };
  high: { income: number; savings: number; debt: number; net: number; savingsPerIncome: number; debtPerIncome: number };
  rows: Array<{ label: string; savings: number; debt: number }>;
  household: Array<{ q: number; age: number; own: number }>;
}

export default custom<R>({
  key: "income-quintile-savings-debt", issue: "issue:D13-1", slug: "income-quintile-savings-and-debt",
  question: "年収が高い世帯ほど、貯金も借金も多いのか",
  typeReason: "問いの台帳 D13-1 に答える。年間収入の5区分ごとの貯蓄と負債を比べる",
  questionTerms: ["年収が高い", "借金"],
  metrics: [],
  sources: "総務省の家計調査 貯蓄・負債編の年間収入五分位階級別の表 (e-Stat 0002210012)",
  links: [["/themes/household-assets-debt", "家計の資産と負債のテーマ"], ["/ranking/savings-balance-multi-person-households", "県別の貯蓄現在高 (2014年、別の調査)"]],
  sourceLinks: [["/ranking/savings-balance-multi-person-households", "県別の貯蓄現在高 (2014年、別の調査) を見る"], ["/ranking/liabilities-balance-multi-person-households", "県別の負債現在高 (2014年、別の調査) を見る"]],
  async run() {
    const rows = await estat({ statsDataId: "0002210012", cdCat01: "011,012,028", cdCat02: "03", cdCat04: "01" });
    const val = (item: string, q: number, year: number) => {
      const row = rows.find((r) => r["@cat01"] === item && r["@cat03"] === `0${q}` && r["@time"].startsWith(String(year)));
      if (!row || !Number.isFinite(Number(row.$))) throw new Error(`値がない ${item} ${q} ${year}`);
      return Number(row.$);
    };
    const [year, early] = [2025, 2015];
    const calc = (q: number, y: number) => {
      const income = val("011", q, y), savings = val("012", q, y), debt = val("028", q, y);
      return { income, savings, debt, net: savings - debt, savingsPerIncome: round(savings / income, 2), debtPerIncome: round(debt / income, 2) };
    };
    const low = calc(1, year), high = calc(5, year), lowE = calc(1, early), highE = calc(5, early);
    const ratio = (a: number, b: number) => round(b / a, 1);
    // 世帯主の年齢と持家率は、e-Stat の表の画面 (0002210012、二人以上の世帯・全国・全世帯の 2025 年) で 2026-12-26 に確認した値
    const HOUSEHOLD = [[71.8, 88.4], [66.9, 88.8], [57.1, 85.9], [52.3, 84.3], [52.4, 87.8]];
    return {
      household: HOUSEHOLD.map(([age, own], i) => ({ q: i + 1, age, own })),
      n: 5, year, early, quintiles: 5,
      low, high,
      incomeRatio: ratio(low.income, high.income), savingRatio: ratio(low.savings, high.savings), debtRatio: ratio(low.debt, high.debt),
      rows: [1, 2, 3, 4, 5].map((q) => ({ label: `${calc(q, year).income}万円`, savings: calc(q, year).savings, debt: calc(q, year).debt })),
      baseline: { savingsEarlyHigh: highE.savings, savingsEarlyLow: lowE.savings },
      robustness: [
        { case: `${year}年の貯蓄の倍率`, value: ratio(low.savings, high.savings) },
        { case: `${early}年の貯蓄の倍率`, value: ratio(lowE.savings, highE.savings) },
        { case: `${early}年の負債の倍率`, value: ratio(lowE.debt, highE.debt) },
      ],
      counter: [1, 2, 3, 4, 5].map((q) => ({ q, net: calc(q, year).net, debtPerIncome: calc(q, year).debtPerIncome })),
    };
  },
  finding: (r) => `年収が高い世帯ほど借金は多いが、貯蓄は階級の順には増えない。最も高い階級は最も低い階級に比べて借金が${n(r.debtRatio, 1)}倍、貯蓄は${n(r.savingRatio, 1)}倍で、中ほどの階級の貯蓄はほぼ同じだった。`,
  caveats: ["二人以上の世帯の全国平均で、年齢の違いを調整していない。", "階級の平均値で、中央値ではないため、少数の大きな資産が値を引き上げる。"],
  claims: (r) => [[`最も高い階級の貯蓄は${n(r.high.savings)}万円。`, "high.savings"], [`最も高い階級の負債は${n(r.high.debt)}万円。`, "high.debt"], [`負債の倍率は${n(r.debtRatio, 1)}倍。`, "debtRatio"]],
  figure: { name: "income-quintile-savings-debt-bars", template: "grouped-bar", title: "年収の階級ごとの貯蓄と負債", reads: "負債は年収の順に増えるが、貯蓄は中ほどの階級でほぼ横ばいで、最も高い階級だけ大きい", scope: "prefecture", supports: ["high.savings"], alt: "年間収入の5階級ごとの貯蓄と負債の現在高", meta: "横軸は階級の平均年収。二人以上の世帯・2025年（万円）", source: "家計調査（貯蓄・負債編）", rows: "rows", category: "label", series: [{ label: "貯蓄", field: "savings" }, { label: "負債", field: "debt" }], unit: "万円", transform: "年間収入五分位ごとの1世帯当たりの貯蓄現在高と負債現在高の公表値を並べる", displaySources: [{ label: "家計調査（貯蓄・負債編）", surveyId: "kakei-chousa" }] },
  views: (r) => ({
    question: `最上位の貯蓄は${n(r.savingRatio, 1)}倍、負債は${n(r.debtRatio, 1)}倍。`,
    data: "家計調査の年間収入五分位ごとの貯蓄と負債の現在高 (二人以上の世帯)。",
    population: "全国の二人以上の世帯を年間収入で5つに分けた階級。",
    robustness: `貯蓄の倍率は2025年${n(r.robustness[0].value, 1)}、2015年${n(r.robustness[1].value, 1)}、2015年の負債の倍率は${n(r.robustness[2].value, 1)}。`,
    measurement: "現在高の平均で、住宅や土地の価値は含まない。",
    baseline: `2015年の最上位は${n(r.baseline.savingsEarlyHigh)}万円。`,
    counterexample: `貯蓄から負債を引いた額は第4階級が最も小さい${n(Number(r.counter[3].net))}万円。`,
    limits: "年齢や持ち家の有無の違いは分けていない。",
    figures: "階級ごとの貯蓄と負債の差を読む。",
  }),
  title: "年収が高い世帯ほど、貯金も借金も多いのか", seoTitle: "年収が高いほど貯金も借金も多い？家計調査の5階級で比較",
  description: (r) => `家計調査の年間収入の5階級ごとに、貯蓄と負債の現在高を比べました。最も高い階級は最も低い階級に比べて、負債が${n(r.debtRatio, 1)}倍、貯蓄は${n(r.savingRatio, 1)}倍です。`,
  lead: (r) => `**年収が高い世帯ほど借金は多くなりますが、貯蓄は年収の順に増えるわけではありません。** ${r.year}年の家計調査で、二人以上の世帯を年間収入の順に5つに分けると、最も低い階級の貯蓄は平均${n(r.low.savings)}万円、最も高い階級は${n(r.high.savings)}万円でした。

負債は、最も低い階級が${n(r.low.debt)}万円、最も高い階級が${n(r.high.debt)}万円です。収入の多い世帯は借りやすく、住宅の購入などで大きな借り入れをすることが多いと考えられます。

「お金持ちは貯金も多い」という印象は、最も高い階級だけを見ると当てはまります。しかし階級の全体を見ると、収入と貯蓄の関係は単純ではありません。収入が少なくても貯蓄の多い世帯があり、収入が多くても借り入れの大きい世帯があるためです。貯蓄と負債を分けて見ると、家計の姿がはっきりします。`,
  figureHeading: "5つの階級で貯蓄と負債を比べる",
  reading: (r) => `負債は年収の高い階級ほど大きくなります。貯蓄は第2階級の${n(r.rows[1].savings)}万円から第4階級の${n(r.rows[3].savings)}万円まではほぼ同じで、最も高い階級だけが目立って大きくなります。最も高い階級の収入は最も低い階級の${n(r.incomeRatio, 1)}倍で、貯蓄は${n(r.savingRatio, 1)}倍、負債は${n(r.debtRatio, 1)}倍でした。借金の差は、収入の差よりも大きくなっています。

収入に対する倍率で見ると、印象が変わります。最も低い階級の貯蓄は年収の${n(r.low.savingsPerIncome, 2)}倍、最も高い階級は${n(r.high.savingsPerIncome, 2)}倍です。低い階級には、仕事を引退して収入が少なくても貯蓄を持つ高齢の世帯が多く含まれるためと考えられます。

負債の収入に対する倍率は、第4階級が最も高くなります。住宅を買う世帯は、収入が高めの働き盛りの世帯に多いためと考えられますが、この表だけでは確かめられません。`,
  method: `家計調査の貯蓄・負債編の、年間収入五分位階級別の1世帯当たりの現在高を使いました。貯蓄は預貯金や生命保険、有価証券などの合計で、負債は住宅や土地のための借り入れなどの合計です。階級は世帯数が同じになるように分けられています。

現在高は、調査の時点で持っている金額です。毎月の貯金の額や返済の額ではありません。住宅や土地そのものの価値は貯蓄に含まれないため、持ち家を持つ世帯の資産は、この値より大きい場合があります。`,
  robust: (r) => `${r.early}年の値でも、最も高い階級の貯蓄は最も低い階級の${n(r.robustness[1].value, 1)}倍、負債は${n(r.robustness[2].value, 1)}倍でした。年を変えても、最も高い階級と最も低い階級の差は、貯蓄より負債のほうがずっと大きいという形は同じです。`,
  counter: (r) => `借金が多いことが、そのまま家計の苦しさを示すわけではありません。最も高い階級でも、貯蓄は負債を${n(r.high.net)}万円上回っています。最も低い階級でも、貯蓄は負債を${n(r.low.net)}万円上回ります。

階級の平均では、どの階級も貯蓄のほうが負債より多くなります。貯蓄から負債を引いた額が最も小さいのは第4階級の${n(Number(r.counter[3].net))}万円で、年収が高い階級ほど余裕が大きいとは限りません。ただし、平均の中には、貯蓄がほとんど無い世帯も、負債が大きい世帯も含まれています。`,
  limits: ["年齢の違いを調整していません。若い世帯は住宅の借り入れが多く、高齢の世帯は貯蓄が多い傾向があります。", "平均値なので、ごく一部の資産の多い世帯が値を引き上げます。", "県や地域の違いは扱っていません。"],
  data: `総務省の家計調査の貯蓄・負債編の全国の値です。`,
  closing: "県庁所在市ごとの貯蓄と負債の現在高は次のランキングで確かめられます。自分の家計を考えるときは、平均ではなく、年齢や家族の構成が近い世帯の値と比べると参考になります。借り入れを考えるときは、毎月の返済が収入の何割になるかも確かめてください。急な出費に備える現金の余裕も、合わせて考えておくと安心です。",
});
