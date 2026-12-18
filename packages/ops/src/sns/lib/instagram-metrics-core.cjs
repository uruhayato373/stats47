'use strict';
/**
 * Instagram の計測の本体 (通信と保存は呼び出し側が渡す)。
 *
 * 投稿ごとの数字のほかに、投稿が 0 件でも残るアカウントの記録 (account.json) を作る。
 * これが無いと、投稿を出す前は「トークンが通るか」「投稿と計測の権限があるか」を確かめる手段が無い
 * (2026-12-04〜12-18 は投稿 0 件で、認証の失敗と区別できなかった)。
 *
 * 指標の出典 (2026-12-18 確認):
 *   投稿: https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights
 *   アカウント: https://developers.facebook.com/docs/instagram-platform/api-reference/instagram-user/insights
 *   投稿の権限の読み取り: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit
 * リールでは profile_visits・follows・プロフィールのリンクのタップは取れない (投稿とストーリーズだけ)。
 */
const { IG_GRAPH, IG_USERNAME } = require('./instagram-api.cjs');

const MEDIA_METRICS = 'reach,saved,shares,views';
// リールだけにある指標。ほかの種類に付けると問い合わせ全体が失敗するので分けて取る
const REEL_METRICS = 'ig_reels_avg_watch_time,reels_skip_rate';
const DENIED = new Set([10, 200, 803]);

/** 権限の読み取りを 1 つ試す。足りない (denied) と、ほかの失敗 (error) を分ける。190 はそのまま投げる */
async function probe(fetchJson, url) {
  try {
    await fetchJson(url);
    return 'ok';
  } catch (error) {
    if (error.code === 190) throw error;
    return DENIED.has(error.code) ? 'denied' : 'error';
  }
}

const valuesOf = (data) => {
  const out = {};
  for (const item of data.data || []) out[item.name] = item.values?.[0]?.value ?? item.total_value?.value ?? item.value ?? '';
  return out;
};

/**
 * @param {{ userId: string, token: string, fetchJson: (url: string) => Promise<any>, now: Date,
 *   upsertMetric: (row: object) => void, wait?: (ms: number) => Promise<void>, log?: (line: string) => void, warn?: (line: string) => void }} deps
 * @returns {Promise<{ account: object, media: object[], saved: number, measured: number }>}
 */
async function collectInstagram({ userId, token, fetchJson, now, upsertMetric, wait = async () => {}, log = () => {}, warn = () => {} }) {
  const q = `access_token=${token}`;
  const fetchedAt = now.toISOString();
  const user = await fetchJson(`${IG_GRAPH}/${userId}?fields=username,media_count,followers_count,follows_count&${q}`);
  if (user.username !== IG_USERNAME) throw new Error('Instagram対象アカウントの照合に失敗しました');

  const account = {
    fetched_at: fetchedAt,
    username: user.username,
    media_count: Number.isFinite(user.media_count) ? user.media_count : null,
    followers_count: Number.isFinite(user.followers_count) ? user.followers_count : null,
    follows_count: Number.isFinite(user.follows_count) ? user.follows_count : null,
    permissions: {
      publish: await probe(fetchJson, `${IG_GRAPH}/${userId}/content_publishing_limit?fields=quota_usage&${q}`),
      insights: await probe(fetchJson, `${IG_GRAPH}/${userId}/insights?metric=reach&period=day&metric_type=total_value&${q}`),
    },
  };

  const media = [];
  let url = `${IG_GRAPH}/${userId}/media?fields=id,caption,permalink,timestamp,media_product_type,like_count,comments_count&limit=100&${q}`;
  while (url) {
    const page = await fetchJson(url);
    media.push(...(page.data || []));
    url = page.paging?.next || null;
    if (url) await wait(500);
  }
  log(`取得: ${media.length} 件 (アカウントの投稿数 ${account.media_count ?? '不明'})`);
  // 一覧だけが空なのは取得の失敗。アカウントの投稿数も 0 なら、投稿がまだ無いだけで認証は通っている
  if (!media.length && account.media_count !== 0)
    throw new Error('メディア0件で計測不能。対象アカウント、公開投稿の有無と権限を確認してください');

  let saved = 0;
  let measured = 0;
  for (const m of media) {
    let insights = {};
    try {
      insights = valuesOf(await fetchJson(`${IG_GRAPH}/${m.id}/insights?metric=${MEDIA_METRICS}&${q}`));
      if (m.media_product_type === 'REELS') {
        try {
          Object.assign(insights, valuesOf(await fetchJson(`${IG_GRAPH}/${m.id}/insights?metric=${REEL_METRICS}&${q}`)));
        } catch (error) {
          if (error.code === 190) throw error;
          warn(`::warning::Instagram リールの視聴の指標 欠測 media=${m.id} code=${error.code ?? 'unknown'}`);
        }
      }
    } catch (error) {
      if (error.code === 190) throw error;
      warn(`::warning::Instagram insights 欠測 media=${m.id} code=${error.code ?? 'unknown'}`);
    }
    if ([insights.reach, insights.views, insights.saved, insights.shares].some(Number.isFinite)) measured++;
    upsertMetric({
      sns_post_id: '',
      platform: 'instagram',
      domain: 'ranking',
      content_key: m.id, // media_id をプロキシとして使用
      fetched_at: fetchedAt,
      impressions: '',
      reach: insights.reach ?? '',
      views: insights.views ?? '',
      likes: m.like_count ?? '',
      comments: m.comments_count ?? '',
      shares: insights.shares ?? '',
      saves: insights.saved ?? '',
      quotes: '',
      avg_watch_ms: insights.ig_reels_avg_watch_time ?? '',
      skip_rate: insights.reels_skip_rate ?? '',
    });
    saved++;
    if (saved % 10 === 0) log(`  ${saved}/${media.length} 件処理済み`);
    await wait(200);
  }
  if (media.length && !measured) throw new Error('Instagram insights 全件欠測。権限と取得項目を確認してください');
  if (measured < saved) warn(`::warning::Instagram insights 欠測 ${saved - measured}/${saved} 件`);
  return { account, media, saved, measured };
}

module.exports = { collectInstagram, MEDIA_METRICS, REEL_METRICS };
