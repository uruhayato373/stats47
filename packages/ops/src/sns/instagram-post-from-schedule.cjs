#!/usr/bin/env node
/**
 * GitHub Actions 用 IG 予約投稿スクリプト
 *
 * `data/sns/instagram-w*-schedule.json` を読み、今日 (JST) の未投稿
 * エントリを検索する。2026-12-20 の限定配信中、実投稿は当日予約済みの対象リールのみ。
 *
 * 設計:
 * - 限定リールは台帳の本文とSHA-256で照合したR2の動画を使用
 * - D1 への書き込みなし (CI に D1 環境なし)
 * - 投稿成功 / 該当なし は exit 0、API エラーのみ exit 1
 *
 * 環境変数:
 *   INSTAGRAM_ACCESS_TOKEN
 *   INSTAGRAM_BUSINESS_ACCOUNT_ID
 *   IG_PUBLIC_R2_BASE (default: https://storage.stats47.jp)
 *   IG_SCHEDULE_FILE (明示指定。未指定なら data/sns/instagram-w*-schedule.json から
 *                     当日エントリを含む週ファイルを自動選択 — 週替わりの手編集忘れ防止)
 *   IG_FORCE_DATE (test 用: JST 日付を強制指定 YYYY-MM-DD)
 *   IG_FORCE_TIME (test 用: JST 時刻を強制指定 HH:MM)
 *   IG_DRY_RUN   (test 用: entry 解決 + caption/media 到達確認まで行い実投稿しない)
 *
 * 1 日複数本 (2026-07-11〜): エントリに time ("HH:MM" JST) を持たせ、cron を
 * 1 日複数回発火させる。各実行は「time <= 現在時刻 かつ ig-posted-log に無い」
 * 最早の 1 件だけを投稿する (二重投稿は posted-log で防止)。
 * 前日の未投稿も拾う (2026-09-24〜。cron が日付をまたいで遅れた夜枠を落とさないため)。
 *
 * type: "image" (既定) | "reels" | "carousel" (2026-09-23〜)。carousel は
 * slides (instagram/stills/ 直下のファイル名、表示順) を必須とする。R2 は公開 URL で
 * 一覧できないため、枚数と順序はエントリが明示する。
 *
 * 承認 (2026-10-09 オーナー決定: 新規投稿は承認必須): エントリの post_id (register-ig-schedule.cjs が
 * 台帳へ登録して書き戻す) が承認済みのものだけを投稿する。投稿すべき時刻のエントリが承認待ち・未登録なら
 * 投稿せず exit 3 で止める (Actions の失敗通知で気づけるように。黙って空振りさせない)。
 * 投稿後は台帳の post_id 行へ media_id (external_id)・permalink・posted_at を書く。台帳の書き込みに
 * 失敗しても投稿は取り消せないので警告に留め、record-posted.cjs と翌朝の link-ig-media.cjs が補う。
 */

const fs = require("node:fs");
const path = require("node:path");
const { R2_PUBLIC_BASE_URL } = require("../../../types/mirror/site-config.cjs");
const { datasetDir, datasetPath } = require("../../../../config/datasets.mjs");
const store = require("./sns-posts-store.cjs");
const { reelSlots } = require("./lib/shopping-reels.cjs");
const { matchReel, scheduledReel, verifyBytes } = require("./lib/pilot.cjs");
const { isMotion, motionSlot } = require("./lib/motion-trial.cjs");
const { confirmReel, caption: normalizedCaption } = require("./lib/ig-pilot.cjs");
const { IG_GRAPH, IG_USERNAME } = require("./lib/instagram-api.cjs");

const TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const IG_USER_ID = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
const PUBLIC_R2_BASE = process.env.IG_PUBLIC_R2_BASE || R2_PUBLIC_BASE_URL;
// 予約表 (instagram-wNN-schedule.json) と投稿済みログ (二重投稿の防止) は data/sns/
const ROOT = path.resolve(__dirname, "../../../..");
const STATE_DIR = path.join(ROOT, datasetDir("sns.instagram-schedules"));
const FORCE_DATE = process.env.IG_FORCE_DATE; // YYYY-MM-DD

