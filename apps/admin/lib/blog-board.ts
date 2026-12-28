/**
 * ブログ管理画面の純関数。記事台帳の行を一覧の行に組み立て、月別の公開本数を数える。読み取りのみ。
 * 公開日 (publishedAt) は一括の移行・再登録で同じ日に大量に付くことがあり、その月の本数は実際の公開ペースを表さない。
 * 1 日に BULK_DAY_MIN 本以上ある月は「実態を表さない」と判定し、本数を出さない (推測で埋めない)。
 */

export type BlogStatus = "published" | "unpublished" | "gone";

export type BlogArticle = { slug: string; title: string; status: BlogStatus; publishedAt?: string; updatedAt?: string };
export type Traffic = { clicks: number; impressions: number };

/** 型が規則で決まらない記事のファセット値 */
export const UNCLASSIFIED_TYPE = "unclassified";

export const STATUS_LABEL: Record<BlogStatus, string> = { published: "公開", unpublished: "未公開", gone: "撤去済み" };

/** 1 日にこの本数以上の公開日が付いた日は、一括の移行とみなす (月の目標が 25〜30 本で、通常は 1 日に 1〜2 本) */
export const BULK_DAY_MIN = 10;

export type BlogRowData = {
  slug: string;
  title: string;
  status: BlogStatus;
  publishedAt: string | null;
  type: string;
  /** 直近 28 日の GSC。記録に無い記事は null (0 と区別する) */
  traffic: Traffic | null;
};

export function buildBlogRows(articles: BlogArticle[], typeOf: (slug: string) => string | null, trafficOf: (slug: string) => Traffic | undefined): BlogRowData[] {
  return articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    status: a.status,
    publishedAt: a.publishedAt ?? null,
    type: typeOf(a.slug) ?? UNCLASSIFIED_TYPE,
    traffic: trafficOf(a.slug) ?? null,
  }));
}

export type BulkDay = { date: string; count: number };
export type MonthCount = {
  month: string;
  /** 公開状態の記事のうち、公開日がその月の本数 */
  count: number;
  /** 1 日に BULK_DAY_MIN 本以上の日。空でなければ本数は実態を表さない */
  bulkDays: BulkDay[];
  /** 本数を画面に出してよいか */
  reliable: boolean;
};

/** 月ごとの公開本数 (古い順)。公開状態でない記事・公開日が無い記事は数えない */
export function publishedPerMonth(articles: BlogArticle[]): MonthCount[] {
  const byDay = new Map<string, number>();
  for (const a of articles) {
    if (a.status !== "published" || !a.publishedAt) continue;
    byDay.set(a.publishedAt, (byDay.get(a.publishedAt) ?? 0) + 1);
  }
  const months = new Map<string, { count: number; bulkDays: BulkDay[] }>();
  for (const [date, count] of [...byDay].sort(([a], [b]) => a.localeCompare(b))) {
    const month = date.slice(0, 7);
    const m = months.get(month) ?? { count: 0, bulkDays: [] };
    m.count += count;
    if (count >= BULK_DAY_MIN) m.bulkDays.push({ date, count });
    months.set(month, m);
  }
  return [...months].map(([month, m]) => ({ month, ...m, reliable: m.bulkDays.length === 0 }));
}

/** 指定した月 (YYYY-MM) の本数。その月に公開日が 1 本も無ければ 0 本で、信頼できるとみなす */
export function monthCount(articles: BlogArticle[], month: string): MonthCount {
  return publishedPerMonth(articles).find((m) => m.month === month) ?? { month, count: 0, bulkDays: [], reliable: true };
}

/** 月の目標本数 (typeMix.perMonth の合計)。"1-2" のような幅は下限・上限に分けて足す */
export function monthlyTarget(perMonth: Record<string, number | string>): { min: number; max: number } {
  let min = 0;
  let max = 0;
  for (const v of Object.values(perMonth)) {
    const [lo, hi] = String(v).split("-").map(Number);
    min += lo;
    max += hi ?? lo;
  }
  return { min, max };
}

/** topic-queue の summary から、待ち行列の残り (pending) を取り出す */
export function pendingCount(summary: unknown): number | null {
  const n = (summary as { pending?: unknown } | null)?.pending;
  return typeof n === "number" ? n : null;
}

/** 現在の月 (日本時間) を YYYY-MM で返す */
export function currentMonthJst(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit" }).format(now).slice(0, 7);
}
