/**
 * X のブックマーク収集の判定 (純関数)。収集の本体は .claude/scripts/sns/collect-x-bookmarks.mjs。
 * 規約: .claude/rules/reference-source-standards.md「X ブックマーク」。
 */

/** status URL から投稿 ID を取る。自アカウント以外の投稿も対象 */
export function statusIdFromHref(href) {
  const m = /^\/([A-Za-z0-9_]+)\/status\/(\d+)$/.exec(String(href || ""));
  return m ? { author: m[1], id: m[2] } : null;
}

/**
 * 画面で見えた投稿 (新しい順) を受け取り、まだ台帳に無い分だけを返す。
 * 台帳にある ID に届いたら、それより古い分は取り込み済みなので止める (all のときは止めずに未登録だけを返す)。
 * @param {Array<{id:string}>} seen 画面の上から順 (ブックマークした新しい順)
 * @param {Set<string>} known 台帳の ID
 * @returns {{ fresh: Array<{id:string}>, reachedKnown: boolean }}
 */
export function takeUntilKnown(seen, known, { all = false } = {}) {
  const fresh = [];
  const ids = new Set();
  for (const item of seen) {
    if (ids.has(item.id)) continue;
    ids.add(item.id);
    if (known.has(item.id)) {
      if (all) continue;
      return { fresh, reachedKnown: true };
    }
    fresh.push(item);
  }
  return { fresh, reachedKnown: false };
}

/** 画像 URL を原寸の形にそろえ、重複を除く (X の画像は ?format=jpg&name=small のように大きさを選べる) */
export function normalizeImageUrls(urls) {
  const out = [];
  for (const raw of urls || []) {
    let u;
    try {
      u = new URL(raw);
    } catch {
      continue;
    }
    if (u.hostname !== "pbs.twimg.com" || !u.pathname.startsWith("/media/")) continue;
    u.searchParams.set("name", "orig");
    if (!u.searchParams.get("format")) u.searchParams.set("format", "jpg");
    const s = u.toString();
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

/**
 * 本文の外部リンクを、たどる対象だけに絞る。X 自身のページ (プロフィール・ハッシュタグ・投稿) は外す。
 * t.co の短縮リンクは残す (展開はブラウザで開いて最終 URL を取る)。
 */
export function externalLinks(hrefs) {
  const out = [];
  for (const raw of hrefs || []) {
    let u;
    try {
      u = new URL(raw, "https://x.com");
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol)) continue;
    if (["x.com", "twitter.com", "www.x.com", "mobile.x.com"].includes(u.hostname)) continue;
    const s = u.toString();
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

/** 台帳の週の表記 (ISO 週。週次レビューの data/reviews/weekly/YYYY-Www と同じ) */
export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/**
 * 収集した分を台帳へ足す。既にある ID は触らない (判定済みの行を収集で上書きしない)。
 * 新しい行は未判定 (verdict: "untriaged") で入り、週次レビューが判定を書く。並びはブックマークした新しい順を保つ。
 * @param {{bookmarks: object[]}} ledger
 * @param {Array<{id:string,author:string,url:string,postedAt?:string|null,linkedUrls:string[],driveFolder:string}>} collected 新しい順
 * @param {string} week
 */
export function mergeCollected(ledger, collected, week) {
  const have = new Set(ledger.bookmarks.map((b) => b.id));
  const rows = collected
    .filter((c) => !have.has(c.id))
    .map((c) => ({
      id: c.id,
      url: c.url,
      author: c.author,
      postedAt: c.postedAt ?? null,
      bookmarkedWeek: week,
      linkedUrls: c.linkedUrls,
      driveFolder: c.driveFolder,
      verdict: "untriaged",
    }));
  return { ...ledger, bookmarks: [...rows, ...ledger.bookmarks] };
}