// トークン検証は「当日エントリあり」確定後 (main 内) に行う。
// エントリ無し日や IG_FORCE_DATE でのファイル解決テストはトークン不要で exit 0 できる。
function assertToken() {
  if (!TOKEN || !IG_USER_ID) {
    console.error("❌ INSTAGRAM_ACCESS_TOKEN または INSTAGRAM_BUSINESS_ACCOUNT_ID が未設定");
    process.exit(1);
  }
}

function getJstDate() {
  if (FORCE_DATE) return FORCE_DATE;
  const now = new Date();
  // UTC + 9 hours = JST
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

/** JST の日付文字列 (YYYY-MM-DD) を days 日ずらす */
function shiftDate(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * 指定日のエントリを予約ファイルから集める。
 * - IG_SCHEDULE_FILE があればそれだけを読む (後方互換・テスト用)
 * - 無ければ instagram-w*-schedule.json を全走査する。旧実装は特定週のファイルに固定され、
 *   週が替わるたびに手編集が必要 = 更新忘れで cron が空振りする事故源だった
 *   (実害: w20 期間中も w19 を読み続け 2026-06-08 以降の自動投稿が発火せず)。
 *   前日と当日が別の週ファイルにまたがっても拾えるよう、1 ファイルに絞らず集める。
 */
function loadScheduleEntries(dates) {
  const wanted = new Set(dates);
  let files;
  if (process.env.IG_SCHEDULE_FILE) {
    const f = path.resolve(process.env.IG_SCHEDULE_FILE);
    console.log(`[post-from-schedule] schedule file (env 指定): ${f}`);
    files = fs.existsSync(f) ? [f] : [];
  } else {
    files = fs
      .readdirSync(STATE_DIR)
      .filter((f) => /^instagram-w\d+-schedule\.json$/.test(f))
      .sort()
      .map((f) => path.join(STATE_DIR, f));
  }
  const entries = [];
  for (const f of files) {
    try {
      const raw = JSON.parse(fs.readFileSync(f, "utf-8"));
      const hits = (Array.isArray(raw) ? raw : []).filter((e) => wanted.has(e.date));
      if (hits.length) console.log(`[post-from-schedule] schedule file: ${path.basename(f)} (${hits.length} 件)`);
      entries.push(...hits);
    } catch {
      console.log(`[post-from-schedule] parse 失敗 skip: ${path.basename(f)}`);
    }
  }
  if (!entries.length) {
    console.log(`[post-from-schedule] ${dates.join(" / ")} を含む schedule エントリなし (走査 ${files.length} ファイル)`);
  }
  return entries;
}

/**
 * 次に投稿する 1 件を選ぶ (純粋関数)。
 * - 前日の未投稿は時刻を問わず対象。GitHub Actions の cron は数時間遅れて発火し、夜枠 (19:03) の実行が
 *   日付をまたぐと当日分だけを見る実装では前日の 19:00 枠が投稿されずに消えていた
 *   (2026-09 に 3 週で 3 回、00:44〜01:24 JST に発火)。拾うのは前日まで (それより古いものは出さない)
 * - 当日は time (既定 "08:00") が現在時刻以前のものだけ
 * - 未投稿 = posted に `date|content_key` が無い。古い日付・早い時刻を先に出す
 * - isApproved(entry) が false のものは投稿せず blocked に分ける (承認待ち・台帳未登録)
 */
function selectDueEntry(entries, { today, yesterday, nowTime, posted, isApproved = () => true }) {
  const normalized = entries
    .map((e) => ({ ...e, time: e.time || "08:00" })) // time 無しの旧形式は朝枠 (08:03 cron) で配信
    .filter((e) => !posted.has(`${e.date}|${e.content_key}`));
  const dueAll = normalized
    .filter((e) => e.date === yesterday || (e.date === today && e.time <= nowTime))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const due = dueAll.filter((e) => isApproved(e));
  const blocked = dueAll.filter((e) => !isApproved(e));
  const upcoming = normalized
    .filter((e) => e.date === today && e.time > nowTime)
    .sort((a, b) => a.time.localeCompare(b.time));
  return { next: due[0] ?? null, upcoming, blocked };
}

/** エントリの post_id が台帳で承認済みか */
function isEntryApproved(entry) {
  if (!Number.isInteger(entry.post_id)) return false;
  return store.isApproved(store.getById(entry.post_id));
}

function getJstTime() {
  if (process.env.IG_FORCE_TIME) return process.env.IG_FORCE_TIME; // test 用 "HH:MM"
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(11, 16); // "HH:MM"
}

/** ig-posted-log.jsonl から投稿済み (date|content_key) セットを作る (同日多重投稿の防止)。 */
function loadPostedSet() {
  const logPath = path.join(ROOT, datasetPath("sns.ig-posted-log"));
  const set = new Set();
  if (!fs.existsSync(logPath)) return set;
  for (const line of fs.readFileSync(logPath, "utf-8").trim().split("\n")) {
    try {
      const j = JSON.parse(line);
      if (j.date && j.content_key) set.add(`${j.date}|${j.content_key}`);
    } catch {
      /* 壊れた行は無視 */
    }
  }
  return set;
}

/** 当日で time が現在時刻以前の未投稿から最早の 1 件を返す (選び方は selectDueEntry)。 */
async function findTodayEntry() {
  const today = getJstDate();
  const nowTime = getJstTime();
  console.log(`[post-from-schedule] today (JST): ${today} ${nowTime}`);
  // 限定配信の前日分は再送せず、当日分を塞がない。
  const entries = loadScheduleEntries([today]);
  if (!entries.length) return null;
  const { next, upcoming, blocked } = selectDueEntry(entries, {
    today,
    nowTime,
    posted: loadPostedSet(),
    isApproved: isEntryApproved,
  });
  for (const e of blocked) {
    const why = Number.isInteger(e.post_id) ? `承認待ち (post_id=${e.post_id})` : "台帳に未登録 (post_id なし)";
    console.error(`⏸  [post-from-schedule] ${e.date} ${e.time} ${e.domain}/${e.content_key} は${why}のため投稿しません`);
  }
  if (!next && blocked.length) {
    console.error(
      "承認: node .claude/scripts/instagram/register-ig-schedule.cjs --all && node .claude/scripts/sns/approve-posts.cjs --ids " +
        blocked.map((e) => e.post_id ?? "?").join(","),
    );
    process.exit(3);
  }
  if (!next && upcoming.length) {
    console.log(
      `[post-from-schedule] 未投稿 ${upcoming.length} 件はすべて time > ${nowTime} (次: ${upcoming[0].time})、skip`,
    );
  }
  return next;
}

async function fetchCaption(domain, contentKey) {
  const url = `${PUBLIC_R2_BASE}/sns/${domain}/${contentKey}/instagram/caption.txt`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`caption fetch failed (${res.status}): ${url}`);
  return (await res.text()).trim();
}

/** Graph API のカルーセル子要素数 (既存 post-instagram.ts の上限 10 と同じ) */
const CAROUSEL_MIN_SLIDES = 2;
const CAROUSEL_MAX_SLIDES = 10;
/** stills/ 直下のファイル名だけを許す (パス区切り・相対参照で別 prefix を指させない) */
const SLIDE_FILE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(png|jpe?g)$/;

/**
 * carousel エントリの子画像 URL を表示順で返す。slides が不正なら throw し、
 * コンテナを 1 つも作らないうちに止める (途中まで作った子コンテナを残さない)。
 */
function carouselUrlsFor(entry) {
  const slides = entry.slides;
  if (
    !Array.isArray(slides) ||
    slides.length < CAROUSEL_MIN_SLIDES ||
    slides.length > CAROUSEL_MAX_SLIDES
  ) {
    throw new Error(
      `carousel の slides は ${CAROUSEL_MIN_SLIDES}〜${CAROUSEL_MAX_SLIDES} 件必要: ${entry.content_key}`,
    );
  }
  if (new Set(slides).size !== slides.length) {
    throw new Error(`carousel の slides に重複があります: ${entry.content_key}`);
  }
  for (const file of slides) {
    if (typeof file !== "string" || !SLIDE_FILE_PATTERN.test(file)) {
      throw new Error(`carousel の slides は stills/ 直下の画像ファイル名のみ: ${file}`);
    }
  }
  return slides.map(
    (file) => `${PUBLIC_R2_BASE}/sns/${entry.domain}/${entry.content_key}/instagram/stills/${file}`,
  );
}

/** 投稿台帳 (posts.json) の post_type。カルーセルと単枚画像の成績を分けて測るために区別する */
function ledgerPostTypeFor(entry) {
  return entry.type === "carousel" ? "carousel" : entry.type === "reels" ? "reel" : "original";
}

function mediaUrlFor(type, domain, contentKey) {
  if (type === "reels") {
    return `${PUBLIC_R2_BASE}/sns/${domain}/${contentKey}/instagram/reel.mp4`;
  }
  // image: 1 枚目の slide を採用
  return `${PUBLIC_R2_BASE}/sns/${domain}/${contentKey}/instagram/stills/slide-1-cover-1080x1350.png`;
}

async function postReels({ contentKey, caption, videoUrl, domain, useFirstFrame = false, pilot }) {
  // カバー画像が R2 に存在するか確認（存在すれば cover_url で指定）
  const coverUrl = `${PUBLIC_R2_BASE}/sns/${domain}/${contentKey}/instagram/stills/cover.png`;
  let useCoverUrl = false;
  if (!useFirstFrame) {
    try {
      const headRes = await fetch(coverUrl, { method: "HEAD" });
      useCoverUrl = headRes.ok;
    } catch {
      // cover なしで続行
    }
  }

  console.log(`📦 reels container 作成...`);
  const containerParams = {
    media_type: "REELS",
    video_url: videoUrl,
    caption,
    access_token: TOKEN,
    ...(useCoverUrl && { cover_url: coverUrl }),
  };
  const containerRes = await fetch(
    `${IG_GRAPH}/${IG_USER_ID}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(containerParams),
    },
  );
  const containerJson = await containerRes.json();
  if (!containerJson.id) {
    throw new Error(`container 作成失敗: ${JSON.stringify(containerJson)}`);
  }
  const containerId = containerJson.id;
  console.log(`  container id: ${containerId}`);

  console.log(`⏳ 動画処理 polling...`);
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const statusRes = await fetch(
      `${IG_GRAPH}/${containerId}?fields=status_code&access_token=${TOKEN}`,
    );
    const statusJson = await statusRes.json();
    console.log(`  status (${i + 1}/60): ${statusJson.status_code}`);
    if (statusJson.status_code === "FINISHED") break;
    if (statusJson.status_code === "ERROR") {
      throw new Error(`container 処理失敗: ${JSON.stringify(statusJson)}`);
    }
    if (i === 59) throw new Error(`動画処理 timeout (5 分)`);
  }

  console.log(`🚀 publish...`);
  const publishRes = await fetch(
    `${IG_GRAPH}/${IG_USER_ID}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        creation_id: containerId,
        access_token: TOKEN,
      }),
    },
  );
  const publishJson = await publishRes.json();
  if (!publishJson.id) {
    throw new Error(`publish 失敗: ${JSON.stringify(publishJson)}`);
  }

  // 送信は一度だけ。公開詳細の反映が遅くてもIDを失わず、翌朝の本人メディア一覧で再照合する。
  let verified = null;
  if (pilot) {
    try {
      const res = await fetch(`${IG_GRAPH}/${publishJson.id}?fields=id,caption,permalink,timestamp,media_product_type&access_token=${TOKEN}`, {signal:AbortSignal.timeout(15000)});
      if (res.ok) verified = confirmReel({...pilot,post:{...pilot.post,external_id:publishJson.id}}, [await res.json()], store.loadAll(), Date.now());
    } catch { /* 書き込みの再試行は禁止 */ }
    if (!verified) console.warn("::warning::Instagram 受付済み。公開の実時刻とURLは翌朝に確認");
  }
  const permalink = pilot ? verified?.post_url || "" : await fetchPermalink(publishJson.id);
  console.log(`✅ 投稿完了 media id: ${publishJson.id}`);
  console.log(`PERMALINK=${permalink}`);
  return { mediaId: publishJson.id, permalink, postedAt: verified?.posted_at };
}

