/**
 * 市区町村ランキングの管理画面の純関数。ページの索引 (municipality-ranking) に、直近 28 日の GSC・都道府県版の有無・解説の有無を重ねて一覧の行にする。読み取りのみ。
 * GSC に載らないページは 0 にせず null のまま残し、画面で「—」にする。
 */

import type { Traffic } from "./ranking-board";

export type MunicipalityPage = { key: string; title: string; href: string; published?: boolean };

/** 公開の状態。未公開は、重複として転送したものとそれ以外に分ける */
export type MunicipalityStatus = "published" | "redirected" | "unpublished";

export const MUNICIPALITY_STATUS_LABEL: Record<MunicipalityStatus, string> = {
  published: "公開",
  redirected: "統合済み",
  unpublished: "未公開",
};

export type MunicipalityRow = {
  key: string;
  title: string;
  href: string;
  status: MunicipalityStatus;
  /** 同じ指標の都道府県ランキングを公開しているか */
  hasPrefecture: boolean;
  /** 市区町村ランキングの解説 (data/municipalities/ai-content) を持つか */
  hasAiContent: boolean;
  /** 直近 28 日の GSC。記録に無いページは null (0 と区別する) */
  traffic: Traffic | null;
};

export type MunicipalityInput = {
  pages: MunicipalityPage[];
  /** 都道府県ランキングを公開している key */
  prefecturePublished: ReadonlySet<string>;
  /** 市区町村ランキングの転送の台帳の from */
  redirected: ReadonlySet<string>;
  /** 解説を持つ key */
  aiContentKeys: ReadonlySet<string>;
  trafficOf: (href: string) => Traffic | undefined;
};

/** 索引の題は「〜の市区町村ランキング」なので、一覧では指標名だけにする */
const TITLE_SUFFIX = "の市区町村ランキング";

export function municipalityStatus(page: MunicipalityPage, redirected: ReadonlySet<string>): MunicipalityStatus {
  if (page.published) return "published";
  return redirected.has(page.key) ? "redirected" : "unpublished";
}

/** 表示回数の多い順 (記録なしは後ろ)、同じなら key の順 */
export function buildMunicipalityRows(input: MunicipalityInput): MunicipalityRow[] {
  return input.pages
    .map((p): MunicipalityRow => ({
      key: p.key,
      title: p.title.endsWith(TITLE_SUFFIX) ? p.title.slice(0, -TITLE_SUFFIX.length) : p.title,
      href: p.href,
      status: municipalityStatus(p, input.redirected),
      hasPrefecture: input.prefecturePublished.has(p.key),
      hasAiContent: input.aiContentKeys.has(p.key),
      traffic: input.trafficOf(p.href) ?? null,
    }))
    .sort((a, b) => (b.traffic?.impressions ?? -1) - (a.traffic?.impressions ?? -1) || a.key.localeCompare(b.key));
}

export type MunicipalitySummary = {
  published: number;
  unpublished: number;
  /** 公開中のうち、都道府県ランキングが無く市区町村だけで公開している指標 */
  municipalityOnly: number;
  /** 直近 28 日にクリックがあったページの数。GSC の記録が読めなかったときは null */
  withClicks: number | null;
  /** 公開中のうち解説を持つページの数 */
  withAiContent: number;
};

export function summarizeMunicipalityRows(rows: MunicipalityRow[], trafficKnown: boolean): MunicipalitySummary {
  const published = rows.filter((r) => r.status === "published");
  return {
    published: published.length,
    unpublished: rows.length - published.length,
    municipalityOnly: published.filter((r) => !r.hasPrefecture).length,
    withClicks: trafficKnown ? rows.filter((r) => (r.traffic?.clicks ?? 0) > 0).length : null,
    withAiContent: published.filter((r) => r.hasAiContent).length,
  };
}
