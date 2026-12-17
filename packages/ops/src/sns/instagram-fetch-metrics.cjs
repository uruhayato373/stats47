#!/usr/bin/env node
/**
 * Instagram メトリクス取得（CI 用）
 *
 * GitHub Actions から実行する。INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ACCOUNT_ID
 * を env から読み込み、全投稿のメトリクスを取得して SNS metrics CSV に記録する。
 * D1 DB への書き込みは行わない（sns_post_id = "" でも CSV に記録可能）。
 *
 * 使い方:
 *   INSTAGRAM_ACCESS_TOKEN=xxx INSTAGRAM_BUSINESS_ACCOUNT_ID=yyy node fetch-metrics-ci.cjs [--media-out <file>]
 *
 * --media-out: media 一覧 ({id, permalink, caption, timestamp}) を書き出す。台帳との結び付け
 *   (external_id・指標行の sns_post_id) は develop へ切り替えたあとに link-ig-media.cjs が行う。
 */

const fs = require("fs");
const store = require("./sns-metrics-store.cjs");

const TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const IG_USER_ID = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;

if (!TOKEN || !IG_USER_ID) {
  console.error("Error: INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ACCOUNT_ID が未設定");
  process.exit(1);
}

const BASE_URL = "https://graph.instagram.com/v21.0";
const FETCHED_AT = new Date().toISOString();

async function fetchJson(url) {
  const res = await fetch(url);
  const data = await res.json();
  if (data.error || res.ok === false) {
    const code = data.error?.code ?? res.status;
    const reason = code === 190 ? "Instagram の再認証が必要です" : "Instagram API 取得失敗";
    throw Object.assign(new Error(`${reason} (code=${code})`), { code });
  }
  return data;
}

async function fetchAllMedia() {
  const all = [];
  let url = `${BASE_URL}/${IG_USER_ID}/media?fields=id,caption,permalink,timestamp,like_count,comments_count&limit=100&access_token=${TOKEN}`;
  while (url) {
    const data = await fetchJson(url);
    all.push(...(data.data || []));
    url = data.paging?.next || null;
    if (url) await new Promise((r) => setTimeout(r, 500));
  }
  return all;
}

async function fetchInsights(mediaId) {
  try {
    const data = await fetchJson(
      `${BASE_URL}/${mediaId}/insights?metric=reach,saved,shares,views&access_token=${TOKEN}`,
    );
    const result = {};
    for (const item of data.data || []) {
      result[item.name] = item.values?.[0]?.value ?? item.value ?? "";
    }
    return result;
  } catch (error) {
    if (error.code === 190) throw error;
    console.warn(`::warning::Instagram insights 欠測 media=${mediaId} code=${error.code ?? "unknown"}`);
    return {};
  }
}

async function main() {
  console.log("Instagram メトリクス取得開始...");
  const account = await fetchJson(`${BASE_URL}/${IG_USER_ID}?fields=username&access_token=${TOKEN}`);
  if (account.username !== "stats47jp") throw new Error("Instagram対象アカウントの照合に失敗しました");
  const media = await fetchAllMedia();
  console.log(`取得: ${media.length} 件`);
  if (!media.length) throw new Error("メディア0件で計測不能。対象アカウント、公開投稿の有無と権限を確認してください");
  const mediaOutIdx = process.argv.indexOf("--media-out");
  if (mediaOutIdx >= 0) {
    const out = process.argv[mediaOutIdx + 1];
    const list = media.map(({ id, permalink, caption, timestamp }) => ({ id, permalink, caption, timestamp }));
    fs.writeFileSync(out, JSON.stringify(list));
    console.log(`media 一覧を書き出し: ${out}`);
  }

  let saved = 0;
  let measured = 0;
  for (const m of media) {
    const insights = await fetchInsights(m.id);
    if ([insights.reach, insights.views, insights.saved, insights.shares].some(Number.isFinite)) measured++;
    store.upsertMetric({
      sns_post_id: "",
      platform: "instagram",
      domain: "ranking",
      content_key: m.id, // media_id をプロキシとして使用
      fetched_at: FETCHED_AT,
      impressions: "",
      reach: insights.reach ?? "",
      views: insights.views ?? "",
      likes: m.like_count ?? "",
      comments: m.comments_count ?? "",
      shares: insights.shares ?? "",
      saves: insights.saved ?? "",
      quotes: "",
    });
    saved++;
    if (saved % 10 === 0) console.log(`  ${saved}/${media.length} 件処理済み`);
    await new Promise((r) => setTimeout(r, 200));
  }

  if (!measured) throw new Error("Instagram insights 全件欠測。権限と取得項目を確認してください");
  if (measured < saved) console.warn(`::warning::Instagram insights 欠測 ${saved - measured}/${saved} 件`);
  console.log(`✅ Instagram メトリクス記録完了: ${saved} 件`);
}

main().catch((e) => {
  console.error("❌ Error:", e.message);
  process.exit(1);
});
