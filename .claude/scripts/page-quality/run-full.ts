/**
 * 週次の全URL監査。sitemap.xmlから公開対象URLを列挙し、並列数を制限して巡回する。
 * audit-site-links.mjs / smoke-test-routes.sh と同じく本番へ直接アクセスする
 * (5000ページ規模をローカルbuildで賄うのはコストが見合わない)。
 * ブラウザ計測(LCP/CLS/INP等)は重いため既定では静的解析のみ (--with-browser で全URLに追加、通常は使わない)。
 * --browser-representative はテンプレートごとの代表URLだけをブラウザで開き、文字の切れ・タップ要素の重なり・
 * アクセシビリティ (axe) を追加で見る (週次の既定)。画像切れは全URLで確認する。
 *
 * Usage:
 * --skip-rsc は全URLで RSC payload の取得を省く (RSC は毎回サーバー描画で 1 件 0.5〜3.7 秒かかり、
 * 2026-09-19 の週次は 45 分で 1,200/6,237 URL しか進まなかった)。代表URLのブラウザ検査では RSC も測る。
 *
 * Usage:
 *   tsx .claude/scripts/page-quality/run-full.ts --base-url https://stats47.jp [--concurrency 4] [--with-browser | --browser-representative] [--skip-rsc] [--runs 3] [--limit 200] [--rotate 8]
 *
 * --rotate N は、県内の市区町村ランキング (同じ部品の約 3.3 万ページ) だけを週ごとに 1/N ずつ調べる。既定は全件。
 *
 * Exit code:
 *   0 = error違反なし
 *   1 = error違反あり
 *   2 = 入力不備・実行時エラー
 */
import { auditUrl } from "../../../packages/ops/src/page-quality/lib/audit-url";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { checkImages } from "../../../packages/ops/src/page-quality/lib/check-images";
import { checkSvgText } from "../../../packages/ops/src/page-quality/lib/check-svg-text";
import { createScreenshotSession, responsiveFindings, SCREENSHOT_PREFIX } from "../../../packages/ops/src/page-quality/lib/screenshots";
import { applyTitleChanges, buildReviewInput, newUiViolations } from "../../../packages/ops/src/page-quality/lib/ui-report";
import { browserPages, reviewPageKeys, type BrowserPage } from "../../../packages/ops/src/page-quality/templates";
import { createBrowserMeasurementSession } from "../../../packages/ops/src/page-quality/lib/measure-browser";
import { currentCommitSha } from "../../../packages/ops/src/page-quality/lib/git-diff";
import { enumerateAllUrls } from "../../../packages/ops/src/page-quality/lib/enumerate-urls";
import { rotateUrls } from "../../../packages/ops/src/page-quality/lib/rotate-urls";
import { evaluateAll, loadBudgets } from "../../../packages/ops/src/page-quality/lib/thresholds";
import {
  appendWeeklySummary,
  pullFullState,
  R2_STAGE_DIR,
  readPreviousValue,
  writeFullState,
  writeLatestMarkdown,
} from "../../../packages/ops/src/page-quality/lib/storage";
import type { AuditRun, MetricKey, PageAuditResult } from "../../../packages/ops/src/page-quality/types";

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const browserRuns = Number(get("--runs") ?? "3");
  if (!Number.isInteger(browserRuns) || browserRuns < 1 || browserRuns > 5) {
    throw new Error(`--runs は1〜5の整数で指定してください: ${browserRuns}`);
  }
  return {
    baseUrl: get("--base-url") ?? "http://localhost:3100",
    concurrency: Number(get("--concurrency") ?? "4"),
    withBrowser: args.includes("--with-browser"),
    browserRepresentative: args.includes("--browser-representative"),
    skipRsc: args.includes("--skip-rsc"),
    browserRuns,
    rotate: Number(get("--rotate") ?? "1"),
    limit: get("--limit") ? Number(get("--limit")) : undefined,
  };
}

async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

/** CI の後続 step (R2 push・agent・Issue) が読む作業ファイルの置き場。git には入れない。 */
const CI_DIR = ".local/ci/page-quality";

/** ブラウザ検査・撮影を同時に進めるページ数。1 ページ約 70 秒 (7 幅の撮影) なので 44 ページを直列だと 50 分かかる。 */
const BROWSER_PAGE_CONCURRENCY = 3;

/**
 * 代表URLと「データの型の違い」(variants) をブラウザで開き、静的解析の結果へ UI 指標とスクショ (7 幅) を足す。
 * 機械検査は毎週全ページを見る。agent の確認は `reviewPageKeys()` で代表URL + variants の 1/4 に絞る。
 * 対象が sitemap に無ければ追加する。
 */
async function measureBrowserPages(
  results: PageAuditResult[],
  baseUrl: string,
  runs: number,
  date: string
): Promise<void> {
  const session = await createBrowserMeasurementSession();
  const shots = await createScreenshotSession({ date });
  const measureOne = async (page: BrowserPage) => {
    const browserResult = await auditUrl(baseUrl, page.url, page.template, {
      withBrowser: true,
      browserSession: session,
      browserRuns: runs,
    });
    browserResult.page_key = page.key;
    try {
      const captured = await shots.capture(browserResult.url, page.key);
      browserResult.screenshots = captured.records;
      const responsive = responsiveFindings(captured.records);
      browserResult.metrics.responsive_layout_issues = responsive.count;
      browserResult.ui_findings = [
        ...(browserResult.ui_findings ?? []),
        ...captured.failures,
        ...responsive.findings.slice(0, 20),
      ];
    } catch (e) {
      browserResult.ui_findings = [
        ...(browserResult.ui_findings ?? []),
        `screenshot_failed: ${(e as Error).message.split("\n")[0]}`,
      ];
    }
    const index = results.findIndex((r) => r.path === page.url);
    if (index >= 0) results[index] = browserResult;
    else results.push(browserResult);
    console.log(`  ブラウザ検査: ${page.key} ${page.url}`);
  };
  try {
    await runWithConcurrency(browserPages(), BROWSER_PAGE_CONCURRENCY, measureOne);
  } finally {
    await session.close();
    await shots.close();
  }
}