async function fetchPermalink(mediaId) {
  try {
    const res = await fetch(
      `${IG_GRAPH}/${mediaId}?fields=permalink&access_token=${TOKEN}`,
    );
    const json = await res.json();
    return json.permalink || "";
  } catch {
    return "";
  }
}

async function postImage({ contentKey, caption, imageUrl }) {
  console.log(`📦 image container 作成...`);
  const containerRes = await fetch(
    `${IG_GRAPH}/${IG_USER_ID}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        image_url: imageUrl,
        caption,
        access_token: TOKEN,
      }),
    },
  );
  const containerJson = await containerRes.json();
  if (!containerJson.id) {
    throw new Error(`container 作成失敗: ${JSON.stringify(containerJson)}`);
  }
  const containerId = containerJson.id;

  // 画像でも container が FINISHED になるまで待つ (reels より短い間隔で最大 30 回)
  console.log(`⏳ image 処理 polling...`);
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const statusRes = await fetch(
      `${IG_GRAPH}/${containerId}?fields=status_code&access_token=${TOKEN}`,
    );
    const statusJson = await statusRes.json();
    console.log(`  status (${i + 1}/30): ${statusJson.status_code}`);
    if (statusJson.status_code === "FINISHED") break;
    if (statusJson.status_code === "ERROR") {
      throw new Error(`container 処理失敗: ${JSON.stringify(statusJson)}`);
    }
    if (i === 29) throw new Error(`image 処理 timeout (90 秒)`);
  }

  console.log(`🚀 publish...`);
  const publishRes = await fetch(
    `${IG_GRAPH}/${IG_USER_ID}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        creation_id: containerId,
        access_token: TOKEN,
      }),
    },
  );
  const publishJson = await publishRes.json();
  if (!publishJson.id) throw new Error(`publish 失敗: ${JSON.stringify(publishJson)}`);

  const permalink = await fetchPermalink(publishJson.id);
  console.log(`✅ 投稿完了 media id: ${publishJson.id}`);
  console.log(`PERMALINK=${permalink}`);
  return { mediaId: publishJson.id, permalink };
}

