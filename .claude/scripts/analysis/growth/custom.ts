/** 関係の形でない問い (内訳・推移・区分の比較) の型。結果の形を固定し、視点と下書きを組み立てる */
import { figureBlock, page } from "./md";
import type { Analysis, Figure, View } from "./types";

export interface CustomResult {
  /** 対象の地域や区分の数 */
  n: number;
  /** 外し方や線引きを変えた値 (2 通り以上) */
  robustness: Array<{ case: string; value: number }>;
  /** 比べる基準の値 */
  baseline: Record<string, number>;
  /** 結論と逆の例 */
  counter: Array<Record<string, unknown>>;
  /** 合計 100 の内訳 (無ければ分解は対象外) */
  shares?: Record<string, number>;
}

export interface CustomConfig<R extends CustomResult> {
  key: string; issue: string; slug: string; question: string; typeReason: string; questionTerms: string[];
  metrics: Array<{ alias: string; key: string; years: number[] }>;
  sources?: string;
  parked?: string;
  moreFigures?: Figure[];
  links: Array<[string, string]>;
  sourceLinks: Array<[string, string]>;
  run(): Promise<R>;
  finding(r: R): string;
  caveats: string[];
  claims(r: R): Array<[string, string]>;
  figure: Omit<Figure, "scope"> & { scope: "prefecture" | "municipality" };
  views(r: R): { question: string; data: string; population: string; decomposition?: string; robustness: string; measurement: string; baseline: string; counterexample: string; limits: string; figures: string };
  title: string; seoTitle: string;
  description(r: R): string;
  lead(r: R): string;
  /** 図の節の見出しと、図の後の解釈 */
  figureHeading: string;
  reading(r: R): string;
  method: string | ((r: R) => string);
  robust(r: R): string;
  counter(r: R): string;
  limits: string[];
  data: string;
  closing: string;
}

export function custom<R extends CustomResult>(c: CustomConfig<R>): Analysis<R> {
  return {
    key: c.key, issue: c.issue, slug: c.slug, question: c.question, titleHint: c.title, typeReason: c.typeReason,
    questionTerms: c.questionTerms, metrics: c.metrics, sources: c.sources, links: c.links, sourceLinks: c.sourceLinks,
    run: c.run, finding: c.finding, parked: c.parked,
    caveats: () => c.caveats,
    claims: c.claims,
    views(r) {
      const v = c.views(r);
      const done = (text: string, key: string): View => [text, key];
      return {
        question: done(v.question, c.figure.rows), data: done(v.data, "n"), population: done(v.population, "n"),
        decomposition: r.shares && v.decomposition ? done(v.decomposition, "shares") : { na: "足して合計になる量の分解ではないため" },
        robustness: done(v.robustness, "robustness"), measurement: done(v.measurement, "n"), baseline: done(v.baseline, "baseline"),
        counterexample: done(v.counterexample, "counter"), limits: done(v.limits, "n"), figures: done(v.figures, c.figure.rows),
      };
    },
    figures: () => [c.figure, ...(c.moreFigures ?? [])],
    article: (r) => page({
      title: c.title, seoTitle: c.seoTitle, description: c.description(r), slug: c.slug,
      body: `${c.lead(r)}

## ${c.figureHeading}

${figureBlock(c.figure, c.sourceLinks)}

${c.reading(r)}

## どう計算したか

${typeof c.method === "function" ? c.method(r) : c.method}

## 条件を変えても同じ結果か

${c.robust(r)}

## 当てはまらない例

${c.counter(r)}

## この分析で言えないこと

> [!NOTE]
> ここで示すのは統計の値の並びと内訳です。どちらがどちらを動かしたかは示していません。

${c.limits.map((l) => `- ${l}`).join("\n")}

## データについて

${c.data}

${c.closing}

${c.links.map(([href, label]) => `- [${label}](${href})`).join("\n")}
`,
    }),
  };
}
