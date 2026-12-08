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
  /** 都道府県ランキングの公開の状態。未公開は理由で分ける */
  status: PrefectureStatus;
};

/**
 * 都道府県ランキングの公開の状態。未公開は、公開し直せるものと区別するために理由で分ける。
 * 判定は上から順: 都道府県のページを公開 → 別の指標へ 301 で転送 → 410 で退役 → テーマのグラフ専用 → その他。
 */
export type PrefectureStatus = "published" | UnpublishedReason;
export type UnpublishedReason = "redirected" | "gone" | "theme" | "other";

export const STATUS_LABEL: Record<PrefectureStatus, string> = {
  published: "公開",
  redirected: "統合済み",
  gone: "削除済み",
  theme: "テーマ用",
  other: "その他",
};

export const UNPUBLISHED_REASONS: UnpublishedReason[] = ["redirected", "gone", "theme", "other"];

/**
 * 分け方に使う台帳の key の集合。redirected・gone は URL の履歴 (都道府県の転送・退役)、
 * municipalityKeys は市区町村ランキングの索引に載る key (公開・未公開を問わない = 市区町村の値を持つ指標)。
 */
export type UrlHistory = { redirected: ReadonlySet<string>; gone: ReadonlySet<string>; municipalityKeys: ReadonlySet<string> };

/** テーマのグラフだけが使う指標の key の接頭辞 (都道府県のランキングページを持たない) */
const THEME_ONLY_PREFIX = "theme-";

/**
 * 都道府県のページを一度も持たない市区町村の指標か。市区町村ランキングの画面で扱い、都道府県の一覧には出さない。
 * 転送・退役した key は都道府県のページを持っていたので都道府県の側に残す。
 */
export function isMunicipalityOnly(row: MetricRow, history: UrlHistory): boolean {
  return !row.published && !history.redirected.has(row.key) && !history.gone.has(row.key) && history.municipalityKeys.has(row.key);
}

export function prefectureStatus(row: MetricRow, history: UrlHistory): PrefectureStatus {
  if (row.published) return "published";
  if (history.redirected.has(row.key)) return "redirected";
  if (history.gone.has(row.key)) return "gone";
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
  history: UrlHistory = { redirected: new Set(), gone: new Set(), municipalityKeys: new Set() },
): RankingRowData[] {
  return metrics
    .filter((m) => !isMunicipalityOnly(m, history))
    .map((m) => ({ ...m, traffic: trafficOf(m.href) ?? null, ai: aiOf(m.key) ?? null, status: prefectureStatus(m, history) }));
}

export type RankingSummary = {
  published: number;
  /** 都道府県のページを公開していない指標 (市区町村だけの指標は含めない) */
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
    published: rows.filter((r) => r.status === "published").length,
    unpublished: rows.filter((r) => r.status !== "published").length,
    unpublishedByReason: Object.fromEntries(UNPUBLISHED_REASONS.map((reason) => [reason, rows.filter((r) => r.status === reason).length])) as Record<UnpublishedReason, number>,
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
