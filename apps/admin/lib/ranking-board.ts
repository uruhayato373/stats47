/**
 * ランキング管理画面の純関数。指標の配線 (reference-metrics) に、直近 28 日の GSC と AI 解説の是正の状態を重ねて一覧の行にする。読み取りのみ。
 * 記録が無い値 (GSC に載らないページ・是正キューに無い指標) は 0 や「最新」にせず null のまま残し、画面で「—」にする。
 */

import type { MetricRow } from "./reference-metrics";

export type Traffic = { clicks: number; impressions: number };
/** 是正キュー (data/ai-content/remediation/remediation-queue.json) の entries[] のうち、画面が使う項目 */
export type AiEntry = { rankingKey: string; status: string; reason: string; impressions?: number | null; position?: number | null };

export const AI_LABEL: Record<string, string> = { ok: "最新", "stale-year": "年が古い", missing: "未生成" };
/** 是正が要る状態 (キューの status) */
export const AI_PENDING_STATUS = "needs-regen";

export type RankingRowData = MetricRow & {
  /** 直近 28 日の GSC。記録に無い指標は null (0 と区別する) */
  traffic: Traffic | null;
  /** AI 解説の是正の状態。キューに載っていない指標は null */
  ai: AiEntry | null;
  /** 未公開の理由。公開中の指標は null */
  unpublishedReason: UnpublishedReason | null;
};

/**
 * 未公開の理由。都道府県のページが無い指標を、公開し直せるものと区別するために分ける。
 * 判定は上から順: 別の指標へ 301 で転送している → 410 で退役した → 市区町村ランキングだけ公開 → テーマのグラフ専用 → その他。
 */
export type UnpublishedReason = "redirected" | "gone" | "municipality" | "theme" | "other";

export const UNPUBLISHED_LABEL: Record<UnpublishedReason, string> = {
  redirected: "統合済み",
  gone: "削除済み",
  municipality: "市区町村で公開",
  theme: "テーマ用",
  other: "その他",
};

export const UNPUBLISHED_REASONS = Object.keys(UNPUBLISHED_LABEL) as UnpublishedReason[];

/** URL の履歴の台帳 (転送・退役) から読んだ key の集合 */
export type UrlHistory = { redirected: ReadonlySet<string>; gone: ReadonlySet<string> };

/** テーマのグラフだけが使う指標の key の接頭辞 (都道府県のランキングページを持たない) */
const THEME_ONLY_PREFIX = "theme-";

export function unpublishedReason(row: MetricRow, history: UrlHistory): UnpublishedReason | null {
  if (row.published) return null;
  if (history.redirected.has(row.key)) return "redirected";
  if (history.gone.has(row.key)) return "gone";
  if (row.hasMunicipality) return "municipality";
  if (row.key.startsWith(THEME_ONLY_PREFIX)) return "theme";
  return "other";
}

export function aiLabel(entry: AiEntry): string {
  return AI_LABEL[entry.reason] ?? entry.reason;
}

export function aiPending(entry: AiEntry): boolean {
  return entry.status === AI_PENDING_STATUS;
}

export function buildRankingRows(
  metrics: MetricRow[],
  trafficOf: (href: string) => Traffic | undefined,
  aiOf: (key: string) => AiEntry | undefined,
  history: UrlHistory = { redirected: new Set(), gone: new Set() },
): RankingRowData[] {
  return metrics.map((m) => ({ ...m, traffic: trafficOf(m.href) ?? null, ai: aiOf(m.key) ?? null, unpublishedReason: unpublishedReason(m, history) }));
}

export type RankingSummary = {
  published: number;
  unpublished: number;
  /** 未公開の理由ごとの件数 (合計は unpublished と一致する) */
  unpublishedByReason: Record<UnpublishedReason, number>;
  /** 直近 28 日にクリックがあった指標の数。GSC の記録が読めなかったときは null */
  withClicks: number | null;
  /** AI 解説の是正待ち (キューの status が needs-regen) の件数。キューが読めなかったときは null */
  aiPending: number | null;
};

export function summarizeRankings(rows: RankingRowData[], entries: AiEntry[] | null, trafficKnown: boolean): RankingSummary {
  return {
    published: rows.filter((r) => r.published).length,
    unpublished: rows.filter((r) => !r.published).length,
    unpublishedByReason: Object.fromEntries(UNPUBLISHED_REASONS.map((reason) => [reason, rows.filter((r) => r.unpublishedReason === reason).length])) as Record<UnpublishedReason, number>,
    withClicks: trafficKnown ? rows.filter((r) => (r.traffic?.clicks ?? 0) > 0).length : null,
    aiPending: entries ? entries.filter(aiPending).length : null,
  };
}

export type RemediationRow = {
  key: string;
  title: string;
  /** 是正が要る理由の表示名 (知らない値はキューの値のまま) */
  reason: string;
  /** キューが記録した直近の表示回数と平均順位。記録が無ければ null */
  impressions: number | null;
  position: number | null;
};

/**
 * AI 解説の是正待ち (status が needs-regen) を、検索で見られている回数の多い順に limit 件選ぶ。
 * 表示回数が同じなら key の順。表示回数の記録が無いものは最後に回す (0 とは区別して null のまま残す)。
 */
export function remediationRows(entries: AiEntry[], titleOf: (key: string) => string | undefined, limit: number): RemediationRow[] {
  return entries
    .filter(aiPending)
    .map((e) => ({
      key: e.rankingKey,
      title: titleOf(e.rankingKey) ?? e.rankingKey,
      reason: aiLabel(e),
      impressions: typeof e.impressions === "number" ? e.impressions : null,
      position: typeof e.position === "number" ? e.position : null,
    }))
    .sort((a, b) => (b.impressions ?? -1) - (a.impressions ?? -1) || a.key.localeCompare(b.key))
    .slice(0, limit);
}