/** 子コンテナ → カルーセルコンテナ → FINISHED 待ち → publish (post-instagram.ts と同じ手順) */
async function postCarousel({ caption, imageUrls }) {
  const childIds = [];
  for (const [i, imageUrl] of imageUrls.entries()) {
    const res = await fetch(`${IG_GRAPH}/${IG_USER_ID}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        image_url: imageUrl,
        is_carousel_item: "true",
        access_token: TOKEN,
      }),
    });
    const json = await res.json();
    if (!json.id) throw new Error(`子コンテナ作成失敗 (${i + 1}/${imageUrls.length}): ${JSON.stringify(json)}`);
    childIds.push(json.id);
    console.log(`  📸 child ${i + 1}/${imageUrls.length}: ${json.id}`);
  }

  console.log(`📦 carousel container 作成...`);
  const containerRes = await fetch(`${IG_GRAPH}/${IG_USER_ID}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      media_type: "CAROUSEL",
      children: childIds.join(","),
      caption,
      access_token: TOKEN,
    }),
  });
  const containerJson = await containerRes.json();
  if (!containerJson.id) {
    throw new Error(`carousel container 作成失敗: ${JSON.stringify(containerJson)}`);
  }
  const containerId = containerJson.id;

  console.log(`⏳ carousel 処理 polling...`);
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const statusRes = await fetch(
      `${IG_GRAPH}/${containerId}?fields=status_code&access_token=${TOKEN}`,
    );
    const statusJson = await statusRes.json();
    console.log(`  status (${i + 1}/30): ${statusJson.status_code}`);
    if (statusJson.status_code === "FINISHED") break;
    if (statusJson.status_code === "ERROR" || statusJson.status_code === "EXPIRED") {
      throw new Error(`carousel 処理失敗: ${JSON.stringify(statusJson)}`);
    }
    if (i === 29) throw new Error(`carousel 処理 timeout (150 秒)`);
  }

  console.log(`🚀 publish...`);
  const publishRes = await fetch(`${IG_GRAPH}/${IG_USER_ID}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ creation_id: containerId, access_token: TOKEN }),
  });
  const publishJson = await publishRes.json();
  if (!publishJson.id) throw new Error(`publish 失敗: ${JSON.stringify(publishJson)}`);

  const permalink = await fetchPermalink(publishJson.id);
  console.log(`✅ 投稿完了 media id: ${publishJson.id}`);
  console.log(`PERMALINK=${permalink}`);
  return { mediaId: publishJson.id, permalink };
}

// 限定配信中。旧素材と同じ指標でも本文は投稿台帳、動画は公開版のハッシュで固定する。
async function checkPilotVideo(slot, url) {
  const res = await fetch(url, {redirect:"error"});
  if (!res.ok || res.headers.get("content-type")?.split(";")[0] !== (slot.asset.mime ?? "video/mp4"))
    throw Error("公開用素材を取得できません #" + slot.post.id);
  verifyBytes(slot.asset, Buffer.from(await res.arrayBuffer()));
}

/**
 * 同じ本文の投稿がアカウントに既にあれば止める。公開は通ったのに応答だけ失われた回 (台帳は未記録のまま) の
 * やり直しで、同じリールを二重に出さないため。一覧を読めないときも出さない。
 */
async function assertNotPublished(post, fetcher) {
  const res = await fetcher(`${IG_GRAPH}/${IG_USER_ID}/media?fields=id,caption&limit=50&access_token=${TOKEN}`);
  const json = await res.json();
  if (!res.ok || !Array.isArray(json.data)) throw Error("公開済みの投稿の一覧を読めません。二重投稿を避けるため止めます #" + post.id);
  const same = json.data.find((m) => normalizedCaption(m.caption) === normalizedCaption(post.caption));
  if (same) throw Error(`同じ本文の投稿が既にあります (media ${same.id})。再投稿せず link-ig-media.cjs で台帳に結び付けてください #${post.id}`);
}

