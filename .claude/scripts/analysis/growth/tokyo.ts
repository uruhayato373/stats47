import { custom, type CustomResult } from "./custom";
import { estat, round } from "./lib";
import { n, signed } from "./md";

const AREA = ["11000", "12000", "13000", "14000"];
const GROUPS: Array<[string, string[]]> = [["0〜14歳", ["201", "202", "203"]], ["15〜19歳", ["204"]], ["20〜24歳", ["205"]], ["25〜29歳", ["206"]], ["30〜39歳", ["207", "208"]], ["40歳以上", ["209", "210", "211", "212", "213", "214", "215", "216", "217", "218", "402"]]];

interface R extends CustomResult {
  childByPref: Array<{ name: string; net: number }>;
  year: number; before: number; change: number; olderShare: number; children: number; fortyPlus: number; net: number; netBefore: number; twenties: number; twentiesShare: number; inShare: number; outShare: number; olderShare2018: number; base2018: number; childrenNet: number; thirtiesNet: number; prefectures: number; wide: number; hundred: number;
  rows: Array<{ label: string; before: number; now: number }>;
}

export default custom<R>({
  key: "tokyo-area-inflow-age", issue: "issue:B11-2", slug: "tokyo-area-net-inflow-by-age",
  question: "東京圏に入ってくるのは、何歳の人なのか",
  typeReason: "東京圏の転入超過を年齢の区分に分け、感染症の前後で比べる",
  questionTerms: ["東京圏", "何歳"],
  metrics: [],
  sources: "総務省の住民基本台帳人口移動報告の年齢階級別の表 (e-Stat 0003420482)",
  links: [["/themes/population-dynamics", "人口の動きのテーマ"], ["/ranking/net-migration-aged-20s", "20代の転入超過の県別ランキング"]],
  sourceLinks: [["/ranking/net-migration-aged-20s", "20代の転入超過を県別に見る"], ["/ranking/net-migration-aged-30s", "30代の転入超過を県別に見る"]],
  async run() {
    const rows = await estat({ statsDataId: "0003420482", cdCat02: "0", cdCat03: "61000", cdTab: "04" });
    const value = (area: string, age: string, year: number) => {
      const row = rows.find((r) => r["@area"] === area && r["@cat01"] === age && r["@time"].startsWith(String(year)));
      return row && Number.isFinite(Number(row.$)) ? Number(row.$) : 0;
    };
    const [before, year] = [2019, 2025];
    const flows = await estat({ statsDataId: "0003420482", cdCat02: "0", cdCat03: "61000", cdTab: "02,03" });
    const flowShare = (tab: string) => {
      const sumOf = (ages: string[]) => flows.filter((r) => AREA.includes(r["@area"]) && ages.includes(r["@cat01"]) && r["@tab"] === tab && r["@time"].startsWith("2025")).reduce((t, r) => t + Number(r.$), 0);
      return (sumOf(["205", "206"]) / sumOf(["000"])) * 100;
    };
    const net = (ages: string[], y: number) => AREA.reduce((s, a) => s + ages.reduce((t, g) => t + value(a, g, y), 0), 0);
    const all = (y: number) => net(["000"], y);
    for (const y of [before, year]) {
      const parts = GROUPS.reduce((s, [, ages]) => s + net(ages, y), 0);
      if (Math.abs(parts - all(y)) > 10) throw new Error(`年齢の区分の合計が総数と合わない ${y}: ${parts} ${all(y)}`);
    }
    const shares = GROUPS.map(([, ages]) => (net(ages, year) / all(year)) * 100);
    const twenties = net(["205", "206"], year);
    const twentiesShareOf = (y: number) => (net(["205", "206"], y) / all(y)) * 100;
    return {
      inShare: round(flowShare("02"), 1), outShare: round(flowShare("03"), 1), base2018: 2018,
      olderShare2018: round((((net(GROUPS[0][1], 2018) - net(GROUPS[0][1], year)) + (net(GROUPS[4][1], 2018) - net(GROUPS[4][1], year)) + (net(GROUPS[5][1], 2018) - net(GROUPS[5][1], year))) / (all(2018) - all(year))) * 100, 0),
      n: AREA.length, prefectures: AREA.length, year, before, net: all(year), netBefore: all(before),
      change: all(before) - all(year),
      olderShare: round((((net(GROUPS[0][1], before) - net(GROUPS[0][1], year)) + (net(GROUPS[4][1], before) - net(GROUPS[4][1], year)) + (net(GROUPS[5][1], before) - net(GROUPS[5][1], year))) / (all(before) - all(year))) * 100, 0),
      children: Math.abs(net(GROUPS[0][1], year)), fortyPlus: Math.abs(net(GROUPS[5][1], year)),
      twenties, twentiesShare: round((twenties / all(year)) * 100, 0), childrenNet: net(GROUPS[0][1], year), thirtiesNet: net(GROUPS[4][1], year), wide: 15, hundred: 100,
      rows: GROUPS.map(([label, ages]) => ({ label, before: net(ages, before), now: net(ages, year) })),
      shares: Object.fromEntries(GROUPS.map(([label], i) => [label, round(shares[i], 1)])),
      baseline: { netBefore: all(before), twentiesShareBefore: round(twentiesShareOf(before), 1) },
      robustness: [
        { case: `${year}年の20代の割合`, value: round(twentiesShareOf(year), 1) },
        { case: `${before}年の20代の割合`, value: round(twentiesShareOf(before), 1) },
        { case: `${year}年の15〜29歳の割合`, value: round((net(["204", "205", "206"], year) / all(year)) * 100, 1) },
      ],
      counter: GROUPS.filter(([, ages]) => net(ages, year) < 0).map(([label, ages]) => ({ label, outflow: Math.abs(net(ages, year)) })),
      childByPref: AREA.map((a, i) => ({ name: ["埼玉県", "千葉県", "東京都", "神奈川県"][i], net: GROUPS[0][1].reduce((t, g) => t + value(a, g, year), 0) })),
    };
  },
  finding: (r) => `東京圏で差し引きで増える人は何歳かを見ると、${r.year}年の転入超過${n(r.net)}人の大半は20代で${n(r.twenties)}人にのぼる。転入者そのものに占める20代は${n(r.inShare, 1)}%で、転出者でも${n(r.outShare, 1)}%を占める。`,
  caveats: ["日本人の移動で、外国人の移動は含まない。", "転入超過は差し引きの数で、入ってくる人の数ではない。転入者と転出者の構成には、東京圏の中の移動も含まれる。", "東京圏は埼玉、千葉、東京、神奈川の4都県の合計で、圏内の移動は相殺される。"],
  claims: (r) => [[`超過の減少のうち30代以上と子どもが${n(r.olderShare)}%。`, "olderShare"], [`東京圏の転入超過は${n(r.net)}人。`, "net"], [`20代は${n(r.twentiesShare)}%。`, "twentiesShare"], [`30代は${n(r.thirtiesNet)}人。`, "thirtiesNet"]],
  figure: { name: "tokyo-inflow-age-group-bars", template: "grouped-bar", title: "東京圏の転入超過の年齢の内訳", reads: "20〜24歳と25〜29歳が転入超過の中心で、子どもは転出超過になっている", scope: "prefecture", supports: ["net"], alt: "東京圏の年齢区分ごとの転入超過数の2019年と2025年", meta: "日本人の転入超過数（人）・東京圏の4都県", source: "住民基本台帳人口移動報告", rows: "rows", category: "label", series: [{ label: "2019年", field: "before" }, { label: "2025年", field: "now" }], unit: "人", transform: "埼玉、千葉、東京、神奈川の年齢階級ごとの転入超過数を足して比べる", displaySources: [{ label: "住民基本台帳人口移動報告" }] },
  views: (r) => ({
    question: `${r.year}年の超過は${n(r.net)}人、20代が${n(r.twentiesShare)}%。`,
    data: "住民基本台帳人口移動報告の年齢階級別の日本人の転入超過数 (2019年・2025年)。",
    population: "東京圏の4都県の合計。",
    decomposition: "年齢区分の転入超過の合計は総数と一致し、割合の合計は100%。",
    robustness: `20代の割合は${r.year}年${n(r.robustness[0].value, 1)}%、2019年${n(r.robustness[1].value, 1)}%、15〜29歳では${n(r.robustness[2].value, 1)}%。`,
    measurement: "転入超過は出入りの差で、出入りの総数ではない。",
    baseline: `2019年の超過は${n(r.baseline.netBefore)}人で、20代の割合は${n(r.baseline.twentiesShareBefore, 1)}%。`,
    counterexample: `${r.year}年に転出超過の年齢区分が${n(r.counter.length)}ある。`,
    limits: "移動の理由や職業は分からない。",
    figures: "年齢区分ごとの2時点の超過数を読む。",
  }),
  title: "東京圏で差し引き増える人は、何歳が中心なのか", seoTitle: "東京一極集中は何歳が中心？転入超過を年齢別に分解",
  description: (r) => `${r.year}年の東京圏の日本人の転入超過を年齢で分けると、差し引きで増える人の大半は20代です。転入者そのものに占める20代は${n(r.inShare, 1)}%です。`,
  lead: (r) => `**東京圏で差し引きで増える人の中心は20代です。** ${r.year}年の住民基本台帳人口移動報告で、埼玉、千葉、東京、神奈川の4都県を合わせた日本人の転入超過は${n(r.net)}人で、そのうち20代が${n(r.twenties)}人でした。これは入ってくる人の数ではなく、入った人から出た人を引いた数です。転入者そのものに占める20代は${n(r.inShare, 1)}%、転出者では${n(r.outShare, 1)}%です（どちらも4都県の中の移動を含みます）。

2019年の超過は${n(r.netBefore)}人でした。減った${n(r.change)}人の${n(r.olderShare)}%は、30代以上と子どもの年代で起きています。基準を${n(r.base2018)}年にするとこの割合は${n(r.olderShare2018)}%になり、基準の年で変わります。20代の超過はほとんど変わっていません。子どもと40歳以上は転出超過に変わりました。4都県の中の移動は、合計すると相殺されます。`,
  figureHeading: "年齢の区分ごとに2時点を比べる",
  reading: (r) => `図は2019年と${r.year}年の年齢区分ごとの超過数です。20〜24歳の超過が最も大きく、次が25〜29歳です。進学や就職の時期に東京圏へ移る人が多いことを示しています。この2つの年代の超過は、2019年と大きく変わりませんでした。

30代の超過は${n(r.thirtiesNet)}人、0〜14歳は${n(r.childrenNet)}人です。感染症の流行の後に在宅で働く人が増えたことなどで、家族を持つ年代が東京圏の外に住みやすくなった可能性がありますが、ここでは確かめていません。`,
  method: (r) => `住民基本台帳人口移動報告の日本人の転入超過数を、年齢階級ごとに4都県で足しました。年齢の区分の合計が総数と一致することを確かめています。20代は20〜24歳と25〜29歳の合計です。

2019年は感染症の流行の前、${r.year}年は流行の後の値として比べています。転入超過は、ある地域に入ってきた人の数から出ていった人の数を引いたものです。超過が小さくても、出入りする人の数が少ないとは限りません。`,
  robust: (r) => `20代の割合は${r.year}年が${n(r.robustness[0].value, 1)}%、感染症の前の2019年が${n(r.robustness[1].value, 1)}%でした。15〜29歳まで広げると100%を超えます。ほかの年代が転出超過で、合計を下げているためです。年や年齢の区切りを変えても、若い世代が中心という結果は変わりません。一方、超過の減少のうち30代以上と子どもの割合は、基準を2019年にすると${n(r.olderShare)}%、${n(r.base2018)}年にすると${n(r.olderShare2018)}%で、年の選び方に左右されます。`,
  counter: (r) => r.counter.length ? `4都県の中でも動きは同じではありません。${r.year}年の0〜14歳の転入超過は、${r.childByPref.map((c: any) => `${c.name}が${signed(c.net)}人`).join("、")}でした。東京圏の合計が転出超過でも、県ごとには向きが違います。

また、すべての年齢で東京圏が入る側とは限りません。${r.year}年は次の年齢区分が転出超過でした。

${r.counter.map((c: any) => `- ${c.label}は${n(c.outflow)}人の転出超過`).join("\n")}

年齢の区分ごとに動きの向きが違うため、総数だけを見ると、若い人の流入がどれだけ大きいかが小さく見えます。子どもの年代の転出超過は、家族で東京圏の外へ移る世帯があることを示しますが、移った先までは分かりません。40歳以上の転出超過は、定年や働き方の変化で地元や郊外に移る人がいることを含む可能性がありますが、この統計では理由は分かりません。` : `${r.year}年はすべての年齢区分が転入超過でした。それでも超過の大きさは年齢で大きく違います。`,
  limits: ["外国人の移動は含みません。外国人を含めると、超過の大きさと年齢の形が変わる可能性があります。", "移った理由は分かりません。進学と就職は区別できません。", "東京圏の中の東京への集中は、4都県の合計では分かりません。"],
  data: `総務省の住民基本台帳人口移動報告の年齢階級別の値です。`,
  closing: "県ごとの年代別の移動は次のランキングで確かめられます。地元へのUターンや移住を考えるときは、年代ごとの移動の動きと地域の仕事や住まいの状況を合わせて調べてください。進学で東京圏に出た人が、卒業後にどこで働くかは、地方の若い世代の人数を左右します。自治体の移住の支援は、対象の年齢や条件が決まっていることが多いので、公式の案内で確かめてください。東京圏の超過の大きさは景気や感染症の影響で年ごとに変わるので、1年の値だけで傾向を決めつけないようにしてください。長い期間の動きは、移動報告の過去の年の値を並べると分かります。超過の内訳を年ごとに追えば、今後も20代の超過が続くのか、家族の年代の流出が広がるのかも確かめられます。",
});
