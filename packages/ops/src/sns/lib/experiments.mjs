import { observedPosts } from './observed-posts.mjs';

// 企画 + データ版を固定。別の指標・媒体の結果を推測で割り当てない。
export function experimentResults(trials, posts, rows) {
  const index = new Map(posts.map((p) => [p.id, p]));
  const used = new Set();
  const editions = new Set();
  const results = [];
  for (const trial of trials) {
    const edition = trial.ideaId + '/' + trial.inputHash;
    if (editions.has(edition)) throw Error('企画と入力版が重複 ' + edition);
    editions.add(edition);
    const originals = trial.variants.filter((v) => !v.revisionOf);
    const revisions = trial.variants.filter((v) => v.revisionOf);
    if (trial.channel && originals.length !== 2)
      throw Error('見出し比較の原案は２点 ' + edition);
    if (
      trial.variants.some(
        (v) => Boolean(v.revisionOf) !== Boolean(v.critique?.trim())
      ) ||
      (revisions.length &&
        (!trial.channel ||
          revisions.length !== originals.length ||
          originals.some(
            (v) =>
              revisions.filter(
                (r) => r.revisionOf === v.id && r.format === v.format
              ).length !== 1
          )))
    )
      throw Error('新旧の対応または講評が不正 ' + edition);
    const designs = new Set();
    const headlines = new Set();
    for (const variant of trial.variants) {
      if (trial.channel) {
        const headline = variant.headline?.normalize('NFKC').replace(/\s/g, '');
        if (!headline || headlines.has(headline))
          throw Error('見出しが空または重複 ' + edition);
        headlines.add(headline);
      }
      const design = variant.id ?? variant.format;
      if (designs.has(design))
        throw Error('見本IDの重複 ' + edition + '/' + design);
      designs.add(design);
      for (const id of variant.postIds) {
        if (used.has(id)) throw Error('投稿IDの二重割当 #' + id);
        used.add(id);
        const p = index.get(id);
        if (!p) throw Error('投稿IDが台帳にありません #' + id);
        if (trial.channel && trial.channel !== p.platform)
          throw Error('比較する媒体が違います #' + id);
        const start = Date.parse(p.posted_at);
        const eligible =
          p.status === 'posted' && !p.deleted_at && Number.isFinite(start);
        const candidates = eligible
          ? rows.filter(
              (r) =>
                Number(r.sns_post_id) === id &&
                r.platform === p.platform &&
                Date.parse(r.fetched_at) >= start
            )
          : [];
        const latest = observedPosts(candidates).posts[0];
        const age = latest
          ? Math.floor((Date.parse(latest.fetched_at) - start) / 86400000)
          : null;
        // 週次の累積値が更新された後も、公開168〜192時間未満の記録で比較する。
        const day7 = variant.pilot
          ? observedPosts(
              candidates.filter(
                (r) =>
                  Math.floor((Date.parse(r.fetched_at) - start) / 86400000) ===
                  7
              )
            ).posts[0]
          : null;
        const count = (key, row = latest) => {
          const value = row?.[key];
          return value != null &&
            String(value).trim() &&
            Number.isSafeInteger(Number(value)) &&
            Number(value) >= 0
            ? Number(value)
            : null;
        };
        results.push({
          edition,
          design,
          format: variant.format,
          id,
          platform: p.platform,
          age,
          status: p.deleted_at ? 'deleted' : p.status,
          fetched: latest?.fetched_at ?? null,
          views: count('views'),
          impressions: count('impressions'),
          saves: count('saves'),
          shares: count('shares'),
          day7: day7
            ? {
                fetched: day7.fetched_at,
                views: count('views', day7),
                impressions: count('impressions', day7),
                saves: count('saves', day7),
                shares: count('shares', day7),
              }
            : null,
        });
      }
    }
  }
  return results.map((r) => ({
    ...r,
    paired:
      r.age != null &&
      results.some(
        (other) =>
          other.edition === r.edition &&
          other.design !== r.design &&
          r.platform === other.platform &&
          r.age === other.age &&
          ['views', 'impressions', 'saves', 'shares'].some(
            (k) => r[k] != null && other[k] != null
          )
      ),
  }));
}
