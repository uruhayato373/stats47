#!/usr/bin/env node
/**
 * fix-broken-internal-links.mjs — 公開記事の壊れた内部リンクと、家計調査の対象の書き漏れを決定的に是正する
 *
 * 入力: R2 の公開記事 (既定) / 置換表 `.claude/scripts/blog/data/broken-link-remap.json`
 * 出力: `.local/blog-linkfix/out/<slug>/article.md` (変更があった記事のみ) + レポート
 *
 * 変換は 4 種類だけ。元の文を変えるのは、置換表の textFixes に全文を書いた箇所に限る。同じ記事を 2 回上書きしないよう、1 回の出力にまとめる。
 *   remap  (to: "/ranking/xxx") … リンク先だけ差し替える。アンカーテキストはそのまま
 *   unlink (to: null)           … markdown リンクはテキストだけ残す / source-link カードと、リンクだけの行は行ごと削除。
 *                                 廃止したページは query 付き (/correlation?x=…) でも同じページなので、query があっても外す
 *
 *   scope … 家計調査の県別の値の対象 (県庁所在市・二人以上の世帯) が書かれていない記事に、決まった 1 文を足す
 *            (条件は packages/ops/src/audit/household-survey-scope.mjs)
 *
 *   textFixes … 記事を名指しした文の差し替え。元の文がちょうど 1 か所に無ければ止まる (改稿済みの記事を壊さない)
 *
 * 「意味の合う実在ページが無いのに近そうな所へ飛ばす」ことはしない (置換表の reason を参照)。
 *
 * 使い方:
 *   node .claude/scripts/blog/fix-broken-internal-links.mjs            # dry-run
 *   node .claude/scripts/blog/fix-broken-internal-links.mjs --apply
 *   node .claude/scripts/blog/fix-broken-internal-links.mjs --apply --slug a,b
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { datasetDir } from "../../../config/datasets.mjs";
import { addHouseholdScope } from "../../../packages/ops/src/audit/household-survey-scope.mjs";
import { applyLinkRemap, applyTextFixes } from "../../../packages/ops/src/audit/internal-link-remap.mjs";
import { R2_PUBLIC_BASE_URL, SITE_ORIGIN } from "../../../packages/types/mirror/site-config.cjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const R2_BASE = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;
const REMAP_FILE = path.join(ROOT, ".claude/scripts/blog/data/broken-link-remap.json");
const SRC_CACHE = path.join(ROOT, ".local/blog-linkfix/_src");
const OUT_DIR = path.join(ROOT, ".local/blog-linkfix/out");
const CONCURRENCY = 8;

const argv = process.argv.slice(2);
const APPLY = argv.includes("--apply");
const slugIdx = argv.indexOf("--slug");
const SLUG_FILTER =
  slugIdx >= 0 && argv[slugIdx + 1] ? new Set(argv[slugIdx + 1].split(",").map((s) => s.trim())) : null;

const { remap: REMAP, textFixes: TEXT_FIXES = [] } = JSON.parse(fs.readFileSync(REMAP_FILE, "utf8"));
const TARGETS = Object.keys(REMAP).filter((k) => !k.startsWith("_"));
/** 指標の定義 (data/metrics) から、対象の判定に要る項目だけを読む */
function metricOf(key) {
  const file = path.join(ROOT, datasetDir("metrics.definitions"), `${key}.ts`);
  if (!fs.existsSync(file)) return undefined;
  const text = fs.readFileSync(file, "utf8");
  const field = (name) => new RegExp(`"?${name}"?:\\s*"([^"]*)"`).exec(text)?.[1];
  return { note: field("note"), source: { kind: field("kind"), displayName: field("displayName") } };
}

// 毎回 R2 の現行版を読む。_src は取得した版の控えで、読み戻さない
// (2026-10-28: 7 月の控えを読み戻し、2025 年国勢調査で改稿した記事を 2020 年版で上書きする修正版を作った)。
async function fetchArticle(slug) {
  const cached = path.join(SRC_CACHE, `${slug}.md`);
  const res = await fetch(`${R2_BASE}/app/blog/${slug}/article.md`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) return null;
  const body = await res.text();
  fs.mkdirSync(SRC_CACHE, { recursive: true });
  fs.writeFileSync(cached, body);
  return body;
}

