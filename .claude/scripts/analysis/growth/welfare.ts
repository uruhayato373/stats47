import { custom, type CustomResult } from "./custom";
import { at, load, round } from "./lib";
import { n, signed } from "./md";

const PARTS: Array<[string, string]> = [["social-welfare-expenses-prefecture", "社会福祉費"], ["elderly-welfare-expenses-prefecture", "老人福祉費"], ["child-welfare-expenses-prefecture", "児童福祉費"], ["public-assistance-expenses-prefecture", "生活保護費"], ["disaster-relief-expenses-prefecture", "災害救助費"]];
interface R extends CustomResult {
  topPart: { elderly: number; social: number; child: number };
  slowest: Array<{ name: string; change: number }>; assistUpCount: number; assistUp: Array<{ name: string; change: number }>;
  fromYear: number; toYear: number; totalFrom: number; totalTo: number; change: number; prefUp: number; parts: number; percentBase: number;
  rows: Array<{ label: string; from: number; to: number }>;
  elderlyShare: number; childShare: number; socialShare: number; until2019: { elderly: number; child: number; social: number };
}

export default custom<R>({
  key: "welfare-expense-growth", issue: "issue:I13-1", slug: "prefecture-welfare-expense-growth-by-field",
  question: "都道府県の民生費は、何の分野で増えたのか",
  typeReason: "都道府県の民生費の増加を分野ごとに分ける",
  questionTerms: ["民生費", "増えた"],
  metrics: [{ alias: "total", key: "welfare-expenses-prefecture", years: [2012, 2022] }, ...PARTS.map(([key], i) => ({ alias: `p${i + 1}`, key, years: [2012, 2022] }))],
  links: [["/themes/local-finance", "地方財政のテーマ"], ["/blog/welfare-expenses-squeeze", "民生費と土木費の推移の記事"]],
  sourceLinks: [["/ranking/welfare-expenses-prefecture", "民生費を県別に見る"], ["/ranking/elderly-welfare-expenses-prefecture", "老人福祉費を県別に見る"]],
  async run() {
    const total = await load("welfare-expenses-prefecture");
    const parts = await Promise.all(PARTS.map(([key]) => load(key)));
    const codes = [...total.keys()];
    const sumOf = (m: Map<string, any>, y: number, xs = codes) => xs.reduce((s, c) => s + at(m, c, y)!, 0);
    for (const y of [2012, 2019, 2022]) {
      const diff = sumOf(total, y) - parts.reduce((s, p) => s + sumOf(p, y), 0);
      if (Math.abs(diff) > sumOf(total, y) * 0.001) throw new Error(`民生費と内訳の合計が合わない ${y}`);
    }
    const decompose = (from: number, to: number, xs = codes) => {
      const d = sumOf(total, to, xs) - sumOf(total, from, xs);
      return parts.map((p) => ((sumOf(p, to, xs) - sumOf(p, from, xs)) / d) * 100);
    };
    const shares = decompose(2012, 2022);
    const trillion = (v: number) => round(v / 1e9, 2);
    const up = codes.filter((c) => at(total, c, 2022)! > at(total, c, 2012)!).length;
    const assist = parts[PARTS.findIndex(([, label]) => label.includes("生活保護"))];
    const nameOf = (c: string) => total.get(c)!.name;
    const growth = codes.map((c) => ({ name: nameOf(c), change: round((at(total, c, 2022)! / at(total, c, 2012)! - 1) * 100, 1) })).sort((a, b) => a.change - b.change);
    const assistUp = codes.map((c) => ({ name: nameOf(c), change: round((at(assist, c, 2022)! - at(assist, c, 2012)!) / 1e5, 0) })).filter((x) => x.change > 0).sort((a, b) => b.change - a.change);
    // 2012→2022年度に増えた額が最も大きい分野が、その分野だった都道府県の数
    const top = codes.map((c) => parts.map((p, i) => ({ label: PARTS[i][1], d: at(p, c, 2022)! - at(p, c, 2012)! })).sort((a, b) => b.d - a.d)[0].label);
    const topCount = (label: string) => top.filter((t) => t === label).length;
    return {
      topPart: { elderly: topCount("老人福祉費"), social: topCount("社会福祉費"), child: topCount("児童福祉費") },
      slowest: growth.slice(0, 3), assistUpCount: assistUp.length, assistUp: assistUp.slice(0, 3),
      n: codes.length, fromYear: 2012, toYear: 2022, parts: PARTS.length,
      totalFrom: trillion(sumOf(total, 2012)), totalTo: trillion(sumOf(total, 2022)),
      change: round((sumOf(total, 2022) / sumOf(total, 2012) - 1) * 100, 1), prefUp: up, percentBase: 100,
      rows: PARTS.map(([, label], i) => ({ label, from: trillion(sumOf(parts[i], 2012)), to: trillion(sumOf(parts[i], 2022)) })),
      until2019: (([social, elderly, child]) => ({ elderly: round(elderly, 1), child: round(child, 1), social: round(social, 1) }))(decompose(2012, 2019)),
      socialShare: round(shares[0], 0), elderlyShare: round(shares[1], 0), childShare: round(shares[2], 0),
      shares: Object.fromEntries(PARTS.map(([, label], i) => [label, round(shares[i], 1)])),
      baseline: { total2012: trillion(sumOf(total, 2012)), change2019: round((sumOf(total, 2019) / sumOf(total, 2012) - 1) * 100, 1) },
      robustness: [
        { case: "2012年度から2022年度の老人福祉費の寄与", value: round(shares[1], 1) },
        { case: "2012年度から2019年度の老人福祉費の寄与", value: round(decompose(2012, 2019)[1], 1) },
        { case: "東京都を除く2012年度から2022年度の老人福祉費の寄与", value: round(decompose(2012, 2022, codes.filter((c) => c !== "13000"))[1], 1) },
      ],
      counter: PARTS.map(([, label], i) => ({ label, change: trillion(sumOf(parts[i], 2022) - sumOf(parts[i], 2012)) })).filter((x) => x.change < 0),
    };
  },
  finding: (r) => `都道府県の民生費は${r.fromYear}年度から${r.toYear}年度に${signed(r.change, 1)}%増えた。増えた分の中心は老人福祉費・児童福祉費・社会福祉費の3分野で、生活保護費と災害救助費は減った。2022年度までの寄与は老人${n(r.elderlyShare)}%・児童${n(r.childShare)}%・社会${n(r.socialShare)}%だが、2019年度までは児童${n(r.until2019.child, 1)}%・老人${n(r.until2019.elderly, 1)}%・社会${n(r.until2019.social, 1)}%と順番が入れ替わる。`,
  caveats: ["都道府県の会計の値で、市区町村が使う民生費は含まない。", "国の制度の変更で、都道府県の負担の範囲が変わった支出がある。"],
  claims: (r) => [[`民生費は${n(r.totalTo, 2)}兆円。`, "totalTo"], [`増加の${n(r.elderlyShare)}%が老人福祉費。`, "elderlyShare"], [`児童福祉費は${n(r.childShare)}%。`, "childShare"]],
  figure: { name: "welfare-expense-field-bars", template: "grouped-bar", title: "民生費の分野ごとの推移", reads: "老人福祉費と児童福祉費と社会福祉費が増え、生活保護費と災害救助費は減った", scope: "prefecture", supports: ["totalTo"], alt: "都道府県の民生費の分野別の2012年度と2022年度の額", meta: "全国の都道府県の合計（兆円）・年度", source: "地方財政状況調査", rows: "rows", category: "label", series: [{ label: "2012年度", field: "from" }, { label: "2022年度", field: "to" }], unit: "兆円", transform: "47都道府県の民生費の内訳を分野ごとに合計し、2012年度と2022年度を比べる", displaySources: [{ label: "地方財政状況調査" }] },
  views: (r) => ({
    question: `民生費は${n(r.totalFrom, 2)}兆円から${n(r.totalTo, 2)}兆円へ。`,
    data: "地方財政状況調査の都道府県の民生費と内訳 (2012年度・2022年度)。内訳の合計が民生費と一致する。",
    population: `47都道府県の合計。民生費が増えた県は${n(r.prefUp)}。`,
    decomposition: `増加を${n(r.parts)}分野に分けると合計100%。`,
    robustness: `老人福祉費の寄与は${n(r.robustness[0].value, 1)}%、2019年度までは${n(r.robustness[1].value, 1)}%、東京都を除くと${n(r.robustness[2].value, 1)}%。`,
    measurement: "名目の金額で、物価の調整はしていない。",
    baseline: `2012年度は${n(r.baseline.total2012, 2)}兆円、2019年度までの伸びは${signed(r.baseline.change2019, 1)}%。`,
    counterexample: `${n(r.counter.length)}分野は金額が減った。`,
    limits: "市区町村の支出と国の支出は含まない。",
    figures: "分野ごとの2時点の金額を読む。",
  }),
  title: "都道府県の民生費は、何の分野で増えたのか", seoTitle: "民生費が増えた理由は？老人福祉・児童福祉など分野別に分解",
  description: (r) => `2012年度から2022年度の都道府県の民生費の増加を分野に分けました。老人福祉費・児童福祉費・社会福祉費が中心で、2019年度までで区切ると分野の順番が入れ替わります。`,
  lead: (r) => `**都道府県の民生費が増えた主な分野は、高齢者と子どもと障害者などの福祉です。** 47都道府県の民生費の合計は、${r.fromYear}年度の${n(r.totalFrom, 2)}兆円から${r.toYear}年度の${n(r.totalTo, 2)}兆円へ、${signed(r.change, 1)}%増えました。民生費は、福祉に使う歳出の区分です。

増えた分を分野に分けると、${r.fromYear}〜${r.toYear}年度は老人福祉費が${n(r.elderlyShare)}%、児童福祉費が${n(r.childShare)}%、社会福祉費が${n(r.socialShare)}%でした。ただし2019年度までで区切ると、児童福祉費が${n(r.until2019.child, 1)}%、老人福祉費が${n(r.until2019.elderly, 1)}%、社会福祉費が${n(r.until2019.social, 1)}%で、順番が入れ替わります。どの分野がいちばん大きいかは期間によるため、順位は結論にしません。社会福祉費には障害者の支援などが含まれます。減った分野があるため、この3つの割合の合計は100%を超えます。`,
  figureHeading: "分野ごとに2時点を比べる",
  reading: (r) => `老人福祉費は後期高齢者の医療の負担金や介護の負担金が中心で、高齢者の増加に合わせて増えます。児童福祉費は、保育や子ども向けの手当などの制度の拡充で大きく伸びました。

反対に、生活保護費は都道府県の合計では減りました。災害救助費は2012年度に東日本大震災の対応があり、2022年度は大きく下がっています。${n(r.prefUp)}県で民生費が増え、増加は一部の県だけの動きではありません。

高齢者と子どもの福祉は、対象の人数だけでなく、制度の変更や国の政策の影響を強く受けます。県の予算の中で、こうした費用は簡単には減らせない支出です。増え方の違いは、県の年齢の構成や、施設やサービスの整え方の違いとも関わります。県ごとの内訳を比べると、同じ民生費の増加でも中身が違うことが分かります。`,
  method: `総務省の地方財政状況調査の都道府県の目的別歳出から、民生費とその内訳の社会福祉費、老人福祉費、児童福祉費、生活保護費、災害救助費を使いました。内訳の合計が民生費と一致することを確かめた上で、2012年度と2022年度の差を分野ごとに割り振りました。

金額は名目の値で、物価の上昇分は差し引いていません。市区町村の会計の支出は含まないため、住民が受け取る福祉の総額とは違います。`,
  robust: (r) => `2019年度までで比べると老人福祉費の寄与は${n(r.robustness[1].value, 1)}%、東京都を除くと${n(r.robustness[2].value, 1)}%でした。2022年度には感染症の対策の支出も含まれます。2019年度までで見ても3分野が中心という読み方は同じですが、分野の順番は入れ替わります。`,
  counter: (r) => `県ごとに見ると向きが違います。民生費の減り方が大きいのは${r.slowest.map((x: any) => `${x.name}の${signed(x.change, 1)}%`).join("、")}で、2012年度に東日本大震災の災害救助の支出が大きかったことが影響していると考えられます。${r.assistUpCount > 0 ? `生活保護費は合計では減りましたが、${n(r.assistUpCount)}の都道府県では増えました (増えた額が大きいのは${r.assistUp.map((x: any) => x.name).join("、")})。` : "生活保護費が増えた都道府県はありませんでした。"}

すべての分野が増えたわけではありません。次の分野は2012年度より減っています。

${r.counter.map((c: any) => `- ${c.label}は${signed(c.change, 2)}兆円`).join("\n")}

生活保護費は、町村分を都道府県が支払う部分が中心で、市の分は市の会計に入ります。都道府県の値だけで、生活保護の利用が全体として減ったとは言えません。`,
  limits: ["市区町村の民生費は含みません。生活保護や児童福祉の多くは市区町村が担います。", "国の制度の変更で、支出の区分や負担の割合が変わった可能性があります。", "金額の増加は、サービスを受ける人の数の増加と単価の上昇を分けていません。"],
  data: `総務省の地方財政状況調査の値です。`,
  closing: "県ごとの民生費と内訳は次のランキングで確かめられます。自分の県の予算を読むときは、どの分野の支出が増えているかを分けて確かめてください。県の予算の公表資料には、分野ごとの主な事業が説明されています。総額の伸びだけでなく、その中身を合わせて読むと、何にお金が使われているかが分かります。高齢化が進む県では、今後も増加が続く可能性があります。福祉の費用と、道路などの整備の費用の配分を合わせて見ると、県の予算の重点の変化が分かります。子どもの数が減っても、児童福祉の費用が減るとは限りません。制度の対象や単価が変わると、人数が減っても支出が増えることがあります。県の間で比べるときは、人口当たりの額にそろえると、規模の違いの影響を小さくできます。このページは全国の合計の内訳を扱い、県ごとの順位は扱っていません。",
});
