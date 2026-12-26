/** 1 企画の定義。build.ts が読む。結果 (run の戻り値) の中の値だけを本文と台帳に使う */
export type View = [result: string, evidence: string] | { na: string };
export interface Figure {
  name: string;
  template: "grouped-bar" | "stacked-bar" | "line";
  title: string;
  reads: string;
  scope: "prefecture" | "municipality";
  metrics?: Array<{ key: string; year: number }>;
  supports?: string[];
  alt: string;
  meta: string;
  note?: string;
  source: string;
  rows: string;
  category?: string;
  series?: Array<{ label: string; field: string }>;
  unit: string;
  decimals?: number;
  transform: string;
  displaySources: Array<{ label: string; surveyId?: string }>;
}
export interface Analysis<R = any> {
  key: string;
  issue: string;
  slug: string;
  question: string;
  titleHint: string;
  /** 要確認に移した理由。あるうちは台帳へ書き戻さない (条件は data/reviews/analyses/2026-12-26-growth-analysis.md) */
  parked?: string;
  typeReason: string;
  questionTerms: string[];
  metrics: Array<{ alias: string; key: string; years: number[] }>;
  /** R2 の指標でない出典を図の source に書くとき (e-Stat の表など) */
  sources?: string;
  links: Array<[string, string]>;
  sourceLinks: Array<[string, string]>;
  run(): Promise<R>;
  finding(r: R): string;
  caveats(r: R): string[];
  views(r: R): Record<"question" | "data" | "population" | "decomposition" | "robustness" | "measurement" | "baseline" | "counterexample" | "limits" | "figures", View>;
  claims(r: R): Array<[text: string, value: string]>;
  figures(r: R): Figure[];
  article(r: R): string;
}
