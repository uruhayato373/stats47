/** 下書きの本文を組み立てる部品。数値は分析の結果から差し込み、手で写さない */
import type { Figure, View } from "./types";

export const n = (v: number, d?: number) => v.toLocaleString("en-US", d === undefined ? { maximumFractionDigits: 4 } : { minimumFractionDigits: d, maximumFractionDigits: d });
export const signed = (v: number, d?: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${n(Math.abs(v), d)}`;
export const strength = (r: number) => {
  const a = Math.abs(r);
  const word = a < 0.2 ? "ほとんど無い" : a < 0.4 ? "弱い" : a < 0.6 ? "中くらいの" : "強い";
  return a < 0.2 ? "はっきりした関係は見えません" : `${word}${r > 0 ? "正" : "負"}の相関があります`;
};

export function page(o: { title: string; seoTitle: string; description: string; slug: string; body: string }) {
  return `---\ntitle: "${o.title}"\nseoTitle: "${o.seoTitle}"\ndescription: "${o.description}"\nslug: ${o.slug}\npublishedAt: 未定\npublished: false\ntags: []\n---\n\n${o.body.replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

export const figureBlock = (f: Figure, links: Array<[string, string]>) =>
  `![${f.alt}](data/${f.name}.svg)\n\n<source-link href="${links[0][0]}">${links[0][1]}</source-link>${links.length > 1 ? `\n\nあわせて見る: ${links.slice(1).map(([href, label]) => `[${label}](${href})`).join("、")}` : ""}`;

interface Relation {
  n: number; correlation: number; interval: { low: number; high: number }; correlationExcluded: number; correlationInner: number;
  rankCorrelation: number; partialLogSize: number;
  groups: Array<{ label: string; count: number; medianX: number; medianY: number; shareAbove: number }>;
  counterHigh: Array<{ name: string; x: number; y: number }>; counterHighCount: number;
  counterLow: Array<{ name: string; x: number; y: number }>; counterLowCount: number;
  robustness: Array<{ case: string; r: number; n: number }>;
}

export interface Words {
  /** 地域の呼び方 (市区町村 / 都道府県) */
  area: string;
  x: string; y: string;
  /** 値の後ろに付ける単位 */
  xUnit: string; yUnit: string;
  /** 区分の平均的な町を指す言い方 */
  high: string; low: string;
}

export const robustnessText = (r: Relation, w: Words) => `全${w.area}の相関係数は${n(r.correlation, 2)}でした。${w.area}を取り直す計算を2,000回くり返すと、95%の幅は${n(r.interval.low, 2)}から${n(r.interval.high, 2)}です。条件を変えた結果は次のとおりです。

${r.robustness.slice(1).map((c) => `- 条件「${c.case}」では、${n(c.n)}${w.area}で${n(c.r, 2)}です`).join("\n")}

${Math.sign(r.robustness[0].r) !== 0 && r.robustness.every((c) => Math.sign(c.r) === Math.sign(r.correlation) && Math.abs(c.r) >= Math.max(0.2, Math.abs(r.correlation) * 0.6))
  ? "どの条件でも符号は変わらず、大きさも大きくは弱まりませんでした。"
  : r.robustness.every((c) => Math.abs(c.r) < 0.2)
    ? "どの条件でも相関係数はごく小さい値でした。関係があるとは言いにくい結果です。"
    : r.robustness.every((c) => Math.sign(c.r) === Math.sign(r.correlation))
      ? "符号はどの条件でも同じですが、大きさは条件によって変わります。一つの係数だけを取り出して関係の強さを言うことはできません。"
      : "条件によって符号が入れ替わります。一つの係数だけを取り出して関係の有無を言うことはできません。"}`;

export function counterText(r: Relation, w: Words) {
  const list = (items: Relation["counterHigh"]) => items.slice(0, 4).map((c) => `- ${c.name}は、${w.x}が${n(c.x)}${w.xUnit}、${w.y}が${n(c.y)}${w.yUnit}です`).join("\n");
  const direction = r.correlation >= 0;
  return `全体の傾きとは逆の側にある${w.area}も少なくありません。

${w.x}が大きい側の3分の1のうち、${w.y}が全体の中央値を${direction ? "下回る" : "上回る"}${w.area}は${n(r.counterHighCount)}あります。外れ方が大きい順に挙げます。

${list(r.counterHigh)}

反対に、${w.x}が小さい側の3分の1でも、${w.y}が中央値を${direction ? "上回る" : "下回る"}${w.area}は${n(r.counterLowCount)}あります。

${list(r.counterLow)}`;
}

export const groupSentence = (r: Relation, w: Words) =>
  r.groups.map((g) => `「${g.label}」の${n(g.count)}${w.area}は、${w.y}の中央値が${n(g.medianY)}${w.yUnit}です`).join("。") + "。";

export function relationArticle(o: {
  title: string; seoTitle: string; description: string; slug: string;
  words: Words; r: Relation; figure: Figure; sourceLinks: Array<[string, string]>;
  lead: string; reading: string; method: string; limits: string[]; data: string; closing: string;
  /** 測り方を変えると答えがどうなるか (反証で確かめた計算) */
  alt?: string;
}) {
  const w = o.words;
  return page({
    ...o,
    body: `${o.lead}

## ${n(o.r.groups.length)}つの区分で比べる

${figureBlock(o.figure, o.sourceLinks)}

${o.words.x}の小さい順に${w.area}を3つに分けました。${groupSentence(o.r, w)}

${o.reading}

## どう比べたか

${o.method}

対象は、2つの値がそろう${n(o.r.n)}${w.area}です。区分の値は平均ではなく中央値で、一部の大きな値に引っ張られないようにしています。

## 条件を変えても同じ結果か

${robustnessText(o.r, w)}

${o.alt ? `## 測り方を変えるとどうなるか\n\n${o.alt}` : ""}

## 当てはまらない${w.area}

${counterText(o.r, w)}

## この比較で言えないこと

> [!NOTE]
> 相関係数は2つの値の並び方が似ているかを表すだけで、片方がもう片方を動かしたことは示しません。

${o.limits.map((l) => `- ${l}`).join("\n")}

## データについて

${o.data}

${o.closing}
`,
  });
}

/** 関係の分析に共通する視点の記録 */
export function relationViews(r: Relation, w: Words, o: { data: string; population: string; measurement: string; limits: string; figures: string }): Record<string, View> {
  return {
    question: [`${w.x}で3区分した${w.y}の中央値は${r.groups.map((g) => n(g.medianY) + w.yUnit).join("、")}。`, "groups"],
    data: [o.data, "n"],
    population: [o.population, "n"],
    decomposition: { na: "足して合計になる量の分解ではなく、2つの値の並びを比べる問いのため" },
    robustness: [`全体${n(r.correlation, 2)}、${r.robustness.slice(1).map((c) => `${c.case}${n(c.r, 2)}`).join("、")}。`, "robustness"],
    measurement: [o.measurement, "medianY"],
    baseline: [`全${w.area}の中央値は${w.x}${n((r as any).medianX)}${w.xUnit}、${w.y}${n((r as any).medianY)}${w.yUnit}。`, "medianX"],
    counterexample: [`傾きの逆側にある${w.area}が大きい側に${n(r.counterHighCount)}、小さい側に${n(r.counterLowCount)}ある。`, "counterHigh"],
    limits: [o.limits, "interval"],
    figures: [o.figures, "groups"],
  };
}
