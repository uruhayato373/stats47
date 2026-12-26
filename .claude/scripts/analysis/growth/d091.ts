import { NATIONAL_AREA_CODE } from "../../../../packages/area/src/utils/area-code";
import { custom, type CustomResult } from "./custom";
import { at, estat, load, median, pearson, round, spearman } from "./lib";
import { n, signed } from "./md";

const TYPES: Array<[string, string]> = [["J110203", "高齢者世帯"], ["J110202", "傷病・障害者世帯"], ["J110201", "母子世帯"]];
const OTHER = "その他の世帯";

interface R extends CustomResult {
  singleLowButHighRate: Array<{ name: string; single: number }>; singleHighButLowRate: Array<{ name: string; single: number }>; singleExtremes: Array<{ name: string; single: number; rate: number }>;
  year: number; early: number; half: number; groupSize: number; singleTop: number; singleBottom: number; rateTop: number; rateBottom: number; spreadElderly: number; spreadOther: number; corrElderly: number; corrSick: number; corrOther: number; corrSingle: number;
  nationalElderly: number; topElderly: number; bottomElderly: number; topOther: number; bottomOther: number;
  rows: Array<{ label: string; top: number; bottom: number }>;
}

export default custom<R>({
  key: "public-assistance-household-types", issue: "issue:D09-1", parked: "保護開始の理由の表 (統計表29-2) を取り込んでいない", slug: "public-assistance-rate-household-types",
  question: "生活保護を受ける人が多い地域で、受ける理由は何か",
  typeReason: "問いの台帳 D09-1 に答える。受給の理由の県別の表を取り込んでいないため、受けている世帯の類型の違いを保護率の高い県と低い県で比べる",
  questionTerms: ["生活保護", "理由"],
  metrics: [{ alias: "rate", key: "persons-on-public-assistance-per-1000", years: [2022] }],
  sources: "厚生労働省の被保護者調査をもとにした社会・人口統計体系の世帯類型別の被保護世帯数 (e-Stat 0000010110)",
  links: [["/themes/public-assistance", "生活保護のテーマ"], ["/ranking/persons-on-public-assistance-per-1000", "保護率の県別ランキング"]],
  sourceLinks: [["/ranking/persons-on-public-assistance-per-1000", "生活保護の保護率を県別に見る"], ["/ranking/households-on-public-assistance", "保護を受ける世帯数を県別に見る"]],
  async run() {
    const rate = await load("persons-on-public-assistance-per-1000", "prefecture");
    const rows = await estat({ statsDataId: "0000010110", cdCat01: "J1102,J110201,J110202,J110203" });
    const val = (area: string, item: string, year: number) => {
      const row = rows.find((r) => r["@area"] === area && r["@cat01"] === item && r["@time"].startsWith(String(year)));
      const v = Number(row?.$);
      if (!row || !Number.isFinite(v)) throw new Error(`世帯類型の値がない ${area} ${item} ${year}`);
      return v;
    };
    const [year, early] = [2022, 2012];
    const build = (y: number) => [...rate.keys()].filter((c) => c !== NATIONAL_AREA_CODE).map((code) => {
      const total = val(code, "J1102", y);
      const share = Object.fromEntries(TYPES.map(([id, label]) => [label, (val(code, id, y) / total) * 100]));
      share[OTHER] = 100 - TYPES.reduce((s, [, label]) => s + share[label], 0);
      const rv = at(rate, code, y);
      if (rv === undefined || rv === null) throw new Error(`保護率がない ${code} ${y}`);
      return { code, name: rate.get(code)!.name, rate: rv, share: share as Record<string, number> };
    });
    const items = build(year);
    const sorted = [...items].sort((a, b) => b.rate - a.rate);
    const top = sorted.slice(0, 10), bottom = sorted.slice(-10);
    const labels = [...TYPES.map(([, l]) => l), OTHER];
    const med = (xs: typeof items, l: string) => round(median(xs.map((i) => i.share[l])), 1);
    const corr = (xs: typeof items, l: string) => round(pearson(xs.map((i) => i.rate), xs.map((i) => i.share[l])), 2);
    const nat = (item: string) => (val(NATIONAL_AREA_CODE, item, year) / val(NATIONAL_AREA_CODE, "J1102", year)) * 100;
    const earlyItems = build(early);
    return {
      n: items.length, year, early, half: 50, groupSize: 10,
      rateTop: round(median(top.map((i) => i.rate)), 1), rateBottom: round(median(bottom.map((i) => i.rate)), 1),
      corrElderly: corr(items, "高齢者世帯"), corrSick: corr(items, "傷病・障害者世帯"), corrSingle: corr(items, "母子世帯"), corrOther: corr(items, OTHER),
      nationalElderly: round(nat("J110203"), 0),
      topElderly: med(top, "高齢者世帯"), bottomElderly: med(bottom, "高齢者世帯"), topOther: med(top, OTHER), bottomOther: med(bottom, OTHER),
      spreadElderly: round(Math.abs(med(top, "高齢者世帯") - med(bottom, "高齢者世帯")), 1), spreadOther: round(Math.abs(med(top, OTHER) - med(bottom, OTHER)), 1),
      singleTop: med(top, "母子世帯"), singleBottom: med(bottom, "母子世帯"),
      rows: labels.map((l) => ({ label: l, top: med(top, l), bottom: med(bottom, l) })),
      baseline: { nationalElderly: round(nat("J110203"), 1), nationalSick: round(nat("J110202"), 1), nationalSingle: round(nat("J110201"), 1) },
      robustness: [
        { case: `${year}年の高齢者世帯の割合との相関`, value: corr(items, "高齢者世帯") },
        { case: `${early}年の高齢者世帯の割合との相関`, value: corr(earlyItems, "高齢者世帯") },
        { case: `${year}年の順位の相関`, value: round(spearman(items.map((i) => i.rate), items.map((i) => i.share["高齢者世帯"])), 2) },
      ],
      singleLowButHighRate: sorted.slice(0, 10).filter((i) => i.share["母子世帯"] < med(bottom, "母子世帯")).map((i) => ({ name: i.name, single: round(i.share["母子世帯"], 1) })),
      singleHighButLowRate: sorted.slice(-10).filter((i) => i.share["母子世帯"] > med(top, "母子世帯")).map((i) => ({ name: i.name, single: round(i.share["母子世帯"], 1) })),
      singleExtremes: [...items].sort((a, b) => b.share["母子世帯"] - a.share["母子世帯"]).slice(0, 3).map((i) => ({ name: i.name, single: round(i.share["母子世帯"], 1), rate: round(i.rate, 1) })),
      counter: sorted.filter((i) => i.rate > median(items.map((x) => x.rate)) && i.share["高齢者世帯"] < 50).slice(0, 4).map((i) => ({ name: i.name, rate: round(i.rate, 1), elderly: round(i.share["高齢者世帯"], 0) })),
    };
  },
  finding: (r) => `保護を始めた理由の県別の表 (被保護者調査の統計表29-2) は取り込んでおらず、受けている世帯を見ると、保護率の高い県でも低い県でも高齢者世帯が中心で内訳は似ている (上位${n(r.groupSize)}県の高齢者世帯の割合の中央値は${n(r.topElderly, 1)}%、下位は${n(r.bottomElderly, 1)}%)。違いが見えるのは母子世帯で、${n(r.singleTop, 1)}%と${n(r.singleBottom, 1)}%だった。`,
  caveats: ["受給の開始理由ではなく、受けている世帯の類型を比べている。", "世帯類型は1世帯を1つに分けるため、高齢で病気の人は高齢者世帯に入る。"],
  claims: (r) => [[`上位10県の高齢者世帯の割合は${n(r.topElderly, 1)}%。`, "topElderly"], [`下位10県は${n(r.bottomElderly, 1)}%。`, "bottomElderly"], [`保護率と母子世帯の割合の相関は${n(r.corrSingle, 2)}。`, "corrSingle"]],
  figure: { name: "assistance-household-type-share-bars", template: "grouped-bar", title: "保護率の高い県と低い県の世帯の内訳", reads: "どちらの群も高齢者世帯が最も大きく内訳は似ていて、母子世帯の割合は上位の県が高い", scope: "prefecture", supports: ["topElderly"], alt: "保護率の上位10県と下位10県の被保護世帯の類型別の割合", meta: "世帯類型の割合の中央値（%）・2022年度", source: "被保護者調査", rows: "rows", category: "label", series: [{ label: "保護率の上位10県", field: "top" }, { label: "下位10県", field: "bottom" }], unit: "%", transform: "保護率の上位10県と下位10県で、被保護世帯に占める高齢者、傷病・障害者、母子、その他の世帯の割合の中央値を計算する", displaySources: [{ label: "被保護者調査" }] },
  views: (r) => ({
    question: `高齢者世帯の割合は上位${n(r.topElderly, 1)}%、下位${n(r.bottomElderly, 1)}%。`,
    data: "被保護世帯の類型別の数 (2022年度・2012年度) と保護率 (人口千人当たり)。",
    population: "47都道府県。保護率の上位10県と下位10県を比べる。",
    decomposition: "4つの類型の割合の合計は100%。",
    robustness: `保護率と高齢者世帯の割合の相関は2022年度${n(r.robustness[0].value, 2)}、2012年度${n(r.robustness[1].value, 2)}。`,
    measurement: "理由ではなく世帯の類型で代わりに測った。",
    baseline: `全国の高齢者世帯の割合は${n(r.baseline.nationalElderly, 1)}%。`,
    counterexample: `保護率が中央値より高く高齢者世帯が半数未満の県が${n(r.counter.length)}ある。`,
    limits: "開始の理由、年齢の内訳、地域の雇用は扱わない。",
    figures: "2つの群の内訳の形を読む。",
  }),
  title: "生活保護が多い県では、どんな世帯が受けているのか", seoTitle: "生活保護が多い県の理由は？受給世帯の内訳を47都道府県で比較",
  description: (r) => `保護率の高い県と低い県で、生活保護を受ける世帯の類型を比べました。どちらも高齢者世帯が中心で、保護率との相関は${n(r.corrElderly, 2)}です。`,
  lead: (r) => `**保護率の高い県でも低い県でも、生活保護を受ける世帯の中心は高齢者です。** ${r.year}年度の被保護世帯を類型に分けると、全国では高齢者世帯が${n(r.nationalElderly)}%でした。保護率の上位10県の中央値は${n(r.topElderly, 1)}%、下位10県は${n(r.bottomElderly, 1)}%です。

「保護率が高い県は高齢者が多いからだ」という説明を聞くことがあります。しかし、世帯の内訳を見ると、保護率の低い県でも高齢者世帯の割合は同じくらい高くなっています。\n\n生活保護を受ける理由を県ごとに直接示す値は見つかりませんでした。そこで、どんな世帯が受けているかを手がかりにして、保護率の高い県に特有の形があるかを調べました。`,
  figureHeading: "4つの世帯の類型で比べる",
  reading: (r) => `上位10県の保護率の中央値は人口千人当たり${n(r.rateTop, 1)}人、下位10県は${n(r.rateBottom, 1)}人で大きく違います。それに対して、高齢者世帯の割合の差は${n(r.spreadElderly, 1)}ポイント、その他の世帯の差は${n(r.spreadOther, 1)}ポイントにとどまりました。

保護率と各類型の割合の相関係数は、高齢者世帯が${n(r.corrElderly, 2)}、傷病・障害者世帯が${n(r.corrSick, 2)}、母子世帯が${n(r.corrSingle, 2)}、その他の世帯が${n(r.corrOther, 2)}でした。高齢者世帯の割合では、保護率の高さを説明できません。一方で母子世帯は、割合は小さいものの、保護率の上位の県で${n(r.singleTop, 1)}%と下位の${n(r.singleBottom, 1)}%より高く、相関もプラスです。ひとり親の世帯が経済的に苦しくなりやすい地域の事情がある可能性がありますが、割合が小さいため、保護率の差の大部分は母子世帯の多さでは説明できません。ここから先の理由、たとえば年金の水準や仕事の状況は、この値では分かりません。`,
  method: (r) => `社会・人口統計体系の被保護実世帯数を使い、全体に占める高齢者、傷病・障害者、母子の世帯の割合を計算しました。残りをその他の世帯にしています。その他の世帯には、働ける年齢の人がいる世帯が多く含まれます。高齢者世帯は、65歳以上の人だけか、65歳以上の人と18歳未満の人で構成される世帯です。保護率は人口千人当たりの被保護実人員で、上位と下位の10県は${r.year}年度の値で並べて選びました。`,
  robust: (r) => `${r.early}年度の値でも、保護率と高齢者世帯の割合の相関は${n(r.robustness[1].value, 2)}でした。順位の相関では${n(r.robustness[2].value, 2)}です。年度や計算の方法を変えても、保護率の高さを高齢者世帯の割合で説明することはできません。`,
  counter: (r) => `母子世帯の割合との関係にも例外があります。割合が大きいのは${r.singleExtremes.map((c: any) => `${c.name}の${n(c.single, 1)}%`).join("、")}です。この3道府県の保護率は千人当たり${r.singleExtremes.map((c: any) => `${n(c.rate, 1)}人`).join("、")}と大きく違います。${r.singleLowButHighRate.length ? `反対に、保護率の上位でも母子世帯の割合が小さい県に${r.singleLowButHighRate.map((c: any) => c.name).join("、")}があります。` : ""}${r.singleHighButLowRate.length ? `保護率の下位でも母子世帯の割合が大きい県に${r.singleHighButLowRate.map((c: any) => c.name).join("、")}があります。` : ""}

` + (r.counter.length ? `保護率が高い県でも、高齢者世帯が半数に届かない県があります。

${r.counter.map((c: any) => `- ${c.name}は保護率が千人当たり${n(c.rate, 1)}人で、高齢者世帯は${n(c.elderly)}%です`).join("\n")}` : `保護率が中央値より高い県では、どこも高齢者世帯が半数以上でした。高齢者世帯が中心という形は、保護率の高低で変わりません。`),
  limits: ["受け始めた理由 (病気、失業、収入の減少など) の県別の表は取り込んでおらず、この分析では使っていません。", "世帯の類型は世帯の中の1つの特徴で決まるため、複数の事情を持つ世帯の内訳は分かりません。", "保護率の差には、物価に応じた保護の基準、働く場の多さ、年金の受給の状況、頼れる家族の有無なども関係すると考えられますが、ここでは比べていません。", "保護を受けられるのに申請していない世帯は、この値に含まれません。"],
  data: `厚生労働省の被保護者調査をもとにした社会・人口統計体系の値です。`,
  closing: "県ごとの保護率と世帯数は次のランキングで確かめられます。生活に困っているときは、住んでいる市町村の福祉の窓口や福祉事務所に相談できます。保護の申請は、誰でもできる権利です。年金や手当を受けていても、収入が基準より少なければ、不足する分の保護を受けられる場合があります。受けられるかどうかは、世帯の収入や資産の状況を福祉事務所が確かめて決めます。県の保護率が高いか低いかは、個々の世帯が保護を受けられるかどうかとは関係ありません。世帯の内訳の値は年度ごとに公表されるので、高齢化が進むなかで内訳がどう変わるかを続けて見ることもできます。",
});
