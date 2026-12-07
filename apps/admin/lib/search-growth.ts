/**
 * 検索成長の候補 (data/search-growth/candidates.json) を、管理画面の「次にやること」の行にする純関数。
 * 点数と候補の作り方は packages/ops/src/search-growth が持ち、ここでは読んで並べるだけにする。
 */

export type CandidateArea = "blog" | "ranking" | "theme" | "area" | "other";

export const AREA_OF_PAGE_TYPE: Record<string, CandidateArea> = {
  "blog-detail": "blog",
  "ranking-detail": "ranking",
  "theme-detail": "theme",
  "area-detail": "area",
};

export const AREA_LABEL: Record<CandidateArea, string> = {
  blog: "ブログ",
  ranking: "ランキング",
  theme: "テーマ",
  area: "地域",
  other: "その他",
};

/** 候補の種類の表示名と、何をすれば流入が増えるかの 1 文 */
export const CANDIDATE_TYPE: Record<string, { label: string; action: string }> = {
  "striking-distance": { label: "順位を上げやすい", action: "検索結果の 2 ページ目付近にいる。内容と内部リンクを足して 1 ページ目へ上げる" },
  "ctr-opportunity": { label: "クリック率を上げる余地", action: "表示は多いがクリックが少ない。題名と説明文を検索語に合わせて直す" },
  "crawled-not-indexed": { label: "検索に未登録", action: "クロール済みだが登録されていない。内容の薄さ・重複を直して登録を求める" },
  "measurement-gap": { label: "計測の穴", action: "判断に要るデータが欠けている。計測を足してから判断する" },
};

export interface RawCandidate {
  id: string;
  url: string;
  type: string;
  status: string;
  score: number;
  pageType?: string;
  evidence?: Array<{ metric: string; value: number | string }>;
  baselinePeriod?: { start?: string; end?: string };
  limitations?: string[];
  expectedMetric?: string;
  suggestedVerification?: string;
}

export interface CandidateRow {
  id: string;
  url: string;
  /** URL の最後の部分 (ブログの slug・ランキングの key・テーマの key) */
  key: string;
  area: CandidateArea;
  type: string;
  typeLabel: string;
  action: string;
  status: "pending" | "approved";
  score: number;
  /** 記録が無い指標は null (0 と区別する) */
  impressions: number | null;
  position: number | null;
  ctr: number | null;
  period: string | null;
  expected: string | null;
  verification: string | null;
  limitations: string[];
}

function evidenceValue(c: RawCandidate, metric: string): number | null {
  const v = c.evidence?.find((e) => e.metric === metric)?.value;
  return typeof v === "number" ? v : null;
}

export function toCandidateRow(c: RawCandidate): CandidateRow {
  const meta = CANDIDATE_TYPE[c.type];
  const p = c.baselinePeriod;
  return {
    id: c.id,
    url: c.url,
    key: c.url.split("#")[0].split("?")[0].split("/").filter(Boolean).at(-1) ?? "",
    area: AREA_OF_PAGE_TYPE[c.pageType ?? ""] ?? "other",
    type: c.type,
    typeLabel: meta?.label ?? c.type,
    action: meta?.action ?? "",
    status: c.status === "approved" ? "approved" : "pending",
    score: c.score,
    impressions: evidenceValue(c, "impressions"),
    position: evidenceValue(c, "position"),
    ctr: evidenceValue(c, "ctr"),
    period: p?.start && p?.end ? `${p.start}〜${p.end}` : null,
    expected: c.expectedMetric ?? null,
    verification: c.suggestedVerification ?? null,
    limitations: c.limitations ?? [],
  };
}

/** 審査前 (pending) と承認済み (approved) の候補だけを、承認済みを先・点数の高い順に並べる。見送り (dismissed) は出さない */
export function openCandidates(candidates: RawCandidate[]): CandidateRow[] {
  return candidates
    .filter((c) => c.status === "pending" || c.status === "approved")
    .map(toCandidateRow)
    .sort((a, b) => Number(b.status === "approved") - Number(a.status === "approved") || b.score - a.score || a.id.localeCompare(b.id));
}

export function countByArea(rows: CandidateRow[]): Record<CandidateArea, number> {
  const counts: Record<CandidateArea, number> = { blog: 0, ranking: 0, theme: 0, area: 0, other: 0 };
  for (const r of rows) counts[r.area] += 1;
  return counts;
}

/** 候補の作成日が now から STALE_DAYS 日より古いか (週次の CI が止まっている合図) */
export const STALE_DAYS = 14;
export function isStale(generatedAt: string, now: Date = new Date()): boolean {
  return now.getTime() - new Date(generatedAt).getTime() > STALE_DAYS * 86_400_000;
}
