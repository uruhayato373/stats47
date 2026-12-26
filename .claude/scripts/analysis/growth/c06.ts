import { custom, type CustomResult } from "./custom";
import { estat, round } from "./lib";
import { n, signed } from "./md";

const FIGURE_AGES = ["170", "180", "200", "240", "270", "280", "360"];
const AGES: Array<[string, string]> = [["170", "16〜19歳"], ["180", "20〜24歳"], ["190", "25〜29歳"], ["200", "30〜34歳"], ["210", "35〜39歳"], ["220", "40〜44歳"], ["230", "45〜49歳"], ["240", "50〜54歳"], ["250", "55〜59歳"], ["260", "60〜64歳"], ["270", "65〜69歳"], ["280", "70〜74歳"], ["360", "75歳以上"]];

interface R extends CustomResult {
  years: number[]; fromYear: number; toYear: number; oldAge: number; teenLow: number; teenHigh: number;
  old: { rateFrom: number; rateTo: number; rateChange: number; countFrom: number; countTo: number; countChange: number; shareFrom: number; shareTo: number; holdersFrom: number; holdersTo: number };
  all: { rateFrom: number; rateTo: number; rateChange: number; countFrom: number; countTo: number; countChange: number };
  veryOld: { countFrom: number; countTo: number; firstYear: number };
  teen: { rateTo: number };
  rows: Array<{ label: string; from: number; to: number }>;
}