async function main() {
  const opts = parseArgs();
  console.log(`[page-quality] sitemap列挙中: ${opts.baseUrl}/sitemap.xml`);
  let urls = await enumerateAllUrls(opts.baseUrl);
  if (urls.length === 0) {
    // sitemap取得やparseが静かに空を返すと「0 URL = 全てPASS」に見えてしまう。
    // 列挙0件はほぼ確実に設定ミス・取得失敗なので、正常終了させず明示的に落とす。
    throw new Error(
      `sitemap.xmlからURLを1件も列挙できませんでした (${opts.baseUrl}/sitemap.xml)。取得失敗を静かに成功と扱わない。`
    );
  }
  const rotation = rotateUrls(urls, opts.rotate, new Date());
  if (rotation.deferred > 0) {
    console.log(
      `[page-quality] 公開 ${urls.length} URL のうち、県内の市区町村ランキング ${rotation.rotated} 件は ${opts.rotate} 週で一巡する。今週は組 ${rotation.part + 1}/${opts.rotate}、見送り ${rotation.deferred} 件`
    );
  }
  urls = rotation.urls;
  if (opts.limit) urls = urls.slice(0, opts.limit);
  console.log(`[page-quality] 対象 ${urls.length} URL / 並列 ${opts.concurrency}`);

  const generatedAt = new Date().toISOString();
  let done = 0;
  const browserSession = opts.withBrowser ? await createBrowserMeasurementSession() : undefined;
  let results: PageAuditResult[];
  try {
    results = await runWithConcurrency(urls, opts.concurrency, async ({ path, template }) => {
      const result = await auditUrl(opts.baseUrl, path, template, {
        withBrowser: opts.withBrowser,
        browserSession,
        browserRuns: opts.browserRuns,
        measureRsc: !opts.skipRsc,
      });
      done += 1;
      if (done % 200 === 0) console.log(`  ${done}/${urls.length}`);
      return result;
    });
  } finally {
    await browserSession?.close();
  }

  if (opts.browserRepresentative && !opts.withBrowser) {
    await measureBrowserPages(results, opts.baseUrl, opts.browserRuns, generatedAt.slice(0, 10));
  }

  // checkImages が image_urls を消す前に、記事チャート SVG の文字を検査する
  const svgText = await checkSvgText(results);
  console.log(
    `[page-quality] 記事チャートSVG: ${svgText.checked} 枚 / 文字の不具合 ${svgText.withIssues} / 取得失敗で未確認 ${svgText.unverified}`
  );
  const images = await checkImages(results);
  console.log(
    `[page-quality] 画像確認: ${images.checked} 件 / 壊れ ${images.broken} / 通信失敗で未確認 ${images.unverified}`
  );

  // 前回の週次結果は R2 にある (git には置かない)。前回比の判定と新規 UI 違反の比較に使う。
  const previousRun = await pullFullState();
  const titleChanges = applyTitleChanges(results, previousRun);
  console.log(`[page-quality] <title> の前回からの変化: ${titleChanges} 件${previousRun ? "" : " (前回結果なし)"}`);
  const budgets = loadBudgets();
  const date = generatedAt.slice(0, 10);
  const stageHistory = join(R2_STAGE_DIR, "history.csv");
  const previous = (url: string, metricKey: MetricKey) => readPreviousValue(url, metricKey, date, stageHistory);
  const violations = evaluateAll(results, budgets, previous);

  const run: AuditRun = {
    schemaVersion: 1,
    mode: "full",
    generated_at: generatedAt,
    commit_sha: currentCommitSha(),
    environment: opts.baseUrl,
    results,
    violations,
  };

  const fresh = newUiViolations(run, previousRun);
  mkdirSync(CI_DIR, { recursive: true });
  writeFileSync(join(CI_DIR, "ui-new-violations.json"), `${JSON.stringify(fresh, null, 2)}\n`);
  if (opts.browserRepresentative) {
    const input = buildReviewInput(run, reviewPageKeys(generatedAt.slice(0, 10)));
    writeFileSync(join(CI_DIR, "review-input.json"), `${JSON.stringify(input, null, 2)}\n`);
    const latestIndex = join(".local/r2", SCREENSHOT_PREFIX, "latest", "index.json");
    mkdirSync(join(".local/r2", SCREENSHOT_PREFIX, "latest"), { recursive: true });
    writeFileSync(
      latestIndex,
      `${JSON.stringify({ generatedAt, date, pages: run.results.filter((r) => r.page_key).map((r) => ({ template: r.page_key, url: r.url })) }, null, 2)}\n`
    );
  }
  console.log(`[page-quality] UI 違反の新規: ${fresh.violations.length} 件${fresh.firstRun ? " (前回結果なし=初回)" : ""}`);

  writeFullState(run);
  appendWeeklySummary(run);
  writeLatestMarkdown(run);

  const errorCount = violations.filter((v) => v.severity === "error").length;
  const warnCount = violations.length - errorCount;
  console.log(`[page-quality] 生データ: ${R2_STAGE_DIR} (CI が R2 state/page-quality/ へ push)`);
  console.log(`[page-quality] 違反: error=${errorCount} warning=${warnCount} / 対象 ${results.length} URL`);
  process.exit(errorCount > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(`[page-quality] エラー: ${(e as Error).stack ?? e}`);
  process.exit(2);
});
