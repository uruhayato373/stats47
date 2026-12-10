#!/usr/bin/env node
/**
 * X のブックマークを集め、原本を private の Google Drive へ保全し、台帳 data/x-bookmarks/bookmarks.json に未判定の行を足す。
 * 判定 (要約・kind・採否・展開先) は週次レビューで .claude/skills/sns/x-bookmarks/SKILL.md の手順で書く。
 * 規約: .claude/rules/reference-source-standards.md「X ブックマーク」(リポジトリは公開なので、他人の本文・画像・記事は git に入れない)。
 *
 * 読み取り専用: ブックマークの解除・いいね・投稿はしない。ログイン済みの専用プロファイル (.local/playwright-x-profile) を使う。
 * 毎週土曜の週次収集 (scripts/scheduled/weekly-saturday.sh の x-bookmarks 段) が引数なしで回す。
 *
 * usage:
 *   node .claude/scripts/sns/collect-x-bookmarks.mjs            台帳にある ID に届くまで (新しい分だけ)
 *   node .claude/scripts/sns/collect-x-bookmarks.mjs --all      最後まで遡り、台帳に無い分を全部 (初回)
 *   node .claude/scripts/sns/collect-x-bookmarks.mjs --dry-run  集めて件数を出すだけ (保存しない)
 *   --limit N  取り込む件数の上限 (試走用)
 *
 * 終了コード: 0 = 成功 (新着 0 件を含む) / 1 = 未ログイン・取得失敗
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import {
  statusIdFromHref,
  takeUntilKnown,
  normalizeImageUrls,
  externalLinks,
  isoWeek,
  mergeCollected,
} from "../../../packages/ops/src/sns/x-bookmarks-core.mjs";
import { archiveToDrive } from "../lib/drive-archive.mjs";
import { datasetPath } from "../../../config/datasets.mjs";
import { resolveVaultRoot } from "../../../packages/ops/src/source-vault/source-vault.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const { chromium } = createRequire(path.join(PROJECT_ROOT, "package.json"))("playwright");
const PROFILE_DIR = path.join(PROJECT_ROOT, ".local/playwright-x-profile");
const ACCOUNT = "stats47jp373";
const LEDGER = path.join(PROJECT_ROOT, datasetPath("x.bookmarks"));
const DRIVE_BASE = "Xブックマーク";
const PAGE_TEXT_MAX = 30000;

const args = process.argv.slice(2);
const ALL = args.includes("--all");
const DRY = args.includes("--dry-run");
const LIMIT = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : Infinity;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function today() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
}

/** ブックマークのページを下へ送りながら、見えた投稿を上から順に集める */
async function scrapeBookmarks(page, known) {
  await page.goto("https://x.com/i/bookmarks", { waitUntil: "domcontentloaded" });
  await sleep(6000);
  const me = await page.locator('[data-testid="AppTabBar_Profile_Link"]').getAttribute("href").catch(() => null);
  if (!me || me.replace(/^\//, "").toLowerCase() !== ACCOUNT.toLowerCase()) {
    throw new Error(`@${ACCOUNT} でログインしていません (プロフィールリンク: ${me || "なし"})`);
  }
  const seen = new Map();
  let stale = 0;
  for (let i = 0; i < 400 && stale < 8; i++) {
    const batch = await page.evaluate(() =>
      [...document.querySelectorAll('article[data-testid="tweet"]')].map((art) => {
        const time = art.querySelector("time");
        const link = time ? time.closest('a[href*="/status/"]') : null;
        const text = art.querySelector('[data-testid="tweetText"]');
        const quote = [...art.querySelectorAll('div[role="link"]')].find((el) => el.querySelector('[data-testid="tweetText"], img[src*="pbs.twimg.com/media/"]'));
        return {
          href: link ? link.getAttribute("href") : null,
          postedAt: time ? time.getAttribute("datetime") : null,
          text: text ? text.innerText : "",
          linkHrefs: text ? [...text.querySelectorAll("a[href]")].map((a) => a.href) : [],
          cardHrefs: [...art.querySelectorAll('[data-testid="card.wrapper"] a[href]')].map((a) => a.href),
          images: [...art.querySelectorAll('img[src*="pbs.twimg.com/media/"]')].map((img) => img.src),
          hasQuote: Boolean(quote),
        };
      }),
    );
    const before = seen.size;
    for (const b of batch) {
      const sid = statusIdFromHref(b.href);
      if (sid && !seen.has(sid.id)) seen.set(sid.id, { ...b, ...sid });
    }
    stale = seen.size === before ? stale + 1 : 0;
    if (!ALL && [...seen.keys()].some((id) => known.has(id))) break;
    await page.evaluate(() => window.scrollBy(0, 1800));
    await sleep(2200);
  }
  return [...seen.values()];
}

/** 外部リンクを開き、最終 URL・題名・本文の文字・画面の撮影を取る */
async function captureLink(context, href, dir) {
  const page = await context.newPage();
  try {
    await page.goto(href, { waitUntil: "domcontentloaded", timeout: 30000 });
    await sleep(3000);
    const finalUrl = page.url();
    const title = await page.title().catch(() => "");
    const text = (await page.locator("body").innerText({ timeout: 5000 }).catch(() => "")).slice(0, PAGE_TEXT_MAX);
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: path.join(dir, "screen.png"), fullPage: false }).catch(() => {});
    fs.writeFileSync(path.join(dir, "page.json"), JSON.stringify({ href, finalUrl, title, capturedAt: new Date().toISOString(), text }, null, 1));
    return finalUrl;
  } catch (e) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "page.json"), JSON.stringify({ href, error: String(e.message || e).slice(0, 300) }, null, 1));
    return href;
  } finally {
    await page.close();
  }
}