/**
 * 置換先が live で到達可能か実測する。
 * KNOWN_RANKING_KEYS に載っていても R2 データが無く soft 404 になるキーが実在するため
 * (例: fiscal-strength-index)、オフラインの集合判定では不十分。--apply の前に必ず通す。
 */
async function verifyTargets() {
  const SITE = process.env.SITE_ORIGIN || SITE_ORIGIN;
  const UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
  const targets = [...new Set(TARGETS.map((k) => REMAP[k].to).filter(Boolean))];
  const bad = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (i < targets.length) {
        const t = targets[i++];
        try {
          const res = await fetch(`${SITE}${t}`, {
            headers: { "user-agent": UA },
            signal: AbortSignal.timeout(25000),
          });
          const body = await res.text();
          const title = (body.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
          if (res.status !== 200 || /見つかりません/.test(title)) {
            bad.push(`${t} — ${res.status !== 200 ? `HTTP ${res.status}` : "soft 404"}`);
          }
        } catch (e) {
          bad.push(`${t} — 取得失敗: ${e.message}`);
        }
      }
    }),
  );
  console.log(`置換先の live 検証: ${targets.length} 件中 到達不可 ${bad.length} 件`);
  if (bad.length) {
    bad.forEach((b) => console.error(`  NG ${b}`));
    throw new Error("到達できない置換先があります。broken-link-remap.json を修正してください");
  }
}

async function main() {
  if (APPLY) await verifyTargets();
  const allRes = await fetch(`${R2_BASE}/app/blog/all.json`, { signal: AbortSignal.timeout(30000) });
  const all = JSON.parse(await allRes.text());
  const list = (Array.isArray(all) ? all : all.articles || []).filter((a) => a.published !== false);
  let slugs = list.map((a) => a.slug);
  if (SLUG_FILTER) slugs = slugs.filter((s) => SLUG_FILTER.has(s));

  const report = [];
  const byReason = {};
  const scoped = [];
  const manual = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < slugs.length) {
        const slug = slugs[i++];
        const body = await fetchArticle(slug);
        if (!body) continue;
        const fixes = TEXT_FIXES.filter((fix) => fix.slug === slug);
        const { content: linked, changes } = applyLinkRemap(applyTextFixes(body, fixes), REMAP);
        const { content, added, reason } = addHouseholdScope(linked, metricOf);
        if (added) scoped.push(slug);
        if (reason === "mixed" || reason === "contradiction") manual.push(slug);
        if (!changes.length && !added && !fixes.length) continue;
        for (const c of changes) {
          const k = `${c.href} → ${c.to ?? "(リンク解除)"}`;
          byReason[k] = (byReason[k] || 0) + 1;
        }
        report.push({ slug, changes });
        if (APPLY) {
          const dir = path.join(OUT_DIR, slug);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, "article.md"), content);
        }
      }
    }),
  );

  report.sort((a, b) => b.changes.length - a.changes.length);
  console.log(`mode   : ${APPLY ? "APPLY" : "DRY-RUN"}`);
  console.log(`対象   : ${slugs.length} 記事 / 変更あり ${report.length} 記事`);
  console.log(`置換数 : ${report.reduce((s, r) => s + r.changes.length, 0)} 箇所\n`);
  console.log("| 置換 | 件数 |");
  console.log("|---|---:|");
  for (const [k, v] of Object.entries(byReason).sort((a, b) => b[1] - a[1])) {
    console.log(`| ${k} | ${v} |`);
  }
  console.log(`\n文の差し替え: ${TEXT_FIXES.length} か所`);
  console.log(`家計調査の対象を足す記事: ${scoped.length} / 対象の違う指標が混ざるか単身世帯で差を説明していて人が直す記事: ${manual.length} (${manual.sort().join(", ")})`);
  console.log(`\n変更記事: ${report.map((r) => r.slug).join(", ")}`);
  if (APPLY) console.log(`\n出力: ${path.relative(ROOT, OUT_DIR)}/<slug>/article.md`);
  else console.log(`\n--apply で ${path.relative(ROOT, OUT_DIR)} に書き出します`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.stack || e.message || e);
    process.exit(1);
  });
}