async function main() {
  const entry = await findTodayEntry();
  if (!entry) {
    console.log(`[post-from-schedule] 今日の予定なし、skip`);
    process.exit(0);
  }

  console.log(`[post-from-schedule] 投稿対象: ${JSON.stringify(entry)}`);
  const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath("sns.experiments"))));
  const slots = reelSlots(ledger, store.loadAll());
  // 12月の照合と混ぜず、当該予約だけを同じ送信前検査に追加する。
  const next=store.getById(entry.post_id);
  if (next?.next_week) slots.push(require('./lib/next-week.cjs').reelSlot(next,ledger.shopping?.profileCheckedAt));
  if (isMotion(next)) slots.push(motionSlot(next, ledger.shopping?.profileCheckedAt));
  const pilot = slots.some(s => s.entry && s.post.id === entry.post_id) ? matchReel(slots,entry) : null;
  if (!process.env.IG_DRY_RUN) {
    scheduledReel(slots, entry, Date.now());
    if (FORCE_DATE || process.env.IG_FORCE_TIME || process.env.IG_SCHEDULE_FILE)
      throw Error("限定配信の日時・予約表の強制指定はできません");
    assertToken();
    const account = await fetch(`${IG_GRAPH}/${IG_USER_ID}?fields=username&access_token=${TOKEN}`);
    if (!account.ok || (await account.json()).username !== IG_USERNAME)
      throw Error("Instagram対象アカウントの照合に失敗しました");
    if (pilot) {
      if (!(Date.parse(pilot.profileCheckedAt)<Date.parse(pilot.proposedAt)) || Date.parse(pilot.profileCheckedAt)>Date.now())
        throw Error("プロフィールのリンクの確認記録が不足しています");
      for (const endpoint of ["content_publishing_limit?fields=quota_usage", "insights?metric=reach&period=day&metric_type=total_value"]) {
        const check = await fetch(`${IG_GRAPH}/${IG_USER_ID}/${endpoint}&access_token=${TOKEN}`);
        if (!check.ok || !Array.isArray((await check.json()).data)) throw Error("Instagram 投稿・計測権限の照合に失敗しました");
      }
      await assertNotPublished(pilot.post, fetch);
    }
  }
  // GHA が grep で取得できるよう構造化ログを出力
  // POST_DATE はエントリの予約日。前日分を繰り越したとき実行日で記録すると、次の実行が
  // 同じエントリを未投稿と判定して二重投稿するため、posted-log にはこの値を書く
  console.log(`POST_DATE=${entry.date}`);
  console.log(`DOMAIN=${entry.domain}`);
  console.log(`POST_TYPE=${ledgerPostTypeFor(entry)}`);

  const caption = pilot ? pilot.post.caption : await fetchCaption(entry.domain, entry.content_key);
  console.log(`📝 caption (先頭 80): ${caption.slice(0, 80)}...`);

  const mediaUrls = pilot
    ? [PUBLIC_R2_BASE + "/" + pilot.videoPath]
    : entry.type === "carousel"
      ? carouselUrlsFor(entry)
      : [mediaUrlFor(entry.type, entry.domain, entry.content_key)];
  // 公開 URL の到達確認 (カルーセルは全枚。1 枚でも欠けたらコンテナを作る前に止める)
  for (const url of mediaUrls) {
    if (pilot) {
      await checkPilotVideo(pilot, url);
      continue;
    }
    const headRes = await fetch(url, { method: "HEAD" });
    if (!headRes.ok) {
      throw new Error(`media URL 到達不能 (${headRes.status}): ${url}`);
    }
    console.log(`✅ media URL OK: ${url}`);
  }
  const [mediaUrl] = mediaUrls;

  if (process.env.IG_DRY_RUN) {
    console.log(
      `🧪 IG_DRY_RUN=1: caption/media 検証まで実施、実投稿せず終了 (${entry.content_key} time=${entry.time})`,
    );
    return;
  }

  let result;
  if (entry.type === "reels") {
    result = await postReels({ contentKey: entry.content_key, caption, videoUrl: mediaUrl, domain: entry.domain, useFirstFrame: Boolean(pilot), pilot });
  } else if (entry.type === "carousel") {
    result = await postCarousel({ caption, imageUrls: mediaUrls });
  } else {
    result = await postImage({ contentKey: entry.content_key, caption, imageUrl: mediaUrl });
  }
  console.log(`POST_ID=${entry.post_id}`);
  console.log(`MEDIA_ID=${result.mediaId}`);
  recordToLedger(entry, result, caption);
}

