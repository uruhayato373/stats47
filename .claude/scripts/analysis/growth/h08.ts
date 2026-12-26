import { custom, type CustomResult } from "./custom";
import { at, load, median, round, sum } from "./lib";
import { n, signed } from "./md";

interface R extends CustomResult {
  losers: number; winners: number; donationTotal: number; deductionTotal: number; loserShare: number; top10Share: number;
  rows: Array<{ label: string; value: number }>;
  topWin: Array<{ name: string; net: number }>; topLose: Array<{ name: string; net: number }>;
  designated: { losers: number; total: number };
  wards: number; compensationRate: number; costShare: number;
}
const BIG = ["01100", "04100", "11100", "12100", "14100", "14130", "14150", "15100", "22100", "22130", "23100", "26100", "27100", "27140", "28100", "33100", "34100", "40100", "40130", "43100"];
const BANDS: Array<[string, number, number]> = [["1万人未満", 0, 1e4], ["1万〜5万人", 1e4, 5e4], ["5万〜20万人", 5e4, 2e5], ["20万人以上", 2e5, Infinity]];

export default custom<R>({
  key: "furusato-net-by-town", issue: "issue:H08", slug: "furusato-donation-deduction-balance-municipalities",
  question: "ふるさと納税で得をしている町・損をしている町はどこか",
  typeReason: "問いの台帳 H08 に答える。受入額と住民税の控除額を市区町村ごとに差し引いて比べる",
  questionTerms: ["ふるさと納税", "町"],
  metrics: [{ alias: "gift", key: "furusato-donation-amount-city", years: [2025] }, { alias: "cut", key: "furusato-tax-deduction-city", years: [2026] }, { alias: "pop", key: "total-population", years: [2020] }],
  links: [["/themes/local-finance", "地方財政のテーマ"], ["/municipalities/ranking/furusato-donation-amount-city", "受入額の市区町村ランキング"]],
  sourceLinks: [["/municipalities/ranking/furusato-donation-amount-city", "ふるさと納税の受入額を市区町村で見る"], ["/municipalities/ranking/total-population", "人口を市区町村で見る"]],
  async run() {
    const gift = await load("furusato-donation-amount-city", "city"), cut = await load("furusato-tax-deduction-city", "city"), pop = await load("total-population", "city");
    const items: Array<{ code: string; name: string; gift: number; cut: number; net: number; pop: number }> = [];
    for (const o of gift.values()) {
      const g = at(gift, o.code, 2025), c = at(cut, o.code, 2026), p = at(pop, o.code, 2020);
      if (g === null || c === null || !p) continue;
      items.push({ code: o.code, name: o.name, gift: g, cut: c, net: g - c, pop: p });
    }
    const losers = items.filter((i) => i.net < 0), winners = items.filter((i) => i.net > 0);
    const sorted = [...items].sort((a, b) => b.net - a.net);
    const gifts = [...items].sort((a, b) => b.gift - a.gift);
    const designated = items.filter((i) => BIG.includes(i.code));
    const rate = (xs: typeof items) => round((xs.filter((i) => i.net < 0).length / xs.length) * 100, 1);
    const halfCost = items.filter((i) => i.gift * 0.5 - i.cut < 0).length;
    return {
      wards: 23, compensationRate: 75, costShare: 50,
      n: items.length, losers: losers.length, winners: winners.length,
      donationTotal: round(sum(items.map((i) => i.gift)) / 1e8, 0), deductionTotal: round(sum(items.map((i) => i.cut)) / 1e8, 0),
      loserShare: rate(items), top10Share: round((sum(gifts.slice(0, Math.round(items.length / 10)).map((i) => i.gift)) / sum(items.map((i) => i.gift))) * 100, 1),
      rows: BANDS.map(([label, lo, hi]) => ({ label, value: rate(items.filter((i) => i.pop >= lo && i.pop < hi)) })),
      topWin: sorted.slice(0, 5).map((i) => ({ name: i.name, net: round(i.net / 1e8, 1) })),
      topLose: sorted.slice(-5).reverse().map((i) => ({ name: i.name, net: round(i.net / 1e8, 1) })),
      designated: { losers: designated.filter((i) => i.net < 0).length, total: designated.length },
      baseline: { loserShare: rate(items), medianNet: round(median(items.map((i) => i.net)) / 1e8, 2) },
      robustness: [
        { case: "受入額から控除額を引く", value: losers.length },
        { case: "受入額の半分を経費として引く", value: halfCost },
        { case: "東京23区を除く", value: losers.filter((i) => !(i.code >= "13101" && i.code <= "13123")).length },
      ],
      counter: items.filter((i) => i.pop >= 2e5 && i.net > 0).sort((a, b) => b.net - a.net).slice(0, 5).map((i) => ({ name: i.name, net: round(i.net / 1e8, 1) })),
    };
  },
  finding: (r) => `ふるさと納税の受入額が住民税の控除額を下回る町は${n(r.losers)}市区町村 (${n(r.loserShare, 1)}%)。大きな市ほどその割合が高く、政令指定都市は${n(r.designated.total)}市のうち${n(r.designated.losers)}市が下回る。`,
  caveats: ["控除額は市町村民税の分だけで、地方交付税による埋め合わせと返礼品の経費を含まない。", "受入額は2025年度、控除額は2025年の寄附に対する2026年度の課税で、期間が少しずれる。"],
  claims: (r) => [[`受入額が控除額を下回る町は${n(r.losers)}。`, "losers"], [`受入の上位1割の町が受入額の${n(r.top10Share, 1)}%を集める。`, "top10Share"], [`人口20万人以上では${n(r.rows[3].value, 1)}%が受入より控除が大きい。`, "rows.3.value"]],
  figure: { name: "furusato-loser-share-population-bars", template: "grouped-bar", title: "人口の規模と受入が控除を下回る町の割合", reads: "人口が多い区分ほど、受入額が控除額を下回る町の割合が高い", scope: "municipality", supports: ["rows.3.value"], alt: "人口の規模ごとの、受入額が控除額を下回る町の割合", meta: "受入額が控除額を下回る市区町村の割合（%）・2025年度と2025年分", source: "ふるさと納税に関する現況調査・国勢調査", rows: "rows", category: "label", series: [{ label: "下回る町の割合", field: "value" }], unit: "%", transform: "市区町村ごとに受入額から市町村民税の控除額を引き、負の町の割合を2020年の人口の区分ごとに計算する", displaySources: [{ label: "ふるさと納税に関する現況調査" }, { label: "国勢調査", surveyId: "census" }] },
  views: (r) => ({
    question: `受入が控除を下回る町は${n(r.losers)}、上回る町は${n(r.winners)}。`,
    data: "ふるさと納税に関する現況調査の受入額 (2025年度) と市町村民税の控除額 (2026年度課税)。",
    population: `値のそろう${n(r.n)}市区町村。`,
    robustness: `控除を引くと下回る町は${n(r.robustness[0].value)}、受入の半分を経費とすると${n(r.robustness[1].value)}、23区を除くと${n(r.robustness[2].value)}。`,
    measurement: "受入額と控除額の差は自治体の収支の一部で、交付税の調整と経費を含まない。",
    baseline: `市区町村の差の中央値は${n(r.baseline.medianNet, 2)}億円。`,
    counterexample: `人口20万人以上でも受入が控除を上回る市が${n(r.counter.length)}以上ある。`,
    limits: "地方交付税の埋め合わせ後の実質の損得は、この値からは出せない。",
    figures: "人口の区分ごとの下回る町の割合を読む。",
  }),
  title: "ふるさと納税で得をしている町、損をしている町", seoTitle: "ふるさと納税で損している自治体は？受入額と住民税控除の差",
  description: (r) => `全国の市区町村で、ふるさと納税の受入額と住民税の控除額を差し引きました。下回る町は${n(r.losers)}あり、大きな市ほどその割合が高くなります。交付税の埋め合わせは含みません。`,
  lead: (r) => `**受入額より住民税の控除額のほうが大きい町は、${n(r.n)}市区町村のうち${n(r.losers)}ありました。** 割合では${n(r.loserShare, 1)}%です。ふるさと納税は、寄附を集める町の収入になる一方で、寄附をした人が住む町の税収を減らします。

受入額の合計は${n(r.donationTotal)}億円、市町村民税の控除額の合計は${n(r.deductionTotal)}億円です。受入は一部の町に集まっていて、上位1割の町が受入額の${n(r.top10Share, 1)}%を占めます。`,
  figureHeading: "人口の規模で分けて見る",
  reading: (r) => `人口の多い区分ほど、受入が控除を下回る町の割合が高くなります。${r.rows.map((x) => `${x.label}では${n(x.value, 1)}%`).join("、")}です。政令指定都市は${n(r.designated.total)}市のうち${n(r.designated.losers)}市が下回ります。

受入と控除の差が大きい町は${r.topWin.slice(0, 3).map((t) => `${t.name} (${signed(t.net, 1)}億円)`).join("、")}です。反対に${r.topLose.slice(0, 3).map((t) => `${t.name} (${signed(t.net, 1)}億円)`).join("、")}は、控除が受入を大きく上回ります。`,
  method: `市区町村ごとに、2025年度の受入額から、2025年の寄附に対して2026年度に課税される市町村民税 (東京23区は特別区民税) の控除額を引きました。都道府県民税の控除は含みません。人口は2020年の国勢調査の値で区分しています。

ここで出している差は、町の収入が増えた額と税収が減った額を並べたものです。町の実際の収支を示す決算の値ではありません。実際には、寄附を受けた町は返礼品の費用を払い、控除で税収が減った町の多くは交付税で一部を補われます。`,
  robust: (r) => `受入額には返礼品や送料などの経費が含まれます。受入の半分が経費で出ていくと仮定すると、下回る町は${n(r.robustness[1].value)}に増えます。東京の23区を除いても下回る町は${n(r.robustness[2].value)}あり、特定の地域だけの結果ではありません。`,
  counter: (r) => `大きな市がすべて下回るわけではありません。人口20万人以上でも、受入が控除を大きく上回る市があります。

${r.counter.slice(0, 4).map((c: any) => `- ${c.name}は受入が控除を${n(c.net, 1)}億円上回ります`).join("\n")}

返礼品にできる特産品があるかどうかや、募集の力の入れ方で、町の規模が同じでも結果は大きく違います。

人口の少ない町ほど、寄附をする住民の数が少ないので控除の額も小さくなり、返礼品で少しの寄附を集めれば差がプラスになりやすくなります。大きな市は住民が多く、ほかの町へ寄附する人も多いため、控除の額が大きくなります。町の得と損の違いは、この人数の非対称から生まれる部分が大きいと考えられます。`,
  limits: ["地方交付税を受けている町は、控除による税収の減りの75%が交付税の計算で埋め合わされます。交付税を受けない東京23区などは埋め合わせがありません。実質の損得はこの差より小さくなる町があります。", "受入額は経費を引く前の金額です。町が自由に使える額ではありません。", "受入と控除は対象の期間が少し違います。町ごとの年による受入額の変動も大きく、1年の結果だけで町の状況を決めつけることはできません。返礼品の制度の見直しで、翌年の受入額が大きく変わる町もあります。"],
  data: `総務省のふるさと納税に関する現況調査の市区町村の値です。控除額は推計値を含みます。`,
  closing: "町ごとの受入額と人口は次のランキングで確かめられます。寄附先を選ぶときは、自分の住む町の税収が減ることも考えに入れられます。自分の町の状況は、町の決算の公表資料とあわせて読むと、埋め合わせの後の影響まで確かめられます。",
});
