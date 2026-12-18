import "server-only";

import fs from "node:fs";
import path from "node:path";

import { projectRoot } from "./project-root";

/** 撮影の置き場 (.claude/scripts/page-quality/layout-review.ts が書く。git にも R2 にも置かない) */
export const LAYOUT_REVIEW_ROOT = ".local/layout-review/latest";

export type LayoutScenario = "now" | "hide" | "row";

export type LayoutReviewManifest = {
  generatedAt: string;
  baseUrl: string;
  version?: string;
  pages: { id: string; label: string; path: string }[];
  widths: number[];
  scenarios: LayoutScenario[];
  measures: { page: string; width: number; shellWidth: number | null; railStacked: boolean; railAds: number; bodyAds: number; overflow?: number; firstHeading?: number | null; firstAd?: number | null }[];
  shots: { page: string; width: number; scenario: LayoutScenario; file: string; height: number }[];
};

/** 撮影の一覧。まだ撮っていなければ null */
export function layoutReviewManifest(baseline = false): LayoutReviewManifest | null {
  const file = path.join(projectRoot(), LAYOUT_REVIEW_ROOT, baseline ? "baseline.json" : "manifest.json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as LayoutReviewManifest;
}

/** 同じページ識別子でも代表 URL の変更後は比較しない。 */
export function baselineFor(previous: LayoutReviewManifest | null, page: { id: string; path: string }, width: number) {
  if (!previous?.pages.some((p) => p.id === page.id && p.path === page.path)) return undefined;
  const shot = previous.shots.find((s) => s.page === page.id && s.width === width && s.scenario === "now");
  return shot && { ...shot, scenario: "before" as const };
}
