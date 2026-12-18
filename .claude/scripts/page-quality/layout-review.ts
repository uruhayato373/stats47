/**
 * 広告の配置を目で確かめるための撮影 (2026-10-31)。ページ × 画面の幅 × 見せ方を撮り、管理画面の
 * 「レイアウト確認」(/site/layout-review) で幅ごとに並べて見る。
 *
 * 右レールが本文の下に積まれる幅 (Shell の幅が 988px 未満) では、右レールの広告が本文末の広告と並んで
 * 集まる。その見せ方を 3 通り撮る:
 *   now  = 今のまま
 *   hide = 案 1: 積まれた右レールの広告を出さない
 *   row  = 案 2: 積まれた右レールの広告を、本文のセルと同じ全幅の行にする
 * hide / row は右レールが積まれていて、そこに広告がある幅だけ撮る (横に並ぶ幅では今のままと同じため)。
 * AdSense の代わりの表示は赤、PR のバナーは橙の枠で囲む。
 *
 * 前提: 広告の在庫を代わりの広告で満たした開発サーバー (`npm run dev:web:ad-preview`)。
 * 撮影はローカルにだけ置く (.local/layout-review/latest/。git にも R2 にも置かない)。
 *
 * --baseline は変更前を別枠に保存。変更後は同じ pages と widths で通常実行する。
 * --revision には撮影先の版を指定できる (別 worktree で起動したときなど)。
 * Usage:
 *   npm run layout:review -- [--base-url http://localhost:3000] [--pages ranking,theme] [--widths 768,1024]
 */
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { chromium, type Page } from "playwright";

import { PAGE_TEMPLATES } from "../../../packages/ops/src/page-quality/templates";
import { AD_REQUESTS, ANALYTICS_REQUESTS } from "../../../apps/web/tests/smoke/network-policy";
import { VIEWPORTS } from "../../../packages/ops/src/page-quality/lib/screenshots";

const OUT_DIR = resolve(__dirname, "../../../.local/layout-review/latest");

/** ページの種類ごとに代表 1 件 (広告の置き方は種類で決まる) */
function sample(key: string, variant?: string) {
  const template = PAGE_TEMPLATES.find((t) => t.key === key);
  const url = variant ? template?.variants?.find((v) => v.id === variant)?.url : template?.representativeUrl;
  if (!url) throw new Error(`撮影対象が台帳にありません: ${key}/${variant ?? ""}`);
  return url;
}

const PAGES = [
  { id: "pref-theme", label: "県別テーマ", path: sample("prefecture-detail", "theme-population") },
  { id: "municipal", label: "市区町村ランキング", path: sample("other", "municipalities-ranking-product") },
  { id: "within", label: "県内順位", path: sample("other", "municipalities-pref-ranking") },
  { id: "geo", label: "地域分析", path: sample("geo-analysis", "analysis") },
  { id: "search", label: "検索", path: sample("other", "search") },
  { id: "home", label: "ホーム", path: "/" },
  { id: "ranking", label: "ランキング", path: sample("ranking") },
  { id: "theme", label: "テーマ", path: sample("theme") },
  { id: "blog", label: "ブログ", path: sample("blog-article") },
  { id: "category", label: "カテゴリ", path: sample("category") },
  { id: "survey", label: "調査", path: sample("survey") },
  { id: "tag", label: "タグ", path: "/tag/賃金" },
  { id: "area", label: "都道府県", path: sample("prefecture-detail") },
  { id: "city", label: "市区町村", path: sample("municipality") },
] as const;

const SCENARIOS = ["now", "hide", "row"] as const;
type Scenario = (typeof SCENARIOS)[number];

/** 右レールが本文の横に並ぶ Shell の幅 (PageShell / ArticleShell の `@min-[988px]/shell`) */
const RAIL_SIDE_BY_SIDE_MIN = 988;
/** 撮影の高さの上限 (長いページの末尾まで撮るが、画像を際限なく大きくしない) */
const MAX_SHOT_HEIGHT = 16000;
const SETTLE_MS = 1500;