/** 投稿した post_id 行へ外部 ID・URL・本文を書く。投稿は取り消せないので失敗しても止めない */
function recordToLedger(entry, { mediaId, permalink, postedAt }, caption) {
  try {
    if (entry.type === "reels" && (!postedAt || !permalink)) {
      store.updateById(entry.post_id, { external_id: mediaId });
      console.warn("公開未確認。受付IDのみ記録し再送を停止 #" + entry.post_id);
      return;
    }
    store.updateById(entry.post_id, {
      status: "posted",
      posted_at: postedAt || new Date().toISOString(),
      post_url: permalink || null,
      external_id: mediaId,
      post_type: ledgerPostTypeFor(entry),
      caption,
    });
    console.log(`📝 台帳 id=${entry.post_id} を posted に更新 (media_id=${mediaId})`);
  } catch (e) {
    console.error(`⚠ 台帳の更新に失敗 (id=${entry.post_id})。record-posted.cjs と翌朝の link-ig-media.cjs が補う: ${e.message || e}`);
  }
}

module.exports = { main, assertNotPublished, checkPilotVideo, carouselUrlsFor, ledgerPostTypeFor, selectDueEntry, shiftDate, isEntryApproved };

if (require.main === module) {
  main().catch((err) => {
    console.error(`❌ ${err.message || err}`);
    process.exit(1);
  });
}