/** 引用している先の投稿を開いて、URL・本文・外部リンクを取る (ブックマークの一覧では引用先の URL が出ないため) */
async function captureQuote(context, url) {
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await sleep(5000);
    const block = page.locator('article[data-testid="tweet"]').first().locator('div[role="link"]').filter({ has: page.locator('[data-testid="tweetText"], img[src*="pbs.twimg.com/media/"]') }).first();
    if ((await block.count()) === 0) return null;
    await block.click();
    await page.waitForURL(/\/status\/\d+/, { timeout: 15000 }).catch(() => {});
    await sleep(4000);
    const sid = statusIdFromHref(new URL(page.url()).pathname);
    if (!sid) return null;
    const art = page.locator('article[data-testid="tweet"]').first();
    const text = await art.locator('[data-testid="tweetText"]').first().innerText().catch(() => "");
    const hrefs = await art.locator('[data-testid="tweetText"] a[href], [data-testid="card.wrapper"] a[href]').evaluateAll((as) => as.map((a) => a.href));
    const images = await art.locator('img[src*="pbs.twimg.com/media/"]').evaluateAll((is) => is.map((i) => i.src));
    return { url: `https://x.com/${sid.author}/status/${sid.id}`, author: sid.author, text, hrefs, images };
  } catch {
    return null;
  } finally {
    await page.close();
  }
}

async function main() {
  const ledger = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
  const known = new Set(ledger.bookmarks.map((b) => b.id));
  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    viewport: { width: 1280, height: 900 },
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    args: ["--disable-blink-features=AutomationControlled"],
  });
  try {
    const page = context.pages()[0] || (await context.newPage());
    const seen = await scrapeBookmarks(page, known);
    const { fresh } = takeUntilKnown(seen, known, { all: ALL });
    const targets = fresh.slice(0, LIMIT);
    console.log(`[x-bookmarks] 画面で見えた ${seen.length} 件 / 台帳に無い ${fresh.length} 件 / 取り込む ${targets.length} 件`);
    if (DRY || targets.length === 0) return;

    const date = today();
    let driveRel = `${DRIVE_BASE}/${date}`;
    const driveRoot = resolveVaultRoot().root;
    for (let n = 2; fs.existsSync(path.join(driveRoot, driveRel)) || fs.existsSync(path.join(PROJECT_ROOT, ".local/x-bookmarks", path.basename(driveRel))); n++) driveRel = `${DRIVE_BASE}/${date}-${n}`;
    const localDir = path.join(PROJECT_ROOT, ".local/x-bookmarks", path.basename(driveRel));
    const collected = [];
    for (const b of targets) {
      const dir = path.join(localDir, b.id);
      fs.mkdirSync(path.join(dir, "images"), { recursive: true });
      const url = `https://x.com/${b.author}/status/${b.id}`;
      const quote = b.hasQuote ? await captureQuote(context, url) : null;
      const images = normalizeImageUrls([...b.images, ...(quote?.images ?? [])]);
      for (const [i, url] of images.entries()) {
        const res = await context.request.get(url).catch(() => null);
        if (res && res.ok()) fs.writeFileSync(path.join(dir, "images", `${i + 1}.jpg`), await res.body());
      }
      const links = externalLinks([...b.linkHrefs, ...b.cardHrefs, ...(quote?.hrefs ?? [])]);
      const linkedUrls = [];
      for (const [i, href] of links.entries()) {
        const finalUrl = await captureLink(context, href, path.join(dir, "links", String(i + 1)));
        linkedUrls.push(/^https?:\/\//.test(finalUrl ?? "") ? finalUrl : href); // 開けなかったページ (chrome-error:// など) は元の URL を残す
      }
      if (quote) linkedUrls.unshift(quote.url);
      fs.writeFileSync(
        path.join(dir, "post.json"),
        JSON.stringify({ id: b.id, url, author: b.author, postedAt: b.postedAt, text: b.text, quote: quote && { url: quote.url, author: quote.author, text: quote.text }, images, linkedUrls, collectedAt: new Date().toISOString() }, null, 1),
      );
      collected.push({ id: b.id, url, author: b.author, postedAt: b.postedAt, linkedUrls: [...new Set(linkedUrls)], driveFolder: `${driveRel}/${b.id}` });
      console.log(`[x-bookmarks] ${b.id} @${b.author} 画像 ${images.length} / リンク ${links.length}${quote ? " / 引用あり" : ""}`);
    }

    const archived = archiveToDrive(path.relative(PROJECT_ROOT, localDir), driveRel, { apply: true });
    console.log(`[x-bookmarks] Drive へ ${archived.files} ファイルを移した: ${driveRel}`);
    const next = mergeCollected(ledger, collected, isoWeek(new Date()));
    fs.writeFileSync(LEDGER, JSON.stringify(next, null, 2) + "\n");
    console.log(`[x-bookmarks] 台帳に未判定の行を ${collected.length} 件足した: ${path.relative(PROJECT_ROOT, LEDGER)}`);
  } finally {
    await context.close();
  }
}

main().catch((e) => {
  console.error(`[x-bookmarks] ${e.message || e}`);
  process.exit(1);
});
