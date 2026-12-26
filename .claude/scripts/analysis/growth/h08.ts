import { custom, type CustomResult } from "./custom";
import { at, load, median, round, sum } from "./lib";
import { n, signed } from "./md";

interface R extends CustomResult {
  losers: number; grossLosers: number; winners: number; nonGrant: number; gapYear: number; grossShare: number; designatedGross: number;
  nagoya: { before: number; after: number }; donationTotal: number; deductionTotal: number; loserShare: number; top10Share: number;
  rows: Array<{ label: string; value: number; gross: number }>;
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
  metrics: [{ alias: "gift", key: "furusato-donation-amount-city", years: [2025] }, { alias: "cut", key: "furusato-tax-deduction-city", years: [2026] }, { alias: "pop", key: "total-population", years: [2020] }, { alias: "rev", key: "standard-fiscal-revenue-municipality", years: [2022] }, { alias: "dem", key: "standard-fiscal-demand-municipality", years: [2022] }],
  links: [["/themes/local-finance", "地方財政のテーマ"], ["/municipalities/ranking/furusato-donation-amount-city", "受入額の市区町村ランキング"]],
  sourceLinks: [["/municipalities/ranking/furusato-donation-amount-city", "ふるさと納税の受入額を市区町村で見る"], ["/municipalities/ranking/total-population", "人口を市区町村で見る"]],
  async run() {
    const gift = await load("furusato-donation-amount-city", "city"), cut = await load("furusato-tax-deduction-city", "city"), pop = await load("total-population", "city");
    const rev = await load("standard-fiscal-revenue-municipality", "city"), dem = await load("standard-fiscal-demand-municipality", "city");
    const isWard = (code: string) => code >= "13101" && code <= "13123";
    const items: Array<{ code: string; name: string; gift: number; cut: number; gross: number; net: number; pop: number; grant: boolean }> = [];
    for (const o of gift.values()) {
      const g = at(gift, o.code, 2025), c = at(cut, o.code, 2026), p = at(pop, o.code, 2020);
      if (g === null || c === null || !p) continue;
      const a = at(rev, o.code, 2022), b = at(dem, o.code, 2022);
      // 交付団体かどうかは 2022 年度の基準財政収入額が需要額を下回るかで見分ける (決定額そのものではない近似)。東京 23 区は不交付
      if (!isWard(o.code) && (a === null || b === null)) continue;
      const grant = !isWard(o.code) && a! < b!;
      items.push({ code: o.code, name: o.name, gift: g, cut: c, gross: g - c, net: g - c * (grant ? 0.25 : 1), pop: p, grant });
    }
    type T = (typeof items)[number];
    const losers = items.filter((i) => i.net < 0), winners = items.filter((i) => i.net > 0);
    const sorted = [...items].sort((a, b) => b.net - a.net);
    const gifts = [...items].sort((a, b) => b.gift - a.gift);
    const designated = items.filter((i) => BIG.includes(i.code));
    const rate = (xs: T[], key: "net" | "gross" = "net") => round((xs.filter((i) => i[key] < 0).length / xs.length) * 100, 1);
    const halfCost = items.filter((i) => i.gift * 0.5 - (i.gift - i.net) < 0).length;
    const nagoya = items.find((i) => i.code === "23100")!;
    const grossLosers = items.filter((i) => i.gross < 0).length;
    return {
      wards: 23, compensationRate: 75, costShare: 50, gapYear: 2022,
      n: items.length, losers: losers.length, grossLosers, winners: winners.length, nonGrant: items.filter((i) => !i.grant).length,
      donationTotal: round(sum(items.map((i) => i.gift)) / 1e8, 0), deductionTotal: round(sum(items.map((i) => i.cut)) / 1e8, 0),
      loserShare: rate(items), grossShare: rate(items, "gross"), top10Share: round((sum(gifts.slice(0, Math.round(items.length / 10)).map((i) => i.gift)) / sum(items.map((i) => i.gift))) * 100, 1),
      rows: BANDS.map(([label, lo, hi]) => { const xs = items.filter((i) => i.pop >= lo && i.pop < hi); return { label, value: rate(xs), gross: rate(xs, "gross") }; }),
      topWin: sorted.slice(0, 5).map((i) => ({ name: i.name, net: round(i.net / 1e8, 1) })),
      topLose: sorted.slice(-5).reverse().map((i) => ({ name: i.name, net: round(i.net / 1e8, 1) })),
      designated: { losers: designated.filter((i) => i.net < 0).length, total: designated.length },
      designatedGross: designated.filter((i) => i.gross < 0).length,
      nagoya: { before: round(nagoya.gross / 1e8, 1), after: round(nagoya.net / 1e8, 1) },
      baseline: { loserShare: rate(items), medianNet: round(median(items.map((i) => i.net)) / 1e8, 2) },
      robustness: [
        { case: "交付税の埋め合わせを入れる", value: losers.length },
        { case: "埋め合わせを入れない", value: grossLosers },
        { case: "受入額の半分を経費として引く", value: halfCost },
        { case: "東京23区を除く", value: losers.filter((i) => !isWard(i.code)).length },
      ],
      counter: designated.filter((i) => i.net < 0).sort((a, b) => a.net - b.net).map((i) => ({ name: i.name, net: round(i.net / 1e8, 1), grant: i.grant })),
    };
  },
  finding: (r) => `地方交付税の埋め合わせ (控除の${n(r.compensationRate)}%、交付団体だけ) を入れると、ふるさと納税の受入額が税収の減りを下回る町は${n(r.losers)}市区町村 (${n(r.loserShare, 1)}%) で、入れない場合の${n(r.grossLosers)}から大きく減る。政令指定都市は${n(r.designated.total)}市のうち${n(r.designated.losers)}市が下回る。`,
  caveats: ["交付団体かどうかは2022年度の基準財政収入額と需要額の大小で見分けた近似で、実際の交付税の決定とは一致しない町がありうる。", "返礼品の経費は含まない。受入額は2025年度、控除額は2025年の寄附に対する2026年度の課税で、期間が少しずれる。"],
  claims: (r) => [[`人口20万人以上では${n(r.rows[3].value, 1)}%が埋め合わせ後も下回る。`, "rows.3.value"], [`埋め合わせ後に下回る町は${n(r.losers)}。`, "losers"], [`埋め合わせ前に下回る町は${n(r.grossLosers)}。`, "grossLosers"], [`受入の上位1割の町が受入額の${n(r.top10Share, 1)}%を集める。`, "top10Share"]],
  figure: { name: "furusato-loser-share-population-bars", template: "grouped-bar", title: "人口の規模と受入が税収の減りを下回る町の割合", reads: "どの人口の区分でも、交付税の埋め合わせを入れると下回る町の割合が下がる", scope: "municipality", supports: ["rows.3.value"], alt: "人口の規模ごとの、受入額が税収の減りを下回る町の割合。交付税の埋め合わせを入れた場合と入れない場合", meta: "受入額が税収の減りを下回る市区町村の割合（%）・2025年度と2025年分", source: "ふるさと納税に関する現況調査・地方財政状況調査・国勢調査", rows: "rows", category: "label", series: [{ label: "埋め合わせを入れる", field: "value" }, { label: "埋め合わせを入れない", field: "gross" }], unit: "%", transform: "市区町村ごとに受入額から市町村民税の控除額を引く。埋め合わせを入れる場合は交付団体の控除額を4分の1にする。負の町の割合を2020年の人口の区分ごとに計算する", displaySources: [{ label: "ふるさと納税に関する現況調査" }, { label: "地方財政状況調査" }, { label: "国勢調査", surveyId: "census" }] },
  views: (r) => ({
    question: `埋め合わせ後に下回る町は${n(r.losers)}、上回る町は${n(r.winners)}。`,
    data: "ふるさと納税に関する現況調査の受入額 (2025年度) と市町村民税の控除額 (2026年度課税)、市町村の基準財政収入額と需要額 (2022年度)。",
    population: `値のそろう${n(r.n)}市区町村。うち不交付と見なした町は${n(r.nonGrant)}。`,
    robustness: `埋め合わせを入れない場合は${n(r.robustness[1].value)}、受入の半分を経費とすると${n(r.robustness[2].value)}、23区を除くと${n(r.robustness[3].value)}。`,
    measurement: "受入額と税収の減りの差は自治体の収支の一部で、返礼品の経費を含まない。",
    baseline: `市区町村の差の中央値は${n(r.baseline.medianNet, 2)}億円。`,
    counterexample: `政令指定都市のうち${n(r.designated.losers)}市は埋め合わせ後も下回る。`,
    limits: "交付団体の区分は近似で、実際の交付税の額は確かめていない。",
    figures: "人口の区分ごとに、埋め合わせの有無で割合がどう変わるかを読む。",
  }),
  title: "ふるさと納税で損している町は？交付税の埋め合わせまで入れて比べる", seoTitle: "ふるさと納税で損している自治体は？控除額と交付税の75%補填を比較",
  description: (r) => `受入額と住民税の控除額を市区町村ごとに比べました。交付税の埋め合わせを入れると、下回る町は${n(r.grossLosers)}から${n(r.losers)}に減ります。埋め合わせのない東京23区などは別です。`,
  lead: (r) => `**交付税の埋め合わせまで入れると、受入額が税収の減りを下回る町は、${n(r.n)}市区町村のうち${n(r.losers)}でした。** 割合では${n(r.loserShare, 1)}%です。埋め合わせを入れないと${n(r.grossLosers)}になり、町の損得の見え方は大きく変わります。同じ町でも、交付税を受けるかどうかで結果が入れ替わることがあります。

地方交付税を受ける町は、控除で減った市町村民税の${n(r.compensationRate)}%が交付税の計算で埋め合わされます。交付税を受けない町と東京23区には、この埋め合わせがありません ([練馬区の説明](https://www.city.nerima.tokyo.jp/kusei/zaisei/oshirase/hurusato.html))。市町村の税収を交付税の計算に入れる割合が75%であることは、[総務省の地方交付税の解説](https://www.soumu.go.jp/main_sosiki/c-zaisei/kouhu.html)に示されています。`,
  figureHeading: "人口の規模で分けて見る",
  reading: (r) => `${r.rows.map((x) => `${x.label}では、埋め合わせを入れると${n(x.value, 1)}%、入れないと${n(x.gross, 1)}%`).join("。")}の町が下回ります。

政令指定都市は、埋め合わせを入れないと${n(r.designated.total)}市のうち${n(r.designatedGross)}市が下回り、入れると${n(r.designated.losers)}市に減ります。名古屋市は、入れないと${signed(r.nagoya.before, 1)}億円、入れると${signed(r.nagoya.after, 1)}億円です。

埋め合わせ後に差が大きい町は${r.topWin.slice(0, 3).map((t) => `${t.name} (${signed(t.net, 1)}億円)`).join("、")}です。反対に${r.topLose.slice(0, 3).map((t) => `${t.name} (${signed(t.net, 1)}億円)`).join("、")}は、税収の減りが受入を大きく上回ります。`,
  method: `市区町村ごとに、2025年度の受入額から、2025年の寄附に対して2026年度に課税される市町村民税 (東京23区は特別区民税) の控除額を引きました。交付団体は控除額の4分の1だけを引きます。交付団体かどうかは、2022年度の基準財政収入額が需要額を下回るかで見分けました。東京23区は不交付として扱いました。都道府県民税の控除は含みません。人口は2020年の国勢調査の値です。

埋め合わせは翌年度以降の交付税の計算に反映されるため、この値は町の決算の収支そのものではありません。返礼品の経費も引いていません。`,
  robust: (r) => `受入の半分が返礼品や送料などの経費で出ていくと仮定すると、下回る町は${n(r.robustness[2].value)}に増えます。東京23区を除いた下回る町は${n(r.robustness[3].value)}です。経費の割合は町で違うため、この仮定は目安です。`,
  counter: (r) => `埋め合わせがあっても、大きな市の中には下回るところがあります。政令指定都市では次の市です。

${r.counter.slice(0, 5).map((c: any) => `- ${c.name}は${signed(c.net, 1)}億円です${c.grant ? "" : " (交付税を受けないと見なした市)"}`).join("\n")}

「町が損をしているか」は、交付税を受けているかどうかで大きく違います。自分の町の状況は、町の財政の資料で交付税の扱いを確かめてから読んでください。`,
  limits: ["交付団体の区分は2022年度の基準財政の値からの近似です。年度が変わると区分が変わる町があります。", "受入額は経費を引く前の金額です。町が自由に使える額ではありません。", "受入と控除は対象の期間が少し違います。町ごとの年による受入額の変動も大きく、1年の結果だけで町の状況を決めつけることはできません。"],
  data: `総務省のふるさと納税に関する現況調査と市町村の財政の値です。控除額は推計値を含みます。`,
  closing: "町ごとの受入額と人口は次のランキングで確かめられます。寄附先を選ぶときは、自分の住む町の税収が減ることも考えに入れられます。自分の町の状況は、町の決算の公表資料とあわせて読んでください。",
});
