/**
 * 「最近見たランキング」の端末内の保存 (RANKING-RECENT-VIEWS-01・2026-12-25 オーナー決定)。
 *
 * 使う人が自分で有効にしたときだけ、直近 3 件の条件をこのブラウザの localStorage に置く。外部へは送らない。
 * 保存の有無がそのまま有効・停止を表す (キーが無い = 無効)。停止するとキーごと消えるので、何も残らない。
 * 保存する項目を変えるときは、プライバシーポリシー (app/privacy/page.tsx) の「端末内の保存」も直す。
 */
export const RECENT_RANKINGS_STORAGE_KEY = "stats47_recent_rankings";
export const MAX_RECENT_RANKINGS = 3;

export interface RecentRanking {
  rankingKey: string;
  title: string;
  /** 見ていた年 */
  yearCode: string;
  yearName: string;
  /** 見たときの最新の年 */
  latestYearName: string;
  /** 計算方法の識別子と名前 (元の値は null) */
  norm: string | null;
  normLabel: string | null;
  /** 詳細を開いた県 (2 桁のコードと名前。開いていなければ null) */
  prefCode: string | null;
  prefName: string | null;
}

const listeners = new Set<() => void>();

export function subscribeRecentRankings(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** 保存された文字列。無効・保存領域が使えないブラウザでは null */
export function readRecentRankingsRaw(): string | null {
  try {
    return window.localStorage.getItem(RECENT_RANKINGS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isRecentRanking(value: unknown): value is RecentRanking {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    [v.rankingKey, v.title, v.yearCode, v.yearName, v.latestYearName].every(isText) &&
    [v.norm, v.normLabel, v.prefCode, v.prefName].every((x) => x === null || isText(x))
  );
}

/** 読めない中身は「有効・0 件」として扱い、次の保存で書き直す */
export function parseRecentRankings(raw: string | null): RecentRanking[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isRecentRanking).slice(0, MAX_RECENT_RANKINGS) : [];
  } catch {
    return [];
  }
}

function write(items: RecentRanking[] | null): boolean {
  try {
    if (items) window.localStorage.setItem(RECENT_RANKINGS_STORAGE_KEY, JSON.stringify(items));
    else window.localStorage.removeItem(RECENT_RANKINGS_STORAGE_KEY);
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

/** 有効にする。保存できないブラウザなら false */
export const enableRecentRankings = (current: RecentRanking) => write([current]);
/** 停止する (保存も消える) */
export const disableRecentRankings = () => write(null);
/** 保存した一覧だけを消す (有効のまま) */
export const clearRecentRankings = () => write([]);

/** 有効なときだけ、今の条件を先頭に置く。同じランキングは最後の条件だけを残す */
export function saveRecentRanking(current: RecentRanking) {
  const raw = readRecentRankingsRaw();
  if (raw === null) return;
  const next = [
    current,
    ...parseRecentRankings(raw).filter((item) => item.rankingKey !== current.rankingKey),
  ].slice(0, MAX_RECENT_RANKINGS);
  if (JSON.stringify(next) !== raw) write(next);
}
