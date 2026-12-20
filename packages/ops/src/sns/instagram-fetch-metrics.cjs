#!/usr/bin/env node
/**
 * Instagram メトリクス取得（CI 用）
 *
 * GitHub Actions から実行する。INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ACCOUNT_ID
 * を env から読み込み、全投稿のメトリクスを取得して SNS metrics CSV に記録する。
 * D1 DB への書き込みは行わない（sns_post_id = "" でも CSV に記録可能）。
 * 投稿が 0 件でも、アカウントの記録 (account.json: フォロワー数・投稿数・投稿と計測の権限) は残す。
 *
 * 使い方:
 *   INSTAGRAM_ACCESS_TOKEN=xxx INSTAGRAM_BUSINESS_ACCOUNT_ID=yyy node fetch-metrics-ci.cjs [--media-out <file>]
 *
 * --media-out: media 一覧 ({id, permalink, caption, timestamp}) を書き出す。台帳との結び付け
 *   (external_id・指標行の sns_post_id) は develop へ切り替えたあとに link-ig-media.cjs が行う。
 */

const fs = require("fs");
const path = require("node:path");
const store = require("./sns-metrics-store.cjs");
const { collectInstagram } = require("./lib/instagram-metrics-core.cjs");

const TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const IG_USER_ID = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;

if (!TOKEN || !IG_USER_ID) {
  console.error("Error: INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ACCOUNT_ID が未設定");
  process.exit(1);
}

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

async function main() {
  console.log("Instagram メトリクス取得開始...");
  const now = new Date();
  const { account, media, saved } = await collectInstagram({
    userId: IG_USER_ID,
    token: TOKEN,
    fetchJson,
    now,
    upsertMetric: store.upsertMetric,
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    log: console.log,
    warn: console.warn,
  });
  const accountFile = path.join(store.BASE_DIR, now.toISOString().slice(0, 10), "account.json");
  fs.mkdirSync(path.dirname(accountFile), { recursive: true });
  fs.writeFileSync(accountFile, JSON.stringify(account, null, 2) + "\n");
  console.log(`アカウント: フォロワー ${account.followers_count ?? "不明"} / 投稿 ${account.media_count ?? "不明"} / 投稿の権限 ${account.permissions.publish} / 計測の権限 ${account.permissions.insights}`);
  const mediaOutIdx = process.argv.indexOf("--media-out");
  if (mediaOutIdx >= 0) {
    const out = process.argv[mediaOutIdx + 1];
    const list = media.map(({ id, permalink, caption, timestamp, media_product_type }) => ({ id, permalink, caption, timestamp, media_product_type }));
    fs.writeFileSync(out, JSON.stringify(list));
    console.log(`media 一覧を書き出し: ${out}`);
  }
  console.log(saved ? `✅ Instagram メトリクス記録完了: ${saved} 件` : "✅ 認証と権限を確認した。投稿が 0 件なので投稿ごとの数字は無い");
}

main().catch((e) => {
  console.error("❌ Error:", e.message);
  process.exit(1);
});
