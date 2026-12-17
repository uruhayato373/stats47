/**
 * ブログ記事の「絵の系統」の分類表 (SSOT)。
 *
 * 記事の category・archetype・tags から 6 系統 × motif を決定的に選び、画像の生成記録 (metadata.background) に残す。
 * 背景の画像とプロンプトは Codex の経路 (lib/blog-background-status.ts) が持ち、ここには置かない。
 *
 * 正典: .claude/rules/ogp-image-standards.md §5 / 関連: apps/web/scripts/lib/blog-ogp-visual.ts (解決)
 */

import type { OgpVisualType } from "@stats47/types";

export const OGP_VISUAL_TYPES: readonly OgpVisualType[] = [
  "map",
  "people",
  "economy",
  "industry",
  "timeline",
  "comparison",
] as const;

/** 6 系統 × 許可 motif (先頭が既定)。frontmatter の ogpMotif はここに登録した id のみ許可。 */
export const OGP_VISUAL_CATALOG: Record<OgpVisualType, readonly string[]> = {
  map: ["prefecture-comparison", "dots-47", "region-blocks"],
  people: ["households", "generations", "education-health"],
  economy: ["coins-budget", "shopping-basket", "abstract-chart"],
  industry: ["office-work", "factory", "farming-fishery"],
  timeline: ["rising-line", "long-term-change", "tree-rings"],
  comparison: ["left-right-panels", "big-small-bars", "top-bottom"],
};

/**
 * category (e-Stat 17 軸) → visualType の決定的対応表。
 * 曖昧なものは既定寄り (map) に倒す。分類はコードで固定しモデルに委ねない。
 */
export const CATEGORY_TO_VISUAL: Record<string, OgpVisualType> = {
  landweather: "map",
  population: "people",
  laborwage: "industry",
  agriculture: "industry",
  miningindustry: "industry",
  commercial: "economy",
  economy: "economy",
  construction: "people",
  energy: "map",
  tourism: "map",
  educationsports: "people",
  administrativefinancial: "economy",
  safetyenvironment: "comparison",
  socialsecurity: "people",
  international: "map",
  infrastructure: "industry",
  ict: "industry",
};

/** blog archetype (A-G) → visualType。正典: .claude/rules/blog-quality-standards.md */
export const ARCHETYPE_TO_VISUAL: Record<string, OgpVisualType> = {
  A: "map",
  B: "comparison",
  C: "timeline",
  D: "people",
  D2: "economy",
  E: "map",
  F: "map",
  G: "map",
};

/** tagKey (英/日の一部) → visualType。先に一致したものを採る (Object 挿入順で決定的)。 */
export const TAG_TO_VISUAL: Record<string, OgpVisualType> = {
  population: "people",
  aging: "people",
  household: "people",
  marriage: "people",
  education: "people",
  health: "people",
  housing: "people",
  income: "economy",
  price: "economy",
  consumption: "economy",
  finance: "economy",
  food: "economy",
  labor: "industry",
  wage: "industry",
  occupation: "industry",
  agriculture: "industry",
  manufacturing: "industry",
  timeseries: "timeline",
  future: "timeline",
  trend: "timeline",
  migration: "map",
  region: "map",
  ranking: "comparison",
  comparison: "comparison",
};

/** 既定値 (どの tier にも一致しないとき)。 */
export const DEFAULT_VISUAL_TYPE: OgpVisualType = "map";
export const DEFAULT_MOTIF = "prefecture-comparison";

/** visualType の既定 motif (先頭)。 */
export function defaultMotifFor(visualType: OgpVisualType): string {
  return OGP_VISUAL_CATALOG[visualType][0] ?? DEFAULT_MOTIF;
}

/** motif が visualType に登録済みか。未登録は既定 motif に落とす判定に使う。 */
export function isValidMotif(visualType: OgpVisualType, motif: string): boolean {
  return OGP_VISUAL_CATALOG[visualType].includes(motif);
}

export function isValidVisualType(v: string): v is OgpVisualType {
  return (OGP_VISUAL_TYPES as readonly string[]).includes(v);
}
