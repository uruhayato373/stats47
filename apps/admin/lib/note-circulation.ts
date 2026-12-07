/**
 * note からサイトへの回遊を、回遊監査 (note-circulation-audit) と note の閲覧数の記録から組み立てる純関数。
 * 記事ごとの送客数は GA4 に残らない (note のリンクカードは引数付きの URL を使えない) ので、
 * 記事ごとに出すのは「閲覧数」と「サイトへのリンクの有無・形」までにする。
 */

export interface AuditArticle {
  key: string;
  noteKey: string;
  title: string;
  isPaid: boolean;
  noteUrl: string;
  linkCounts: { site: number; cards: number };
}

/** 弱い導線の種類: リンクが無い / 文字のリンクだけでカードが無い */
export type WeakLink = "none" | "text-only";

export const WEAK_LABEL: Record<WeakLink, string> = { none: "サイトへのリンクが無い", "text-only": "リンクカードが無い (文字のリンクだけ)" };

export interface CirculationRow {
  key: string;
  title: string;
  noteUrl: string;
  weak: WeakLink;
  /** 閲覧数の記録が無い記事は null (0 と区別する) */
  pageViews: number | null;
  siteLinks: number;
}

/**
 * 無料の記事のうち、リンクカードが 1 枚も無いものを閲覧数の多い順に並べる (有料の本文は導線を足す対象にしない)。
 * 監査はカードの行き先を区別しないので、note 内へのカードだけがある記事はここに入らない。
 */
export function weakCirculation(articles: AuditArticle[], pageViewsOf: (noteKey: string) => number | undefined): CirculationRow[] {
  return articles
    .filter((a) => !a.isPaid && a.linkCounts.cards === 0)
    .map((a): CirculationRow => ({
      key: a.key,
      title: a.title,
      noteUrl: a.noteUrl,
      weak: a.linkCounts.site === 0 ? "none" : "text-only",
      pageViews: pageViewsOf(a.noteKey) ?? null,
      siteLinks: a.linkCounts.site,
    }))
    .sort((x, y) => (y.pageViews ?? -1) - (x.pageViews ?? -1) || x.key.localeCompare(y.key));
}

export interface CirculationSummary {
  /** note.com からサイトへ来たセッションとページビュー (GA4) */
  sessions: number | null;
  siteViews: number | null;
  /** note の記事の閲覧数の合計 */
  noteViews: number;
  /** サイトへ来た割合 (セッション ÷ note の閲覧)。期間が完全には重ならないので目安 */
  rate: number | null;
  weakCount: number;
  weakViews: number;
}

export function summarizeCirculation(rows: CirculationRow[], noteViews: number, referral: { sessions: number; views: number } | null): CirculationSummary {
  return {
    sessions: referral?.sessions ?? null,
    siteViews: referral?.views ?? null,
    noteViews,
    rate: referral && noteViews > 0 ? referral.sessions / noteViews : null,
    weakCount: rows.length,
    weakViews: rows.reduce((sum, r) => sum + (r.pageViews ?? 0), 0),
  };
}
