/** 2 つの値の関係を問う企画の型。定義 (値の作り方と文章) を受け取り Analysis を返す */
import { at, load, relation, round, type Level, type Obs, type Pair } from "./lib";
import { n, relationArticle, relationViews, type Words } from "./md";
import type { Analysis, Figure } from "./types";

type R = ReturnType<typeof relation> & { total: number; dropped: number };

export interface RelationConfig {
  key: string; issue: string; slug: string; question: string; typeReason: string; questionTerms: string[];
  metrics: Array<{ alias: string; key: string; years: number[] }>;
  level: Level;
  /** 指標の別名 → 地域ごとの値。x と y はこの値から作る。null は対象外 */
  x(v: (alias: string, year: number) => number | null, code: string): number | null;
  y(v: (alias: string, year: number) => number | null, code: string): number | null;
  /** 県の問いで東京都を除く、など。省くと人口最大の地域 (市区町村は 23 区) */
  exclude?: { label: string; test: (p: Pair) => boolean };
  words: Words;
  groupLabels: [string, string, string];
  digits?: number;
  links: Array<[string, string]>;
  sourceLinks: Array<[string, string]>;
  title: string; seoTitle: string;
  description(r: R): string;
  finding(r: R): string;
  caveats: string[];
  lead(r: R): string;
  reading(r: R): string;
  method: string;
  limits: string[];
  data: string;
  closing: string;
  figure: { name: string; title: string; reads: string; unit?: string; meta: string; source: string; transform: string; displaySources: Array<{ label: string; surveyId?: string }> };
  measurement: string;
  parked?: string;
  /** 指標の外の表を読んで作る図の出典 */
  sources?: string;
  /** 答えを示す図を先頭に足す */
  moreFigures?: Figure[];
  /** 主の図の差し替え (系列など) */
  chart?: Partial<Figure>;
  /** 指標の外の表 (e-Stat) (e-Stat) を先に読む */
  prepare?(): Promise<void>;
  /** 関係の計算の外で本文に使う値 (海の無い県など) */
  extra?(data: Map<string, Map<string, Obs>>, size: Map<string, Obs>, pairs: Pair[]): Record<string, unknown>;
  alt?(r: R): string;
  /** 台帳の claims に足す値 (本文に出る追加の数値) */
  claims?(r: R): Array<[string, string]>;
}

export function relationAnalysis(c: RelationConfig): Analysis<R> {
  const figure = (): Figure => ({
    ...c.figure,
    template: "grouped-bar",
    scope: c.level === "city" ? "municipality" : "prefecture",
    alt: c.figure.title,
    rows: "groups",
    category: "label",
    series: [{ label: c.words.y, field: "medianY" }],
    unit: c.words.yUnit || c.figure.unit || "指数",
    supports: ["groups.0.medianY", "groups.2.medianY"],
    ...c.chart,
  });
  return {
    parked: c.parked, key: c.key, issue: c.issue, slug: c.slug, question: c.question, titleHint: c.title, typeReason: c.typeReason,
    questionTerms: c.questionTerms, metrics: c.metrics, links: c.links, sourceLinks: c.sourceLinks, sources: c.sources,
    async run() {
      await c.prepare?.();
      const data = new Map<string, Map<string, Obs>>();
      for (const m of c.metrics) data.set(m.alias, await load(m.key, c.level));
      const size = await load("total-population", c.level);
      const codes = [...data.get(c.metrics[0].alias)!.keys()].sort();
      const pairs: Pair[] = [];
      for (const code of codes) {
        const v = (alias: string, year: number) => at(data.get(alias)!, code, year);
        const x = c.x(v, code), y = c.y(v, code), s = at(size, code, 2020);
        if (x === null || y === null || !Number.isFinite(x) || !Number.isFinite(y) || !s) continue;
        const name = data.get(c.metrics[0].alias)!.get(code)!.name;
        pairs.push({ code, name, x, y, size: s });
      }
      const total = c.level === "city" ? [...size.keys()].length : 47;
      const exclude = c.exclude ?? (c.level === "city"
        ? { label: "東京23区を除く", test: (p: Pair) => p.code >= "13101" && p.code <= "13123" }
        : { label: "東京都を除く", test: (p: Pair) => p.code === "13000" });
      return { ...relation(pairs, { groupLabels: c.groupLabels, digits: c.digits, exclude }), total, dropped: total - pairs.length, ...(c.extra ? c.extra(data, size, pairs) : {}) } as R;
    },
    finding: c.finding,
    caveats: (r) => [`対象は${n(r.n)}地域で、値がそろわない${n(r.dropped)}地域は含みません。`, ...c.caveats],
    claims: (r) => [
      [`対象は${n(r.n)}地域。`, "n"],
      [`相関係数は${n(r.correlation, 2)}。`, "correlation"],
      [`「${r.groups[0].label}」の中央値は${n(r.groups[0].medianY)}${c.words.yUnit}。`, "groups.0.medianY"],
      [`「${r.groups[2].label}」の中央値は${n(r.groups[2].medianY)}${c.words.yUnit}。`, "groups.2.medianY"],
      ...(c.claims?.(r) ?? []),
    ],
    views: (r) => relationViews(r, c.words, {
      data: c.data.split("。")[0] + "。",
      population: `${n(r.total)}地域のうち${n(r.n)}地域を使い、${n(r.dropped)}地域は値がそろわず除いた。`,
      measurement: c.measurement,
      limits: c.limits[0],
      figures: c.figure.reads,
    }),
    figures: () => [figure(), ...(c.moreFigures ?? [])],
    article: (r) => relationArticle({
      title: c.title, seoTitle: c.seoTitle, description: c.description(r), slug: c.slug, words: c.words, r, figure: figure(),
      sourceLinks: c.sourceLinks, alt: c.alt?.(r), lead: c.lead(r), reading: c.reading(r), method: c.method, limits: c.limits, data: c.data,
      closing: `${c.closing}\n\n${c.links.map(([href, label]) => `- [${label}](${href})`).join("\n")}`,
    }),
  };
}
export const pct = (a: number | null, b: number | null) => (a === null || b === null || b === 0 ? null : round((a / b - 1) * 100, 2));
