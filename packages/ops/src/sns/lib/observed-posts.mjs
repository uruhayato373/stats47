/** SNS の値は取得時点の累積。週報と横断集計で同じ投稿を一度だけ数える。 */
export const counters = ["views", "impressions", "reach", "likes", "comments", "shares", "saves"];
const interactions = ["likes", "comments", "shares", "saves"];

function observedSum(values) {
  const numbers = values.filter((v) => v != null && String(v).trim() !== "").map(Number).filter(Number.isFinite);
  return numbers.length ? numbers.reduce((sum, n) => sum + n, 0) : null;
}

export function observedPosts(rows) {
  const latest = new Map();
  for (const r of rows) {
    // 台帳 ID 優先。同一テーマの別投稿をまとめない。未結合の外部キーから台帳 ID は推測しない。
    if (!r.platform || (!r.sns_post_id && !r.content_key)) continue;
    const key = JSON.stringify([r.platform, r.sns_post_id ? "id" : "external", String(r.sns_post_id || r.content_key)]);
    const last = latest.get(key);
    if (!last || Date.parse(r.fetched_at) > Date.parse(last.fetched_at)) latest.set(key, r);
  }
  const posts = [...latest.values()].map((r) => ({
    ...r,
    eng: observedSum(interactions.map((k) => r[k])),
  }));
  /** @type {Map<string, typeof posts>} */
  const byPlatform = new Map();
  for (const r of posts) byPlatform.set(r.platform, [...(byPlatform.get(r.platform) ?? []), r]);
  /** @type {Record<string, Record<string, any>>} */
  const totals = Object.fromEntries([...byPlatform].map(([platform, group]) => [
    platform, {
      posts: group.length,
      unlinked: group.filter((r) => !r.sns_post_id).length,
      ...Object.fromEntries([...counters, "eng"].map((key) => [key, observedSum(group.map((r) => r[key]))])),
    },
  ]));
  const ranked = posts.filter((r) => r.eng != null).sort((a, b) => b.eng - a.eng || Number(b.impressions || 0) - Number(a.impressions || 0));
  return { posts, totals, ranked };
}