export default custom<R>({
  key: "elderly-driver-accidents", issue: "issue:C06", slug: "elderly-driver-accident-rate-and-share",
  question: "高齢ドライバーの事故は本当に増えているのか",
  typeReason: "問いの台帳 C06 に答える。年齢層ごとの免許保有者当たりの事故件数と件数の構成を10年で比べる",
  questionTerms: ["高齢ドライバー", "増えている"],
  metrics: [],
  sources: "警察庁の道路の交通に関する統計 (e-Stat 0003281511・0003281512)",
  links: [["/themes/safety", "安全のテーマ"], ["/ranking/traffic-accident-count-per-population", "交通事故の発生件数の県別ランキング"]],
  sourceLinks: [["/ranking/traffic-accident-count-per-population", "交通事故の発生件数を県別に見る"], ["/ranking/ratio-65-plus", "65歳以上の人口の割合を県別に見る"]],
  async run() {
    const rateRows = await estat({ statsDataId: "0003281511" });
    const countRows = await estat({ statsDataId: "0003281512" });
    const pick = (rows: Array<Record<string, string>>, age: string, year: number) => {
      const row = rows.find((r) => r["@cat04"] === age && r["@time"].startsWith(String(year)));
      if (!row || !Number.isFinite(Number(row.$))) throw new Error(`値がない ${age} ${year}`);
      return Number(row.$);
    };
    const years = [...new Set(rateRows.map((r) => Number(r["@time"].slice(0, 4))))].sort();
    const [from, to] = [2008, 2018];
    const trio = (age: string) => {
      const rateFrom = pick(rateRows, age, from), rateTo = pick(rateRows, age, to);
      const countFrom = pick(countRows, age, from), countTo = pick(countRows, age, to);
      return { rateFrom, rateTo, rateChange: round((rateTo / rateFrom - 1) * 100, 1), countFrom, countTo, countChange: round((countTo / countFrom - 1) * 100, 1) };
    };
    const old = trio("360"), all = trio("110");
    const share = (age: string, year: number) => (pick(countRows, age, year) / pick(countRows, "110", year)) * 100;
    const young = share("170", to) + share("180", to), older = share("340", to), oldest = share("360", to);
    return {
      n: years.length, years, fromYear: from, toYear: to, oldAge: 75, teenLow: 16, teenHigh: 19,
      old: { ...old, shareFrom: round(share("360", from), 1), shareTo: round(oldest, 1), holdersFrom: round((old.countFrom / old.rateFrom) * 10, 0), holdersTo: round((old.countTo / old.rateTo) * 10, 0) },
      all,
      veryOld: { countFrom: pick(countRows, "310", years[0]), countTo: pick(countRows, "310", to), firstYear: years[0] },
      teen: { rateTo: pick(rateRows, "170", to) },
      rows: AGES.map(([code, label]) => {
        const a = pick(rateRows, code, from), b = pick(rateRows, code, to);
        if (b >= a) throw new Error(`事故率が下がっていない年齢層がある ${label}`);
        return { code, label, short: label.replace("歳", "").replace("以上", "〜"), from: a, to: b };
      }).filter((row) => FIGURE_AGES.includes(row.code)).map(({ code, ...row }) => row),
      shares: { "16〜24歳": round(young, 1), "25〜64歳": round(100 - young - older - share("150", to), 1), "65〜74歳": round(older - oldest, 1), "75歳以上": round(oldest, 1), "15歳以下": round(share("150", to), 1) },
      baseline: { allRateChange: all.rateChange, allCountChange: all.countChange },
      robustness: [
        { case: "65歳以上の事故率の変化率 2008→2018", value: trio("340").rateChange },
        { case: "75歳以上の事故率の変化率 2008→2018", value: old.rateChange },
        { case: "75歳以上の事故率の変化率 2013→2018", value: round((pick(rateRows, "360", 2018) / pick(rateRows, "360", 2013) - 1) * 100, 1) },
      ],
      counter: [{ age: "85歳以上", from: years[0], fromCount: pick(countRows, "310", years[0]), to, toCount: pick(countRows, "310", to) }],
    };
  },
  finding: (r) => `${r.fromYear}〜${r.toYear}年を比べると、高齢ドライバーの事故は、免許を持つ人当たりでは減り、全体に占める割合では増えている。75歳以上の事故率は${n(r.old.rateFrom, 1)}件から${n(r.old.rateTo, 1)}件に下がった一方、事故全体に占める割合は${n(r.old.shareFrom, 1)}%から${n(r.old.shareTo, 1)}%に上がった。${r.toYear}年より後は含まない。`,
  caveats: ["値は原付以上の運転者が第1当事者の事故で、走行距離当たりではない。", "e-Stat に登録された系列は2018年までで、その後の変化は含まない。"],
  claims: (r) => [[`75歳以上の免許保有者10万人当たりの事故は${r.toYear}年に${n(r.old.rateTo, 1)}件。`, "old.rateTo"], [`75歳以上が事故全体に占める割合は${n(r.old.shareTo, 1)}%。`, "old.shareTo"], [`全年齢の事故件数は${signed(r.all.countChange, 1)}%。`, "all.countChange"]],
  figure: { name: "age-group-accident-rate-bars", template: "grouped-bar", title: "年齢層ごとの事故率", reads: "すべての年齢層で免許保有者当たりの事故は2008年より2018年が少ない", scope: "prefecture", supports: ["old.rateTo"], alt: "年齢層ごとの免許保有者10万人当たり事故件数の2008年と2018年", meta: "免許保有者10万人当たりの事故件数・全国・主な年齢層（歳）", source: "道路の交通に関する統計", rows: "rows", category: "short", series: [{ label: "2008年", field: "from" }, { label: "2018年", field: "to" }], unit: "件", transform: "原付以上の第1当事者の事故件数を同じ年齢層の免許保有者10万人当たりにした公表値を、2008年と2018年で比べる", displaySources: [{ label: "道路の交通に関する統計" }] },
  views: (r) => ({
    question: `75歳以上の事故率は${n(r.old.rateTo, 1)}件、割合は${n(r.old.shareTo, 1)}%。`,
    data: "警察庁の年齢層別の事故件数と免許保有者10万人当たり件数 (全国)。",
    population: `全国の原付以上の第1当事者、${r.years[0]}〜${r.toYear}年。`,
    decomposition: "2018年の第1当事者の事故の年齢構成の合計は100%。",
    robustness: `事故率の変化は65歳以上${signed(r.robustness[0].value, 1)}%、75歳以上${signed(r.robustness[1].value, 1)}%、2013年からでは${signed(r.robustness[2].value, 1)}%。`,
    measurement: "免許を持つ人当たりの件数は、運転する距離や回数の違いを含む。",
    baseline: `全年齢の事故率は${signed(r.all.rateChange, 1)}%、件数は${signed(r.all.countChange, 1)}%。`,
    counterexample: `85歳以上の事故件数は${r.veryOld.firstYear}年の${n(r.veryOld.countFrom)}件から${n(r.veryOld.countTo)}件に増えた。`,
    limits: "走行距離当たりの危険や、2019年以降の動きは分からない。",
    figures: "年齢層ごとの事故率の2008年と2018年を読む。",
  }),
  title: "2008〜2018年、高齢ドライバーの事故は増えていたのか", seoTitle: "高齢者の運転事故は増えている？2008〜2018年の年齢別の事故率と件数",
  description: (r) => `${r.fromYear}〜${r.toYear}年の公表値で見ると、75歳以上の免許保有者当たりの事故は${r.fromYear}年から${r.toYear}年にかけて大きく減りました。一方で免許を持つ高齢者が増え、事故全体に占める割合はほぼ倍になっています。`,
  lead: (r) => `**${r.fromYear}〜${r.toYear}年を比べると、高齢ドライバーの事故は、1人当たりで見ると減り、全体に占める割合で見ると増えています。** 使った公表の系列は${r.toYear}年までで、その後は分かりません。 75歳以上の免許保有者10万人当たりの事故は、${r.fromYear}年の${n(r.old.rateFrom, 1)}件から${r.toYear}年の${n(r.old.rateTo, 1)}件に下がりました。同じ期間に、すべての事故のうち75歳以上が第1当事者のものは${n(r.old.shareFrom, 1)}%から${n(r.old.shareTo, 1)}%に上がりました。

「増えた」か「減った」かは、何を数えるかで答えが変わります。件数、1人当たりの率、全体に占める割合の3つを分けて見ます。第1当事者は、事故に関わった人のうち過失が最も大きい人のことです。`,
  figureHeading: "年齢層ごとの事故率を比べる",
  reading: (r) => `図は主な年齢層の、免許保有者10万人当たりの事故件数です。図に出していない層を含むすべての年齢層で、${r.toYear}年は${r.fromYear}年を下回っています。75歳以上の下がり方は${signed(r.old.rateChange, 1)}%で、全年齢の${signed(r.all.rateChange, 1)}%とほぼ同じ方向です。

それでも75歳以上の事故率は全年齢より高い水準です。一方、16〜19歳の${n(r.teen.rateTo, 1)}件と比べると、ずっと低くなっています。「高齢者が最も事故を起こしやすい」という理解は、この指標では当てはまりません。

働き盛りの年齢層の事故率は、この10年で大きく下がりました。車の安全装置の普及や道路の整備、飲酒運転の取り締まりの強化など、すべての年齢に効く変化があったと考えられます。ただし、どの対策がどれだけ効いたかは、この統計だけでは分けられません。年齢層どうしを比べるときは、下がった後の水準と下がり方の両方を見る必要があります。`,
  method: (r) => `事故件数と事故率は、警察庁の道路の交通に関する統計の公表値です。事故率は、年齢層ごとの事故件数を同じ年齢層の免許保有者数で割って10万人当たりにした値です。事故全体に占める割合は、年齢層の事故件数を全年齢の事故件数で割りました。

事故率が下がったのに割合が上がるのは、高齢の免許保有者が大きく増えたためです。事故件数と事故率から逆算すると、75歳以上の免許保有者は${r.fromYear}年の約${n(r.old.holdersFrom)}万人から${r.toYear}年の約${n(r.old.holdersTo)}万人に増えています。75歳以上の事故件数は${n(r.old.countFrom)}件から${n(r.old.countTo)}件で、${signed(r.old.countChange, 1)}%とほぼ横ばいでした。全年齢の件数は${signed(r.all.countChange, 1)}%と大きく減っています。

事故全体の数が減る中で、75歳以上の件数がほぼ変わらなかったため、ニュースで高齢者の事故を目にする割合は高くなります。割合の上昇は、高齢者一人ひとりの危険が増えたことを意味しません。`,
  robust: (r) => `年齢の線を65歳に下げても、事故率は${signed(r.robustness[0].value, 1)}%で下がっています。期間を2013年からに短くしても、75歳以上の事故率は${signed(r.robustness[2].value, 1)}%の下がり方でした。線の引き方や期間を変えても、1人当たりで減っているという結果は同じです。`,
  counter: (r) => `件数そのものが増えた年齢層もあります。85歳以上が第1当事者の事故は、${r.veryOld.firstYear}年の${n(r.veryOld.countFrom)}件から${r.toYear}年の${n(r.veryOld.countTo)}件へ増えました。長寿化で免許を持つ85歳以上が増えたためと考えられますが、この年齢層の免許保有者の数の推移はここでは別に確かめていません。「高齢者の事故は減っている」とだけ言うと、この増加を見落とします。`,
  limits: ["走行距離当たりの危険は分かりません。高齢になるほど運転の回数や距離が減るなら、距離当たりの危険は1人当たりより高い可能性があります。", "事故の重さは含みません。高齢者は、同じ事故でも自分が重いけがをしやすくなります。", "公開されている系列は2018年までです。その後の制度の変更や車の安全装置の普及の影響は、この値では分かりません。"],
  data: `警察庁の道路の交通に関する統計のうち、原付以上運転者 (第1当事者) の年齢層別の表を使いました。全国の値で、県ごとの差は扱っていません。`,
  closing: "県ごとの交通事故と高齢化の状況は次のページで確かめられます。免許の返納を考えるときは、地域の公共交通や買い物の便もあわせて確かめてください。",
});