const MARK_CSS = `
nextjs-portal{display:none!important}
[data-ad-placeholder]{outline:4px solid #dc2626 !important;outline-offset:-4px;background:rgba(220,38,38,.08) !important}
a[rel*="sponsored"] img{outline:4px solid #ea580c !important;outline-offset:-4px}
`;

interface ShotRecord {
  page: string;
  width: number;
  scenario: Scenario;
  file: string;
  height: number;
}

interface PageMeasure {
  page: string;
  width: number;
  shellWidth: number | null;
  railStacked: boolean;
  /** 本文の列の外 (右レール) にある広告の数 */
  railAds: number;
  /** 本文の列の中の広告の数 */
  bodyAds: number;
  overflow: number;
  firstHeading: number | null;
  firstAd: number | null;
}

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const list = (flag: string) => get(flag)?.split(",").map((s) => s.trim()).filter(Boolean);
  const pageIds = list("--pages");
  const widths = list("--widths")?.map(Number);
  const pages = pageIds ? PAGES.filter((p) => pageIds.includes(p.id)) : [...PAGES];
  const viewports = widths ? VIEWPORTS.filter((v) => widths.includes(v.width)) : [...VIEWPORTS];
  if (!pages.length) throw new Error(`--pages に一致するページがありません: ${pageIds?.join(",")}`);
  if (!viewports.length) throw new Error(`--widths に一致する幅がありません (${VIEWPORTS.map((v) => v.width).join(",")})`);
  if (pageIds?.some((id) => !pages.some((p) => p.id === id)) || widths?.some((w) => !viewports.some((v) => v.width === w))) {
    throw new Error("未知のページまたは幅を含みます。撮影済みの結果は更新しません。");
  }
  const base = new URL(get("--base-url") ?? "http://localhost:3000");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname) || !["http:", "https:"].includes(base.protocol)) {
    throw new Error("撮影先にはローカルの広告プレビューを指定してください。");
  }
  const version = get("--revision") ?? execFileSync("git", ["describe", "--always", "--dirty", "--match", ""], { encoding: "utf8" }).trim();
  return { baseUrl: base.origin, pages, viewports, baseline: args.includes("--baseline"), version };
}

/** 遅延読み込みの部品を描かせるため、末尾まで送ってから先頭に戻す */
async function scrollThrough(page: Page) {
  await page.evaluate(async (limit) => {
    for (let y = 0; y < Math.min(document.body.scrollHeight, limit); y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  }, MAX_SHOT_HEIGHT);
}

async function measure(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector("body > div.relative") ?? document.body;
    const main = root.querySelector("[data-slot=shell-main]");
    const shell = main?.parentElement?.closest("[class*='@container/shell']") ?? null;
    const ads = Array.from(root.querySelectorAll("[data-ad-placeholder], a[rel*='sponsored']")).filter(
      (el) => el.getBoundingClientRect().height > 2,
    );
    const heading = document.querySelector("main h1");
    const railAds = ads.filter((el) => main && !main.contains(el)).length;
    return {
      shellWidth: shell ? Math.round(shell.getBoundingClientRect().width) : null,
      railAds,
      bodyAds: ads.length - railAds,
      overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      firstHeading: heading ? Math.round(heading.getBoundingClientRect().top) : null,
      firstAd: ads.length ? Math.round(Math.min(...ads.map((ad) => ad.getBoundingClientRect().top))) : null,
    };
  });
}

