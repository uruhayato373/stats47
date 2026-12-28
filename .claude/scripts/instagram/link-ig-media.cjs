#!/usr/bin/env node
"use strict";

/**
 * Graph API の media 一覧 (fetch-metrics-ci.cjs --media-out が出す JSON) を投稿台帳と結び付ける。
 *   - 台帳の Instagram 行に external_id (media_id)、post_url の無い行には permalink を入れる
 *   - 指標の時系列 (metric-snapshots) で sns_post_id が空の Instagram 行を、media_id から台帳 id へ結び付ける
 * 判定は packages/ops/src/sns/ig-ledger-core.cjs の matchIgMediaToLedger (テスト付き)。
 *
 * sns-metrics-weekly.yml が main で media 一覧を取得したあと、develop へ切り替えてから develop の台帳に対して
 * 実行する (main の古い台帳を書き換えて develop へ持ち込むと台帳を巻き戻すため)。
 *
 * usage: node .claude/scripts/instagram/link-ig-media.cjs --media /tmp/ig-media.json [--dry-run]
 */

const fs = require("node:fs");
const path = require("node:path");
const store = require(path.join(__dirname, "../../../packages/ops/src/sns/sns-posts-store.cjs"));
const metricsStore = require(path.join(__dirname, "../../../packages/ops/src/sns/sns-metrics-store.cjs"));
const { matchIgMediaToLedger } = require(path.join(__dirname, "../../../packages/ops/src/sns/ig-ledger-core.cjs"));

const args = process.argv.slice(2);
const mediaFile = args[args.indexOf("--media") + 1];
const dryRun = args.includes("--dry-run");
if (!args.includes("--media") || !mediaFile) {
  console.error("usage: link-ig-media.cjs --media <media.json> [--dry-run]");
  process.exit(1);
}

const media = JSON.parse(fs.readFileSync(mediaFile, "utf8"));
const { datasetPath } = require("../../../config/datasets.mjs");
const { reelSlots } = require("../../../packages/ops/src/sns/lib/shopping-reels.cjs");
const { isMotion, motionSlot } = require("../../../packages/ops/src/sns/lib/motion-trial.cjs");
const { weeklyProof, pilotDay, confirmReel } = require("../../../packages/ops/src/sns/lib/ig-pilot.cjs");
const posts = store.loadAll();
// 投稿と計測は別の実行。CIは金曜JSTの朝（CSVのフォルダは前日UTC）。
const day = new Date().toISOString().slice(0,10);
const dir = path.join(metricsStore.BASE_DIR,day);
const accountFile = path.join(dir,"account.json");
const active = pilotDay(new Date(Date.now()+9*3600000).toISOString().slice(0,10));
const slots = active ? reelSlots(JSON.parse(fs.readFileSync(datasetPath("sns.experiments"),"utf8")),posts) : [];
const reserved = new Set(slots.map(s=>s.post.id));
for (const p of posts) if (p.platform==="instagram" && p.id>=1213 && p.id<=1217) reserved.add(p.id);
// 予約した動画は、既存のURLだけ・本文だけによる汎用の紐付けから外す。
const { patches, mediaToId, conflicts, unmatchedRows } = matchIgMediaToLedger(posts.filter(p=>!reserved.has(p.id)), media);
let proof;
if (active && fs.existsSync(accountFile)) {
  const account = JSON.parse(fs.readFileSync(accountFile,"utf8"));
  proof = weeklyProof(slots,posts,media,account,metricsStore.readByDate(day));
  for (const r of proof.proofs) {
    if (mediaToId.has(r.external_id)) throw Error("Instagram 公開IDが重複 #"+r.id);
    mediaToId.set(r.external_id,r.id);
  }
  patches.push(...proof.patches);
  for(const error of proof.errors) console.warn("::warning::"+error);
}

// 見せ方の実験のリールは、受付だけ記録された行を公開一覧の本文・時刻で確定する。
for (const p of posts.filter((q) => isMotion(q) && q.post_type === "reel" && q.status === "scheduled")) {
  const patch = confirmReel(motionSlot(p), media, posts, Date.now());
  if (!patch) continue;
  mediaToId.set(patch.external_id, p.id);
  patches.push({ id: p.id, patch });
}

console.log(`media ${media.length} 件 / 台帳と結び付いた media ${mediaToId.size} 件 / 台帳の更新 ${patches.length} 行`);
if (conflicts.length) console.log(`⚠ external_id が食い違う行 (上書きしない): ${conflicts.map((c) => c.id).join(", ")}`);
if (unmatchedRows.length) console.log(`⚠ URL も本文の一意一致も無く結び付けられない posted 行: ${unmatchedRows.length} 件`);
if (dryRun) process.exit(0);

// 投稿CIのコミットに含まれない派生のpost-log.mdも同期する。
if (patches.length || proof?.proofs.length) store.updateMany(patches);
if (proof) {
  const file = path.join(dir,"ig-reels.json");
  const earlier = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,"utf8")).proofs : [];
  const proofs = [...earlier.filter(r=>!proof.proofs.some(p=>r.id===p.id && r.checkedAt===p.checkedAt)),...proof.proofs];
  fs.writeFileSync(file, JSON.stringify({proofs,errors:proof.errors},null,2)+"\n");
}
const { relinked, skippedDuplicate } = metricsStore.relinkPostIds((row) =>
  row.platform === "instagram" && !row.sns_post_id ? mediaToId.get(row.content_key) ?? null : null,
);
console.log(`指標行の結び付け: ${relinked} 行 (重複のため見送り ${skippedDuplicate} 行)`);
