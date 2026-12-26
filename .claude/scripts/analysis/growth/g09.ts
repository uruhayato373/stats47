import { custom, type CustomResult } from "./custom";
import { at, estat, load, median, pearson, round, type Obs } from "./lib";
import { n, signed } from "./md";

interface R extends CustomResult {
  rows: Array<{ label: string; all: number; elderly: number }>;
  speed0522: number; speed1222: number; speedElderly0522: number; speedElderly1222: number;
  ownCorr: number; nationalPensionCorr: number; employeePensionCorr: number; savingsCorr: number;
  trend: Array<{ year: number; all: number; elderly: number; households: number }>;
  top: Array<{ name: string; elderly: number; pension: number; own: number }>;
  bottom: Array<{ name: string; elderly: number; pension: number; own: number }>;
}
const must = (m: Map<string, Obs>, code: string, year: number) => {
  const v = at(m, code, year);
  if (v === null) throw new Error(`値がない ${code} ${year}`);
  return v;
};

export default custom<R>({
  key: "aging-public-assistance", issue: "issue:G09", slug: "aging-public-assistance-change-prefectures",
  question: "高齢化が進むと生活保護は増えるのか",
  typeReason: "問いの台帳 G09 に答える。高齢化の速さと保護の変化を2つの期間で比べ、65歳以上の保護の割合と年金・持ち家・貯蓄の差を並べる",
  questionTerms: ["高齢化", "生活保護"],
  metrics: [
    { alias: "old", key: "ratio-65-plus", years: [2005, 2012, 2019, 2022] }, { alias: "assist", key: "persons-on-public-assistance-per-1000", years: [2005, 2012, 2019, 2022] },
    { alias: "elderly", key: "elderly-on-public-assistance-per-1000-65plus", years: [2005, 2012, 2019, 2022] }, { alias: "eh", key: "public-assistance-actual-households-elderly", years: [2005, 2012, 2019, 2022] },
    { alias: "hh", key: "public-assistance-actual-households-receiving", years: [2005, 2012, 2019, 2022] }, { alias: "np", key: "national-pension-average-monthly-amount", years: [2026] },
    { alias: "ep", key: "employees-pension-average-monthly-amount", years: [2026] }, { alias: "own", key: "owner-occupied-housing-ratio", years: [2023] },
  ],
  sources: "全国家計構造調査 (2019年) の高齢者のいる世帯の貯蓄現在高",
  links: [["/themes/public-assistance", "生活保護のテーマ"], ["/themes/aging-society", "高齢社会のテーマ"]],
  sourceLinks: [["/ranking/elderly-on-public-assistance-per-1000-65plus", "65歳以上の被保護者の割合を県別に見る"], ["/ranking/persons-on-public-assistance-per-1000", "生活保護の人員を県別に見る"]],
  async run() {
    const old = await load("ratio-65-plus"), assist = await load("persons-on-public-assistance-per-1000"), elderly = await load("elderly-on-public-assistance-per-1000-65plus");
    const eh = await load("public-assistance-actual-households-elderly"), hh = await load("public-assistance-actual-households-receiving");
    const np = await load("national-pension-average-monthly-amount"), ep = await load("employees-pension-average-monthly-amount"), own = await load("owner-occupied-housing-ratio");
    const savings = new Map((await estat({ statsDataId: "0003426518", cdTab: "04-2019", cdCat01: "0", cdCat02: "21", cdCat03: "11" })).map((r) => [r["@area"], Number(r.$)]));
    const codes = [...assist.keys()].sort();
    const items = codes.map((code) => {
      const saving = savings.get(code);
      if (saving === undefined || !Number.isFinite(saving)) throw new Error(`貯蓄がない ${code}`);
      return { code, name: assist.get(code)!.name, saving, pension: must(np, code, 2026), employee: must(ep, code, 2026), own: must(own, code, 2023), elderly: must(elderly, code, 2022) };
    });
    const change = (m: Map<string, Obs>, from: number) => codes.map((c) => must(m, c, 2022) - must(m, c, from));
    const corr = (x: number[], y: number[]) => round(pearson(x, y), 2);
    const level = items.map((i) => i.elderly);
    const x0 = change(old, 2005), x1 = change(old, 2012), a0 = change(assist, 2005), e0 = change(elderly, 2005);
    const order = codes.map((_, i) => i).sort((a, b) => x0[a] - x0[b]);
    const groups = [["高齢化の進みが小さい", order.slice(0, 16)], ["中くらい", order.slice(16, 31)], ["進みが大きい", order.slice(31)]] as const;
    const byLevel = [...items].sort((a, b) => b.elderly - a.elderly);
    const show = (i: (typeof items)[number]) => ({ name: i.name, elderly: round(i.elderly, 1), pension: Math.round(i.pension), own: round(i.own, 1) });
    const own_ = corr(items.map((i) => i.own), level), np_ = corr(items.map((i) => i.pension), level);
    return {
      n: codes.length,
      rows: groups.map(([label, idx]) => ({ label, count: idx.length, riseLow: round(x0[idx[0]], 1), riseHigh: round(x0[idx[idx.length - 1]], 1), all: round(median(idx.map((i) => a0[i])), 2), elderly: round(median(idx.map((i) => e0[i])), 2) })),
      speed0522: corr(x0, a0), speed1222: corr(x1, change(assist, 2012)), speedElderly0522: corr(x0, e0), speedElderly1222: corr(x1, change(elderly, 2012)),
      ownCorr: own_, nationalPensionCorr: np_, employeePensionCorr: corr(items.map((i) => i.employee), level), savingsCorr: corr(items.map((i) => i.saving), level),
      trend: [2005, 2012, 2019, 2022].map((year) => ({
        year,
        all: round(median(codes.map((c) => must(assist, c, year))), 2), elderly: round(median(codes.map((c) => must(elderly, c, year))), 1),
        households: round(median(codes.map((c) => (must(eh, c, year) / must(hh, c, year)) * 100)), 1),
      })),
      top: byLevel.slice(0, 3).map(show), bottom: byLevel.slice(-3).reverse().map(show),
      baseline: { speed0522: corr(x0, a0) },
      robustness: [
        { case: "全年齢の保護、2005→2022年", value: corr(x0, a0) },
        { case: "全年齢の保護、2012→2022年", value: corr(x1, change(assist, 2012)) },
        { case: "65歳以上の保護、2005→2022年", value: corr(x0, e0) },
        { case: "65歳以上の保護、2012→2022年", value: corr(x1, change(elderly, 2012)) },
      ],
      counter: byLevel.slice(0, 3).map(show),
    };
  },
  finding: (r) => `生活保護を受ける人の割合は多くの県で上がったが、高齢化が速い県ほど多く増えたとは言えない (相関係数は2005→2022年で${n(r.speed0522, 2)}、2012→2022年で${n(r.speed1222, 2)}と期間で動く)。65歳以上の被保護者の割合の県の差は、高齢化よりも国民年金の月額や持ち家比率の低さと一緒に現れる。`,
  caveats: ["県の平均どうしの比較で、個人がどうして保護を受けるかは分からない。", "保護の受け方は申請の窓口や制度の運用にも左右される。"],
  claims: (r) => [[`高齢化が大きく進んだ区分の全年齢の変化の中央値は${signed(r.rows[2].all, 2)}人。`, "rows.2.all"], [`2005→2022年の相関は${n(r.speed0522, 2)}。`, "speed0522"], [`2012→2022年の相関は${n(r.speed1222, 2)}。`, "speed1222"], [`国民年金の月額と65歳以上の被保護者の割合の相関は${n(r.nationalPensionCorr, 2)}。`, "nationalPensionCorr"], [`持ち家比率との相関は${n(r.ownCorr, 2)}。`, "ownCorr"]],
  figure: { name: "aging-speed-assistance-change-bars", template: "grouped-bar", scope: "prefecture", title: "高齢化の速さと生活保護の変化", reads: "高齢化の進みの区分で、保護の変化の中央値は大きく変わらない", supports: ["rows.2.all"], alt: "高齢化の速さで分けた、全年齢と65歳以上の被保護者の割合の変化の中央値", meta: "千人当たり被保護者の変化の中央値（人）・2005年から2022年", source: "人口推計・被保護者調査", rows: "rows", category: "label", series: [{ label: "全年齢", field: "all" }, { label: "65歳以上", field: "elderly" }], unit: "人", transform: "65歳以上の割合の上昇幅で47都道府県を3区分し、区分ごとの千人当たり被保護者の変化の中央値を計算する", displaySources: [{ label: "人口推計・国勢調査" }, { label: "被保護者調査" }] },
  views: (r) => ({
    question: `高齢化の速さと保護の変化の相関は2005→2022年${n(r.speed0522, 2)}、2012→2022年${n(r.speed1222, 2)}。`,
    data: "被保護者調査の人員と世帯、65歳以上の割合、年金の月額、持ち家比率、高齢者のいる世帯の貯蓄。",
    population: `${n(r.n)}都道府県。`,
    robustness: `65歳以上に限ると2005→2022年${n(r.speedElderly0522, 2)}、2012→2022年${n(r.speedElderly1222, 2)}。`,
    measurement: "保護は千人当たりの被保護者、年齢をそろえる比較は65歳以上の人口千人当たりで測った。",
    baseline: `全年齢の被保護者の割合の中央値は${n(r.trend[0].all, 2)}人から${n(r.trend[3].all, 2)}人へ。`,
    counterexample: `65歳以上の被保護者の割合は${r.top[0].name}が最も高い。`,
    limits: "年金と持ち家の差は、高齢化と保護の間の原因を示さない。",
    figures: "高齢化の速さの区分ごとの変化を読む。",
  }),
  title: "高齢化が進んだ県ほど生活保護は増えたのか", seoTitle: "高齢化が進むと生活保護は増える？年金・持ち家と47都道府県で比較",
  description: () => "高齢化の速さと生活保護の変化を47都道府県で2つの期間に分けて比べ、65歳以上の被保護者の割合を年金の月額や持ち家比率と並べました。",
  lead: (r) => `**高齢化が速い県ほど生活保護が増えた、とは言えません。** 65歳以上の割合の上昇と、千人当たりの被保護者の変化の相関係数は、2005年から2022年で${n(r.speed0522, 2)}、2012年から2022年で${n(r.speed1222, 2)}と、期間で変わります。

一方で、保護を受ける人の割合は多くの県で上がりました。県の中央値は2005年の${n(r.trend[0].all, 2)}人から2022年の${n(r.trend[3].all, 2)}人 (千人当たり) です。保護を受ける世帯に占める高齢者世帯の割合も、中央値で${n(r.trend[0].households, 1)}%から${n(r.trend[3].households, 1)}%に上がりました。`,
  figureHeading: "高齢化の速さで分けて比べる",
  reading: (r) => `${r.rows.map((x) => `${x.label}県では、全年齢が${signed(x.all, 2)}人、65歳以上が${signed(x.elderly, 2)}人`).join("。")}です (千人当たりの変化の中央値)。

65歳以上の人口千人当たりの被保護者の割合は、県の中央値で${n(r.trend[0].elderly, 1)}人、${n(r.trend[1].elderly, 1)}人、${n(r.trend[2].elderly, 1)}人、${n(r.trend[3].elderly, 1)}人 (2005年、2012年、2019年、2022年) と上がりました。年齢をそろえた割合でも、高齢者の中で保護を受ける人は増えています。

65歳以上の被保護者の割合が高い${r.top.map((t) => `${t.name}の${n(t.elderly, 1)}人`).join("、")}では、年金や持ち家の値も低い側にあります。`,
  method: (r) => `生活保護は被保護者調査の人員と世帯です。高齢化は65歳以上の人口の割合、65歳以上の比較は65歳以上の人口千人当たりの被保護高齢者数を使いました。2022年度の65歳以上の割合を、国民年金の老齢年金の平均月額 (25年以上の加入、2026年7月末)、厚生年金の平均月額 (2026年7月末)、持ち家比率 (2023年)、高齢者のいる世帯の貯蓄現在高 (2019年の全国家計構造調査) と県どうしで比べました。調査の年はそろいません。`,
  robust: (r) => `65歳以上の割合で年齢をそろえても、高齢化の速さとの相関は2005年から2022年で${n(r.speedElderly0522, 2)}、2012年から2022年で${n(r.speedElderly1222, 2)}でした。どの比較でも、高齢化が速い県ほど多く増えたとは言えません。`,
  counter: (r) => `65歳以上の被保護者の割合が高い県と低い県を、年金の月額と持ち家で並べると違いが見えます。相関係数は国民年金の月額が${n(r.nationalPensionCorr, 2)}、持ち家比率が${n(r.ownCorr, 2)}、貯蓄が${n(r.savingsCorr, 2)}、厚生年金の月額が${n(r.employeePensionCorr, 2)}です。

${[...r.top, ...r.bottom].map((c) => `- ${c.name}は${n(c.elderly, 1)}人で、国民年金の月額${n(c.pension)}円、持ち家比率${n(c.own, 1)}%です`).join("\n")}

年金が少ない県は、働き方の構成や住まいの費用なども他の県と違う可能性があります。どれが保護の多さにつながるかは、この比較では分かりません。`,
  limits: ["65歳以上の人口千人当たりの比較は、65歳以上の中の年齢の違い (75歳以上の割合など) をそろえていません。", "県の平均どうしの比較で、個人の年金や貯蓄と保護の関係は分かりません。", "年金・持ち家・貯蓄の調査年は保護の年と違います。", "保護は申請の窓口や制度の運用にも左右されます。"],
  data: `被保護者は厚生労働省の被保護者調査、人口は総務省の人口推計や国勢調査、年金は厚生労働省の年金事業月報、持ち家は住宅・土地統計調査、貯蓄は総務省の全国家計構造調査の値です。`,
  closing: "県ごとの推移は次のテーマで確かめられます。自分の家計に不安があるときは、住む地域の福祉事務所に相談できます。",
});