/** 積まれた右レールの広告を、案 1 (出さない) か案 2 (全幅の行) の見せ方に変える。変えた数を返す */
async function applyScenario(page: Page, scenario: Exclude<Scenario, "now">) {
  return page.evaluate((mode) => {
    const root = document.querySelector("body > div.relative") ?? document.body;
    const main = root.querySelector("[data-slot=shell-main]");
    const ads = Array.from(root.querySelectorAll("[data-ad-placeholder], a[rel*='sponsored']")).filter(
      (el) => main && !main.contains(el) && el.getBoundingClientRect().height > 2,
    );
    const done = new Set<HTMLElement>();
    for (const ad of ads) {
      // 積まれた右レールの直下の子 (カード・バナーの包み) まで上る
      let el = ad as HTMLElement;
      while (el.parentElement && !/space-y-4|grid-cols-2/.test(String(el.parentElement.className))) el = el.parentElement;
      if (!el.parentElement || done.has(el)) continue;
      done.add(el);
      if (mode === "hide") {
        el.style.display = "none";
        continue;
      }
      Object.assign(el.style, {
        gridColumn: "1 / -1",
        border: "0",
        borderTop: "1px solid #e4e4e7",
        borderBottom: "1px solid #e4e4e7",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "16px",
      });
    }
    return done.size;
  }, scenario);
}

async function main() {
  const opts = parseArgs();
  // 途中で失敗しても直前の撮影を壊さない。実行ごとに分け、最後に索引だけ差し替える。
  const run = randomUUID();
  const manifest = opts.baseline ? "baseline.json" : "manifest.json";
  mkdirSync(join(OUT_DIR, run), { recursive: true });

  const browser = await chromium.launch();
  const shots: ShotRecord[] = [];
  const measures: PageMeasure[] = [];
  try {
    for (const target of opts.pages) {
      for (const viewport of opts.viewports) {
        let stackedAds = false;
        for (const scenario of SCENARIOS) {
          if (scenario !== "now" && (!stackedAds || opts.baseline)) break;
          const page = await browser.newPage({ serviceWorkers: "block", hasTouch: viewport.touch, viewport: { width: viewport.width, height: viewport.height } });
          try {
            await page.route(AD_REQUESTS, (route) => route.abort());
            await page.route(ANALYTICS_REQUESTS, (route) => route.abort());
            const url = new URL(target.path, opts.baseUrl);
            const response = await page.goto(url.href, { waitUntil: "load", timeout: 180_000 });
            if (!response?.ok() || new URL(page.url()).pathname !== url.pathname) {
              throw new Error(`${target.id}: HTTP ${response?.status()} → ${page.url()}`);
            }
            await scrollThrough(page);
            await page.waitForTimeout(SETTLE_MS);
            await page.addStyleTag({ content: MARK_CSS });
            const m = await measure(page);
            const railStacked = m.shellWidth !== null && m.shellWidth < RAIL_SIDE_BY_SIDE_MIN;
            if (scenario === "now") {
              stackedAds = railStacked && m.railAds > 0;
              measures.push({ page: target.id, width: viewport.width, railStacked, ...m });
            } else {
              // 横に並ぶ幅・右レールに広告が無いページでは、今のままと同じなので撮らない
              if (!railStacked || m.railAds === 0) break;
              await applyScenario(page, scenario);
              await page.waitForTimeout(300);
            }
            const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), MAX_SHOT_HEIGHT);
            const file = `${run}/${target.id}-${viewport.width}-${scenario}.png`;
            await page.screenshot({ path: join(OUT_DIR, file), clip: { x: 0, y: 0, width: viewport.width, height }, fullPage: true });
            shots.push({ page: target.id, width: viewport.width, scenario, file, height });
            console.log(`${file} (${height}px, Shell ${m.shellWidth}px, 右レールの広告 ${m.railAds})`);
          } finally {
            await page.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }

  writeFileSync(
    join(OUT_DIR, run, manifest),
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        baseUrl: opts.baseUrl,
        version: opts.version,
        pages: opts.pages.map(({ id, label, path }) => ({ id, label, path })),
        widths: opts.viewports.map((v) => v.width),
        scenarios: opts.baseline ? ["now"] : SCENARIOS,
        measures,
        shots,
      },
      null,
      2,
    )}\n`,
  );
  renameSync(join(OUT_DIR, run, manifest), join(OUT_DIR, manifest));
  console.log(`${shots.length} 枚 → ${OUT_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
