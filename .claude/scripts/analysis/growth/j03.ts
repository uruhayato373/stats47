import { to2DigitPrefCode } from "../../../../packages/area/src/utils/area-code";
import { DEFS } from "./defs";
import { at, load, median, round, spearman, type Obs, type Pair } from "./lib";
import { n, signed } from "./md";
import { relationAnalysis } from "./relation";

let past: Map<string, Obs>;

export default relationAnalysis({
  ...DEFS.j03,
  async prepare() { past = await load("total-population", "city"); },
  extra(_data, _size, pairs: Pair[]) {
    const top = [...pairs].sort((a, b) => b.x - a.x).slice(0, 20);
    const pop = (code: string, y: number) => at(past, code, y);
    const rows = pairs.flatMap((p) => {
      const a = pop(p.code, 2005), b = pop(p.code, 2010), c = pop(p.code, 2015);
      return a && b && c ? [{ x: p.x, after: (c / b - 1) * 100, accel: (c / b - 1) * 100 - (b / a - 1) * 100 }] : [];
    });
    const outside = pairs.filter((p) => !["03", "04", "07"].includes(to2DigitPrefCode(p.code)));
    const top20 = new Set(top.map((p) => p.code));
    return {
      outsideN: outside.length, outsideRank: round(spearman(outside.map((p) => p.x), outside.map((p) => p.y)), 2),
      outsideTopMedian: round(median([...outside].sort((a, b) => b.x - a.x).slice(0, 20).map((p) => p.y)), 2),
      topIn3: pairs.filter((p) => top20.has(p.code) && ["03", "04", "07"].includes(to2DigitPrefCode(p.code))).length,
      topDown: top.filter((p) => p.y < 0).length, topAmount: round(median(top.map((p) => p.x)), 2),
      topCount: 20, topMedian: round(median(top.map((p) => p.y)), 2), allMedian: round(median(pairs.map((p) => p.y)), 2),
      topNames: top.slice(0, 4).map((p) => ({ name: p.name, y: round(p.y, 2) })),
      popRank: round(spearman(rows.map((r) => r.x), rows.map((r) => r.after)), 2),
      accelRank: round(spearman(rows.map((r) => r.x), rows.map((r) => r.accel)), 2),
    };
  },
  alt: (r: any) => `全体の平均では見えなくても、被災の大きい町は別に見る必要があります。1人当たりの復旧費が上位${n(r.topCount)}の市区町村では、転入超過率の変化の中央値が${signed(r.topMedian, 2)}ポイントで、全体の${signed(r.allMedian, 2)}ポイントより低くなりました。復旧費の大きい順に${r.topNames.map((c: any) => `${c.name}（${signed(c.y, 2)}）`).join("、")}です。\n\nまた、2010年から2015年の人口の増減率とは順位の相関が${n(r.popRank, 2)}で、復旧費が多い町ほど人口は減っていました。ただし2005年から2010年の増減からの変化（加速）との相関は${n(r.accelRank, 2)}で、もともと人口が減っていた町に復旧費が集まった面があります。`,
  claims: (r: any) => [[`復旧費上位${n(r.topCount)}の中央値は${signed(r.topMedian, 2)}ポイント。`, "topMedian"]],
  key: "disaster-migration", issue: "issue:J03", slug: "disaster-recovery-cost-outmigration",
  question: "災害が多い地域から、人は出ていくか",
  typeReason: "問いの台帳 J03 に答える。災害復旧費の多い町と少ない町で転入超過率の変化を比べる",
  questionTerms: ["災害", "出ていく"],
  words: { area: "市区町村", x: "1人当たりの災害復旧費", y: "転入超過率の変化", xUnit: "万円", yUnit: "ポイント", high: "災害復旧費が多い町", low: "少ない町" },
  groupLabels: ["少ない", "中くらい", "多い"], digits: 2,
  links: [["/themes/safety", "安全のテーマ"], ["/themes/population-dynamics", "人口の動きのテーマ"]],
  sourceLinks: [["/municipalities/ranking/disaster-recovery-expense-municipal", "災害復旧費を市区町村で見る"], ["/municipalities/ranking/moving-in-excess-rate-japanese", "転入超過率を市区町村で見る"]],
  title: "災害の復旧費が多かった町で、転出は強まったのか", seoTitle: "災害が多い地域から人は出ていく？2010年と2020年の移動を市区町村で比較",
  description: () => "2011〜2015年度の1人当たりの災害復旧費と、2010年と2020年の単年の転入超過率の変化を市区町村で比べました。全体では差が小さい一方、復旧費が上位の町では低下が大きめです。",
  finding: (r: any) => `2010年と2020年の単年の比較では、災害の復旧費が多い町ほど人が出ていくとは全体では言えない (相関係数${n(r.correlation, 2)})。ただし復旧費が上位${n(r.topCount)}の市区町村の変化の中央値は${signed(r.topMedian, 2)}ポイントで、全体の${signed(r.allMedian, 2)}ポイントより低い。`,
  caveats: ["災害の大きさは復旧にかけた費用で代わりに測っており、被害を受けた人の数ではない。", "2011〜2015年度は東日本大震災の影響が大きく、沿岸の町の値が突出する。"],
  lead: (r: any) => `**全国の市区町村を並べると、災害復旧費が多かった町で転出が強まったという傾向はほとんど見えません。ただし復旧費が特に大きい町では、低下が大きめです。** 2011〜2015年度の1人当たりの災害復旧費と、2010年と2020年の単年の転入超過率の変化の相関係数は${n(r.correlation, 2)}でした。この比較は被災直後の年を含みません。

災害の後に町を離れる人がいることは、被災した地域の記録から知られています。ここで確かめるのは、全国の市区町村を並べたときに、復旧費が多い町ほど流出が強まる関係が見えるかどうかです。`,
  reading: (r) => `復旧費が少ない区分の転入超過率の変化は${signed(r.groups[0].medianY, 2)}ポイント、多い区分は${signed(r.groups[2].medianY, 2)}ポイントでした。多い区分がわずかに低いものの、差は小さく、町ごとのばらつきのほうがずっと大きくなります。

鹿児島県の三島村や奈良県の上北山村は、復旧費が大きいのに転入超過率が改善しました。小さな村では数人の移り住みで率が大きく動きます。被災の影響は、町全体の平均より、被災した地区や世帯を追うほうがよく見えるはずです。`,
  method: `災害復旧費は市町村の目的別歳出の災害復旧費で、2011〜2015年度の合計を2010年の人口で割りました。転入超過率は国勢調査の年の日本人の値で、2020年から2010年を引いた差です。`,
  limits: ["転入超過率は2010年と2020年の単年の値で、被災直後の年の流出や戻りは含みません。", "復旧費は公共施設の復旧が中心で、住宅の被害や避難の大きさを表しません。", "転入超過は災害のほかに仕事や住宅の事情で大きく変わります。", "2時点の比較で、災害の直後の流出と、その後の戻りは分けて見ていません。"],
  data: `災害復旧費は総務省の地方財政状況調査、転入超過率は住民基本台帳人口移動報告をもとにした値です。市町村合併の前後は、現在の区域にまとめた値を使っています。`,
  closing: "町ごとの値は次のランキングで確かめられます。",
  measurement: "災害は復旧費の1人当たりで代わりに測った。災害の回数や被害者数は使っていない。",
  figure: { name: "disaster-cost-migration-change-bars", title: "災害復旧費と転入超過率の変化", reads: "復旧費の区分で転入超過率の変化の中央値の差は小さい", meta: "転入超過率の変化の中央値（ポイント）・{n}市区町村", source: "地方財政状況調査・住民基本台帳人口移動報告", transform: "1人当たりの災害復旧費 (2011〜2015年度) で市区町村を3区分し、区分ごとの転入超過率の変化 (2010→2020年) の中央値を計算する", displaySources: [{ label: "地方財政状況調査" }, { label: "住民基本台帳人口移動報告" }] },
});
