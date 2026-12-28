import { custom, type CustomResult } from "./custom";
import { at, bootstrapCorrelation, load, median, pearson, round } from "./lib";
import { n, signed } from "./md";

interface R extends CustomResult {
  rows: Array<{ label: string; value: number }>;
  fastSmall: Array<{ name: string; aging: number; count: number; per: number }>;
  speedRows: Array<{ label: string; count: number; per: number; aging: number }>;
  counts: number; perCapita2019: number; perCapita2023: number; perCapitaExTokyo2019: number; perCapitaExTokyo2023: number;
  interval2019: { low: number; high: number }; interval2023: { low: number; high: number };
  confidenceLevel: number; minChange: number; gap: Array<{ name: string; count: number; per: number; pop: number }>; medianChange2019: number; medianChange2023: number;
}

export default custom<R>({
  key: "ambulance-calls-aging", issue: "issue:F10-1", slug: "ambulance-calls-increase-aging",
  question: "救急出動が大きく増えた県は、高齢化が急に進んだ県なのか",
  typeReason: "救急出動の増え方と65歳以上の割合の上がり方の関係を、件数と人口当たり、終点の年を変えて比べる",
  questionTerms: ["救急出動", "高齢化"],
  metrics: [{ alias: "calls", key: "ambulance-dispatch-count", years: [2013, 2019, 2023] }, { alias: "pop", key: "total-population", years: [2013, 2019, 2023] }, { alias: "old", key: "ratio-65-plus", years: [2013, 2019, 2023] }],
  links: [["/themes/healthcare", "医療のテーマ"], ["/ranking/ambulance-dispatch-count", "救急出動件数の県別ランキング"]],
  sourceLinks: [["/ranking/ambulance-dispatch-count", "救急出動の件数を県別に見る"], ["/ranking/ratio-65-plus", "65歳以上の割合を県別に見る"]],
  async run() {
    const calls = await load("ambulance-dispatch-count"), pop = await load("total-population"), old = await load("ratio-65-plus");
    const rows = (end: number) => [...calls.keys()].sort().map((code) => {
      const must = (m: typeof calls, y: number) => { const v = at(m, code, y); if (v === null) throw new Error(`値がない ${code} ${y}`); return v; };
      return { code, name: calls.get(code)!.name,
        x: must(old, end) - must(old, 2013),
        count: (must(calls, end) / must(calls, 2013) - 1) * 100,
        per: (must(calls, end) / must(pop, end) / (must(calls, 2013) / must(pop, 2013)) - 1) * 100 };
    });
    const r19 = rows(2019), r23 = rows(2023);
    type T = typeof r23;
    const corr = (xs: T, key: "count" | "per") => round(pearson(xs.map((p) => p.x), xs.map((p) => p[key])), 2);
    const ci = (xs: T) => { const c = bootstrapCorrelation(xs.map((p) => p.x), xs.map((p) => p.per)); return { low: round(c.low, 2), high: round(c.high, 2) }; };
    const noTokyo = (xs: T) => xs.filter((p) => p.code !== "13000");
    const v = { counts: corr(r23, "count"), perCapita2019: corr(r19, "per"), perCapita2023: corr(r23, "per"), perCapitaExTokyo2019: corr(noTokyo(r19), "per"), perCapitaExTokyo2023: corr(noTokyo(r23), "per") };
    const byAging = [...r23].sort((a, b) => a.x - b.x || a.code.localeCompare(b.code));
    const speedRows = ([["ゆるい", byAging.slice(0, 16)], ["中くらい", byAging.slice(16, 31)], ["急", byAging.slice(31)]] as const).map(([label, xs]) => ({ label, count: round(median(xs.map((x) => x.count)), 1), per: round(median(xs.map((x) => x.per)), 1), aging: round(median(xs.map((x) => x.x)), 2) }));
    // 高齢化が急な区分で、件数の増え方が小さい県
    const fastSmall = [...byAging.slice(31)].sort((a, b) => a.count - b.count).slice(0, 2).map((x) => ({ name: x.name, aging: round(x.x, 1), count: round(x.count, 1), per: round(x.per, 1) }));
    return {
      fastSmall,
      speedRows, minCount: round(Math.min(...r23.map((p) => p.count)), 1), medianCount2023: round(median(r23.map((p) => p.count)), 1),
      confidenceLevel: 95, n: r23.length, ...v, interval2019: ci(r19), interval2023: ci(r23),
      gap: [...r23].sort((a, b) => b.per - b.count - (a.per - a.count)).slice(0, 3).map((p) => ({ name: p.name, count: round(p.count, 1), per: round(p.per, 1), pop: round((at(pop, p.code, 2023)! / at(pop, p.code, 2013)! - 1) * 100, 1) })),
      minChange: round(Math.min(...r23.map((p) => p.per)), 1), medianChange2019: round(median(r19.map((p) => p.per)), 2), medianChange2023: round(median(r23.map((p) => p.per)), 2),
      rows: [
        { label: "人口比 2023まで", value: v.perCapita2023 },
        { label: "人口比 2019まで", value: v.perCapita2019 },
        { label: "件数 2023まで", value: v.counts },
      ],
      baseline: { perCapita2023: v.perCapita2023, medianChange2023: round(median(r23.map((p) => p.per)), 2) },
      robustness: [
        { case: "件数の増減率 (2013→2023年)", value: v.counts },
        { case: "人口当たり (2013→2019年)", value: v.perCapita2019 },
        { case: "人口当たり (2013→2019年、東京都を除く)", value: v.perCapitaExTokyo2019 },
        { case: "人口当たり (2013→2023年、東京都を除く)", value: v.perCapitaExTokyo2023 },
      ],
      counter: [...r23].filter((p) => p.x < median(r23.map((q) => q.x))).sort((a, b) => b.per - a.per).slice(0, 3).map((p) => ({ name: p.name, change: round(p.per, 1), aging: round(p.x, 2) })),
    };
  },
  finding: (r) => `救急出動の増え方と高齢化の速さの関係は、測り方で消える。人口当たりで2023年まで比べると相関係数は${n(r.perCapita2023, 2)}だが、件数で比べると${n(r.counts, 2)}、感染症の流行前の2019年までにすると${n(r.perCapita2019, 2)} (95%の幅${n(r.interval2019.low, 2)}〜${n(r.interval2019.high, 2)}) になる。`,
  caveats: ["2023年は感染症の流行や暑さの影響で出動が多かった年を含む。", "出動件数は同じ人の複数回の利用を含む。"],
  claims: (r) => [[`高齢化がゆるい区分の人口当たりの出動の増減率の中央値は${signed(r.speedRows[0].per, 1)}%。`, "speedRows.0.per"], [`件数の増減率との相関は${n(r.counts, 2)}。`, "counts"], [`人口当たり2019年までの相関は${n(r.perCapita2019, 2)}。`, "perCapita2019"], [`人口当たり2023年までの相関は${n(r.perCapita2023, 2)}。`, "perCapita2023"]],
  moreFigures: [{ name: "aging-speed-ambulance-change-bars", template: "grouped-bar", scope: "prefecture", title: "高齢化の速さ別の救急出動の増え方", reads: "65歳以上の割合の上がり方がゆるい県でも急な県でも、救急出動は大きく増えた", supports: ["speedRows.0.per"], alt: "65歳以上の割合の上がり方で3つに分けた県の、救急出動の件数と人口当たりの増減率の中央値", meta: "増減率の中央値（%）・2013年から2023年", source: "救急・救助の現況・人口推計", rows: "speedRows", category: "label", series: [{ label: "件数", field: "count" }, { label: "人口当たり", field: "per" }], unit: "%", transform: "65歳以上の割合の上昇幅で47都道府県を3区分し、区分ごとの救急出動の件数と人口当たり件数の増減率の中央値を計算する", displaySources: [{ label: "救急・救助の現況" }, { label: "人口推計" }] }],
  figure: { name: "aging-ambulance-change-bars", template: "grouped-bar", scope: "prefecture", title: "測り方ごとの高齢化との相関係数", reads: "人口当たりで2023年まで測ると正の相関があるが、件数や2019年までにすると弱くなる", supports: ["perCapita2023"], alt: "高齢化の速さと救急出動の増え方の相関係数を、測り方ごとに比べた図", meta: "65歳以上の割合の上昇との相関係数・47都道府県・2013年から", source: "救急・救助の現況・人口推計", rows: "rows", category: "label", series: [{ label: "相関係数", field: "value" }], unit: "r", transform: "2013年から終点の年までの65歳以上の割合の上昇と、件数または人口当たり件数の増減率の相関係数を47都道府県で計算する", displaySources: [{ label: "救急・救助の現況" }, { label: "人口推計" }] },
  views: (r) => ({
    question: `相関係数は人口当たり2023年まで${n(r.perCapita2023, 2)}、2019年まで${n(r.perCapita2019, 2)}、件数${n(r.counts, 2)}。`,
    data: "消防庁の救急出動件数、人口推計、65歳以上の割合 (2013年・2019年・2023年)。",
    population: `${n(r.n)}都道府県。`,
    robustness: `東京都を除くと2019年まで${n(r.perCapitaExTokyo2019, 2)}、2023年まで${n(r.perCapitaExTokyo2023, 2)}。`,
    measurement: "救急の需要は出動件数とその人口当たりの値、高齢化は65歳以上の割合の変化で測った。",
    baseline: `人口当たりの出動の増減率の中央値は2023年まで${signed(r.medianChange2023, 2)}%。`,
    counterexample: `高齢化がゆるい側でも出動が大きく増えた県が${n(r.counter.length)}以上ある。`,
    limits: "出動の理由 (急病、けが、転院) と年齢は分けていない。",
    figures: "測り方ごとの相関係数の違いを読む。",
  }),
  title: "救急出動が増えた県は、高齢化が進んだ県なのか", seoTitle: "救急車の出動増は高齢化が原因？測り方を変えて47都道府県で比較",
  description: () => "救急出動の増え方と65歳以上の割合の上がり方を47都道府県で比べました。件数か人口当たりか、終点が2019年か2023年かで、関係の見え方が変わります。",
  lead: (r) => `**高齢化が急な県ほど救急出動が増えた、とは言い切れません。** 2013年からの人口当たりの出動の増え方を2023年まで比べると、65歳以上の割合の上がり方との相関係数は${n(r.perCapita2023, 2)}です。ところが件数の増え方で比べると${n(r.counts, 2)}、終点を感染症の流行前の2019年にすると${n(r.perCapita2019, 2)}で、関係はほとんど見えないか、偶然と区別できません。

高齢化がゆるい側の県でも出動は増えていて、人口当たりの増減率の中央値は2023年まで${signed(r.medianChange2023, 2)}%でした。`,
  figureHeading: "測り方ごとの相関係数",
  reading: (r) => `件数の増え方は、人口が減った県では小さくなります。人口当たりにすると分母の人口が減る分だけ増え方が大きく出るため、人口が減って高齢化が進んだ県が上に並びやすくなります。高齢化との相関は、この分母の効果を含んでいる可能性があります。件数と人口当たりの値の開きが大きい県は次のとおりです。

${r.gap.map((g) => `- ${g.name}は人口が${signed(g.pop, 1)}%で、件数は${signed(g.count, 1)}%、人口当たりは${signed(g.per, 1)}%です`).join("\n")}

2019年までの相関の95%の幅は${n(r.interval2019.low, 2)}から${n(r.interval2019.high, 2)}で、0を含みます。2023年までの幅は${n(r.interval2023.low, 2)}から${n(r.interval2023.high, 2)}です。`,
  method: `件数は消防庁の救急・救助の現況の県の値、人口は各年の人口推計の値です。2013年から2019年と2013年から2023年の、件数の増減率と人口当たり件数の増減率を出し、同じ期間の65歳以上の割合の上昇幅 (ポイント) との相関係数を47都道府県で計算しました。`,
  robust: (r) => `東京都を除くと、人口当たりの相関係数は2019年までで${n(r.perCapitaExTokyo2019, 2)}、2023年までで${n(r.perCapitaExTokyo2023, 2)}でした。2023年までの比較でも、東京都を含むかどうかで値は変わります。

終点を2019年にした比較は、2020年以降の感染症の流行の影響を避けるためです。2023年の件数には流行や暑さの影響が残っている可能性があり、その影響が県ごとに違うと、高齢化の速さとの関係のように見えることがあります。人口当たりの出動の増減率の中央値は、2019年までが${signed(r.medianChange2019, 2)}%、2023年までが${signed(r.medianChange2023, 2)}%でした。後の4年の伸びが大きいため、終点の選び方で県の順番も入れ替わります。`,
  counter: (r) => `高齢化の進み方が中央値より小さくても、出動が大きく増えた県があります。

${r.counter.map((c: any) => `- ${c.name}は65歳以上の割合の上昇が${n(c.aging, 2)}ポイントで、人口当たりの出動は${signed(c.change, 1)}%でした`).join("\n")}

熱中症の増加や単身の高齢者の増加など、割合に表れない要因が考えられますが、ここでは確かめていません。

この結果は、高齢の人ほど救急車を呼ぶことが少ないという意味ではありません。県全体の増え方の違いを、高齢化の速さの違いだけでは説明しきれないという意味です。個人の利用のしかたを調べるには、年齢別の搬送の記録が必要です。`,
  limits: ["出動の理由は分けていません。急病、けが、病院どうしの転院では、高齢化との結びつき方が違う可能性があります。", "65歳以上の割合は、75歳以上の急増の度合いを直接は表しません。", "出動の多さは、近くの診療所や夜間の相談窓口の有無にも左右されます。"],
  data: `救急出動は総務省消防庁の救急・救助の現況、人口は総務省の人口推計の値です。`,
  closing: "県ごとの出動件数と高齢者の割合は次のランキングで確かめられます。急な体調不良で迷うときは、地域の救急の相談の番号も使えます。",
});
