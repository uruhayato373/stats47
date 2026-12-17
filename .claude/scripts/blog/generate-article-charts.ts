#!/usr/bin/env tsx
import { rankingR2Key, statsR2Key } from '../../../packages/r2-storage/mirror/r2-keys.mjs';
/**
 * generate-article-charts.ts
 *
 * contents/blog/<slug>/data/*.json を読み、SVG チャートを生成する固定 CLI スクリプト。
 *
 * Usage:
 *   npx tsx .claude/scripts/blog/generate-article-charts.ts --slug <slug>            # 生成 + placeholder 置換
 *   npx tsx .claude/scripts/blog/generate-article-charts.ts --slug <slug> --dry-run  # JSON syntax 検証のみ
 *   npx tsx .claude/scripts/blog/generate-article-charts.ts --slug <slug> --validate # SVG 品質検証 (CI 用)
 *
 * --validate の検査内容:
 *   data/*.svg と article.md インライン <svg> の両方を対象に、
 *   - ERROR (CI fail): 構造不正 (viewBox/width/height/閉じタグ欠落)
 *   - WARN  (可視化のみ): dark mode 非対応 (@media prefers-color-scheme:dark 欠落) /
 *     theme 依存色の inline 直書き (svg-* class にすべき)
 *   → 品質統一の決定的ゲート。判断は不要 (コードで一律検査)。
 *
 * チャート種別 (ファイル名パターン):
 *   *-prefecture-rankings.json → bar chart (上位 5 + 下位 5)   [実装済み]
 *   *-tile-grid.json           → tile-grid-map (都道府県地図)    [実装済み]
 *   *-timeseries.json          → line chart (時系列・多系列対応)  [実装済み]
 *   *-scatter.json             → scatter chart (正方形・単色)      [実装済み]
 *   *-radar.json               → radar chart (720×720・正規化済み値) [実装済み]
 *   *-stacked.json             → stacked-bar (+ -mobile.svg)       [実装済み。"form": "area" は積み上げ面]
 *   *-summary-findings.json    → findings card (番号付き要点)     [実装済み]
 *   *-findings.json            → findings card (番号付き要点)     [実装済み]
 *
 * 関連:
 *   - SKILL.md: .claude/skills/blog/generate-article-charts/SKILL.md (chart 種別仕様の詳細)
 *   - workflow: .github/workflows/generate-article-charts.yml (PR で --validate 自動実行)
 */

import { metricPresentation } from '../../../packages/data-configs/src/color-policy';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { R2_PUBLIC_BASE_URL } from '../../../packages/types/mirror/site-config.cjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  findNonTemplateStatChart,
  imageTemplateOf,
  lintScatterData,
  lintScatterParity,
  lintScatterQuality,
  lintSvgContent,
  lintSvgSize,
  extractInlineSvgs,
} from '../../../packages/svg-builder/src/lint/svg-lint.mjs';
import { inspectChartSourceManifest } from '../../../packages/ops/src/blog/lint/chart-provenance.mjs';
import { observedOnly } from '../../../packages/ops/src/blog/lint/blog-observed-values.mjs';
import { buildProvenanceLine } from '../../../packages/ops/src/blog/lint/svg-provenance.mjs';
import { isAnalysisFigure } from '../../../packages/ops/src/blog/analysis-figure-guard.mjs';
// 統計の図は型 (apps/admin/lib/template-*.ts) だけで描く。svg-builder に残すのは型の台帳に無い要点カードだけ。
import { generateFindingsCardSvg } from '../../../packages/svg-builder/src/charts/index.ts';
import { datasetPath } from '../../../config/datasets.mjs';
import { getMetricConfig } from '../../../packages/data-configs/src/registry';
// The shared 4:5 image types (bars / tile map), light and dark, same as note・X・Instagram.
import { renderStackedAreaChart, renderStackedChart } from '../../../apps/admin/lib/template-composition-stacked';
import { renderGroupedBarsChart } from '../../../apps/admin/lib/template-grouped-bars';
import { renderRadarChart } from '../../../apps/admin/lib/template-radar';
import { renderItemBarsChart, renderRankingBarsChart } from '../../../apps/admin/lib/template-ranking-bars';
import { renderTileMapChart } from '../../../apps/admin/lib/template-ranking-tile-map';
import { renderLineChart } from '../../../apps/admin/lib/template-trend-line';
import { renderRelationshipScatterChart, unitLabel, type ScatterChart } from '../../../apps/admin/lib/template-relationship-scatter';
import { CHART_THEMES } from '../../../apps/remotion/src/features/data-cards/chart-theme';
import { chartSourceName, groupedBarChartFromArticleData, hasCyclicAxis, itemBarChartFromArticleData, lineChartFromArticleData, matchScatterAxis, metricKeysInSource, prefecturesNamedNear, radarChartFromArticleData, type ChartAxisRecord, rankingChartFromArticleData, scatterChartFromArticleData, sourceAxisYear, sourceNamesOf, stackedAreaChartFromArticleData, stackedChartFromArticleData, stackedFormOf } from '../../../apps/admin/lib/type-chart-input';

const __filename = fileURLToPath(import.meta.url);
const TEMPLATE_IDS = new Set(
  JSON.parse(fs.readFileSync(path.resolve(path.dirname(__filename), '../../..', datasetPath('content.image-templates')), 'utf8')).templates.map((template) => template.id)
);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');

// ---------- 都道府県 名前→コード マップ (scatter / choropleth 用) ----------
const PREF_NAME_TO_CODE = (() => {
  const map = new Map();
  try {
    const raw = fs.readFileSync(
      path.join(PROJECT_ROOT, datasetPath('areas.prefectures')),
      'utf8'
    );
    for (const p of JSON.parse(raw)) {
      const code2 = String(p.prefCode).slice(0, 2); // "01000" → "01"
      const norm = String(p.prefName).replace(/[都道府県]$/, '');
      map.set(p.prefName, code2);
      map.set(norm, code2);
      if (p.prefName === '北海道') map.set('北海道', code2);
    }
  } catch {
    // フォールバックなし: 見つからなければ code は空文字 (地方色分けは無効化)
  }
  return map;
})();
// 都道府県名 → コード。areaCode ("43" / "43000") がそのまま渡ってくる場合もある
// (highlightPref はどちらの形式も許容する) ので、数字だけの文字列は名前引きせず
// 先頭2桁を直接コードとして返す。
// コード ("43" / "43000") → 都道府県名。名前が渡された場合はそのまま返す。
const prefNameOf = (v) => {
  const s = String(v || '').trim();
  if (!/^\d{1,5}$/.test(s)) return s;
  const code = s.slice(0, 2).padStart(2, '0');
  for (const [name, c] of PREF_NAME_TO_CODE) if (c === code) return name;
  return s;
};
const prefCodeOf = (name) => {
  const s = String(name || '').trim();
  if (/^\d{1,5}$/.test(s)) return s.slice(0, 2).padStart(2, '0');
  return PREF_NAME_TO_CODE.get(s) || PREF_NAME_TO_CODE.get(`${s}県`) || PREF_NAME_TO_CODE.get(`${s}府`) || PREF_NAME_TO_CODE.get(`${s}都`) || '';
};

// ---------- CLI 引数 ----------
const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};
const SLUG = getArg('--slug');
const DRY_RUN = args.includes('--dry-run');
const VALIDATE = args.includes('--validate');
const EXTRACT_INLINE = args.includes('--extract-inline');
// --base: 記事ルート (slug の親)。デフォルトは docs draft。公開済記事の chart 再生成は
//          `--base .local/r2/app/blog` で R2 data を直接対象にできる (Phase 7 で追加)。
const BASE = getArg('--base') || 'contents/blog';

if (!SLUG) {
  console.error('Usage: --slug <slug> [--base <dir>] [--dry-run|--validate]');
  process.exit(1);
}

// 絶対パスの --base はそのまま使う。path.join だと /tmp/x が <repo>/tmp/x に化け、
// plan-svg-text-fix.ts (OS 一時領域で再生成する) が全件 unverified になっていた (2026-10-06)
const ARTICLE_DIR = path.resolve(PROJECT_ROOT, BASE, SLUG);
const DATA_DIR = path.join(ARTICLE_DIR, 'data');
const ARTICLE_MD = path.join(ARTICLE_DIR, 'article.md');

if (!fs.existsSync(ARTICLE_DIR)) {
  console.error(`[error] Article dir not found: ${ARTICLE_DIR}`);
  process.exit(1);
}
if (!fs.existsSync(DATA_DIR)) {
  // --validate は data/ が無くても article.md のインライン SVG を検査するため継続。
  // それ以外（生成・dry-run）は data/ が無ければ no-op。
  if (!VALIDATE) {
    console.warn(`[warn] Data dir not found: ${DATA_DIR}`);
    console.warn(
      `[warn] Nothing to process. Exiting 0 (no data dir is a no-op).`
    );
    process.exit(0);
  }
}

// ---------- helpers ----------
const log = (msg) => console.log(msg);
const warn = (msg) => console.warn(`[warn] ${msg}`);
const err = (msg) => console.error(`[error] ${msg}`);

function detectChartType(filename, parsed) {
  // filename suffix が曖昧で型を確定できないとき、JSON 内の明示 chartType を fallback に使う。
  // (article.md の埋め込み basename を変えられない復旧記事で、canonical 命名にできない場合の逃げ道)
  const fromName = detectChartTypeFromName(filename);
  if (fromName) return fromName;
  const explicit =
    parsed && typeof parsed === 'object' ? parsed.chartType : null;
  if (
    explicit === 'bar' ||
    explicit === 'tile-grid' ||
    explicit === 'line' ||
    explicit === 'scatter' ||
    explicit === 'radar' ||
    explicit === 'stacked-bar' ||
    explicit === 'summary'
  ) {
    return explicit;
  }
  // 散布図の名前が規約の外でも (scatter-small-vs-big)、x と y を持つ点の配列なら散布図
  const points = parsed && typeof parsed === 'object' ? parsed.points : null;
  if (Array.isArray(points) && points.length > 0 && typeof points[0]?.x === 'number' && typeof points[0]?.y === 'number') return 'scatter';
  return null;
}

function detectChartTypeFromName(filename) {
  // canonical names
  if (filename.endsWith('-ranking.json')) return 'bar';
  if (filename.endsWith('-map.json')) return 'tile-grid';
  if (filename.endsWith('-timeseries.json')) return 'line';
  if (filename.endsWith('-scatter.json')) return 'scatter';
  if (filename.endsWith('-radar.json')) return 'radar';
  if (filename.endsWith('-stacked.json')) return 'stacked-bar';
  if (filename.endsWith('-summary-findings.json')) return 'summary';
  if (filename.endsWith('-findings.json')) return 'summary';
  // alias (既存記事の許容パターン)
  if (filename.endsWith('-prefecture-rankings.json')) return 'bar';
  if (filename.endsWith('-top5-bottom5.json')) return 'bar';
  if (filename.endsWith('-top-bottom.json')) return 'bar';
  if (filename.endsWith('-quintile.json')) return 'bar';
  if (filename.endsWith('-rate-ranking.json')) return 'bar';
  if (filename.endsWith('-income-ranking.json')) return 'bar';
  if (filename.endsWith('-tile-grid.json')) return 'tile-grid';
  if (filename.endsWith('-tilemap.json')) return 'tile-grid'; // 頻出 alias (gas-ratio-tilemap / chart1-tilemap 等 20+ 枚)
  if (filename.endsWith('-income-map.json')) return 'tile-grid';
  if (filename.endsWith('-ratio-map.json')) return 'tile-grid';
  if (filename.endsWith('-trend.json')) return 'line';
  if (filename.endsWith('-national-trend.json')) return 'line';
  if (filename.endsWith('-rate-scatter.json')) return 'scatter';
  if (filename.endsWith('-breakdown.json')) return 'stacked-bar';
  if (filename.endsWith('-composition.json')) return 'stacked-bar';
  return null;
}

// ---------- 型の台帳に無い図 (要点カード) ----------
/**
 * findings card: { title?, findings: string[] | [{text}] } / string[]
 * → svg-builder generateFindingsCardSvg
 */
function genFindingsCardSvg(data) {
  return generateFindingsCardSvg({
    title: (Array.isArray(data) ? null : data.title) ?? undefined,
    findings: Array.isArray(data) ? data : (data.findings ?? []),
  });
}

/** stacked-bar は未実装。stub を返す。 */
function genStubSvg(chartType, name) {
  const W = 680;
  const H = 480;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#f0f0f0" rx="8"/>
  <text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="14" fill="#666">TODO: ${chartType} chart not implemented (${name})</text>
</svg>`;
}

// ---------- SVG lint (共有ライブラリ) ----------
// lint ロジックは packages/svg-builder/src/lint/svg-lint.mjs に集約 (audit-chart-quality.mjs と共有)。

/** ファイルパスから SVG を読んで lint する */
/** A statistical chart must come from a template in the ledger. Only the charts the ledger leaves out pass. */
function lintChartTemplate(filename, content) {
  const template = imageTemplateOf(content);
  const legacy = findNonTemplateStatChart(filename, content);
  const errors = template
    ? (TEMPLATE_IDS.has(template) ? [] : [`型の台帳に無い型: ${template}`])
    : (legacy ? [legacy] : []);
  return { errors, warnings: [] };
}

function validateSvg(svgPath) {
  if (!fs.existsSync(svgPath))
    return { errors: ['file not found'], warnings: [] };
  const content = fs.readFileSync(svgPath, 'utf8');
  const filename = path.basename(svgPath);
  const jsonFilename = filename.replace(/\.svg$/, '.json');
  const jsonData = jsonMeta.find((item) => item.file === jsonFilename)?.parsed;
  // filename を渡すと tile-grid でテーマ関連 WARN を抑止する (仕様上テーマ非依存のため)
  const checks = [
    lintChartTemplate(filename, content),
    lintSvgContent(content, filename),
    lintSvgSize(filename, content),
    lintScatterQuality(filename, content, jsonData),
    lintScatterParity(filename, content, jsonData),
  ];
  return {
    errors: checks.flatMap((result) => result.errors),
    warnings: checks.flatMap((result) => result.warnings),
  };
}

/** article.md からインライン <svg> を抽出する (ファイルパス版) */
function extractInlineSvgsFromFile(mdPath) {
  if (!fs.existsSync(mdPath)) return [];
  return extractInlineSvgs(fs.readFileSync(mdPath, 'utf8'));
}

// ---------- placeholder 置換 ----------
function replacePlaceholders(chartNames) {
  if (!fs.existsSync(ARTICLE_MD)) {
    warn(
      `article.md not found at ${ARTICLE_MD}, skipping placeholder replacement`
    );
    return 0;
  }
  let md = fs.readFileSync(ARTICLE_MD, 'utf8');
  let replaced = 0;
  for (const name of chartNames) {
    // 形式1: コメント `<!-- chart:NAME -->`
    const comment = new RegExp(`<!--\\s*chart:${name}\\s*-->`, 'g');
    if (comment.test(md)) {
      md = md.replace(comment, `![チャート](data/${name}.svg)`);
      replaced++;
    }
    // 形式2: タグ `<chart-placeholder ... data="NAME" ... />` (実記事 54 本がこの形式)
    // caption 属性があれば alt に流用する。
    const tag = new RegExp(
      `<chart-placeholder[^>]*\\bdata="${name}"[^>]*/?>(?:\\s*</chart-placeholder>)?`,
      'g'
    );
    if (tag.test(md)) {
      md = md.replace(tag, (m) => {
        const cap = m.match(/caption="([^"]*)"/);
        return `![${cap ? cap[1] : 'チャート'}](data/${name}.svg)`;
      });
      replaced++;
    }
  }
  // フォールバック: placeholder の data 属性が生成チャート名と一致しないケース
  // (著者命名 "…-top10" ≠ ranking key "…-prefecture-rankings"。pilot で 54 本中多数が該当)。
  // ランキングチャートが 1 つだけなら、残った <chart-placeholder> をそれで置換する。
  const rankingCharts = chartNames.filter((n) =>
    n.endsWith('-prefecture-rankings')
  );
  if (rankingCharts.length === 1 && /<chart-placeholder/.test(md)) {
    const name = rankingCharts[0];
    md = md.replace(
      /<chart-placeholder[^>]*\/?>(?:\s*<\/chart-placeholder>)?/g,
      (m) => {
        const cap = m.match(/caption="([^"]*)"/);
        replaced++;
        return `![${cap ? cap[1] : 'チャート'}](data/${name}.svg)`;
      }
    );
  }
  if (replaced > 0) {
    fs.writeFileSync(ARTICLE_MD, md, 'utf8');
  }
  return replaced;
}

// ---------- インライン <svg> のファイル抽出 ----------
// 生成器が未対応のチャート種別 (scatter/timeseries 等) の inline <svg> を data/*.svg に
// 切り出し、![](data/…) 参照へ置換する。pilot (fertility 散布図) で実証。--extract-inline で起動。
function extractInlineSvgsToFiles() {
  if (!fs.existsSync(ARTICLE_MD)) return 0;
  let md = fs.readFileSync(ARTICLE_MD, 'utf8');
  const blocks = md.match(/<svg[\s\S]*?<\/svg>/g) || [];
  if (!blocks.length) return 0;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  let n = 0;
  for (const block of blocks) {
    n++;
    const name = `inline-chart-${n}`;
    const aria = block.match(/aria-label="([^"]*)"/);
    fs.writeFileSync(path.join(DATA_DIR, `${name}.svg`), block, 'utf8');
    // 徹底ルール (§1.7): inline SVG も source.json 無しで残さない (1画像=1設定ファイル)。json が無いため
    // incomplete として記録し、generator 経由チャートへの差し替えを促す (inline は §1.5 アンチパターン)。
    writeChartSourceIfMissing(
      path.join(DATA_DIR, `${name}.source.json`),
      `${name}.svg`,
      'unknown',
      undefined
    );
    warn(
      `inline SVG を ${name}.svg に切り出した — inline はデータ系譜が貧弱(§1.7・要差し替え)。generator 経由のチャートにすること`
    );
    md = md.replace(
      block,
      `![${aria ? aria[1] : 'チャート'}](data/${name}.svg)`
    );
  }
  fs.writeFileSync(ARTICLE_MD, md, 'utf8');
  return n;
}

// ---------- main ----------
// validate 時は data/ 不在を許容（article.md インライン SVG 検査のため）。
const readIfExists = (file: string) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);
const hasAnalysisSummary = fs.existsSync(path.join(DATA_DIR, 'analysis-summary.json'));
// 問いの分析の図は台帳から作り直す。ここの汎用の変換で描くと旧形式で上書きするので、描き直しの対象にしない
const analysisFigureFiles: string[] = [];
const isAnalysisFigureFile = (f: string) => {
  const base = f.replace(/\.json$/, '');
  const sourceText = readIfExists(path.join(DATA_DIR, `${base}.source.json`));
  let source: unknown = null;
  try { source = sourceText ? JSON.parse(sourceText) : null; } catch { /* 壊れた source.json は分析の図の判定に使わない */ }
  return isAnalysisFigure({ source, svg: readIfExists(path.join(DATA_DIR, `${base}.svg`)), hasAnalysisSummary });
};
const jsonFiles = fs.existsSync(DATA_DIR)
  ? fs
      .readdirSync(DATA_DIR)
      .filter((f) => f.endsWith('.json') && !f.endsWith('.source.json') && f !== 'analysis-summary.json') // .source.json は出典 manifest (チャートではない)
      .sort()
      .filter((f) => {
        if (!isAnalysisFigureFile(f)) return true;
        analysisFigureFiles.push(f);
        return false;
      })
  : [];
if (analysisFigureFiles.length) log(`[skip] 問いの分析の図は描き直さない (npm run analysis:draft で作る): ${analysisFigureFiles.join(', ')}`);

if (jsonFiles.length === 0) {
  warn(`No JSON files found in ${DATA_DIR}`);
}

log(
  `[info] slug=${SLUG} mode=${EXTRACT_INLINE ? 'extract-inline' : VALIDATE ? 'validate' : DRY_RUN ? 'dry-run' : 'generate'}`
);

// --extract-inline: インライン <svg> をファイル化して終了 (JSON 不要)
if (EXTRACT_INLINE) {
  const n = extractInlineSvgsToFiles();
  log(`[done] extract-inline: ${n} inline <svg> → data/inline-chart-*.svg`);
  process.exit(0);
}

log(`[info] Found ${jsonFiles.length} JSON file(s) in data/`);

// Phase 1: JSON syntax check (always)
let jsonOkCount = 0;
let jsonNgCount = 0;
interface JsonChartMeta {
  file: string;
  type: string | undefined;
  parsed: Record<string, unknown>;
  scatterSource?: Record<string, unknown>;
}

const jsonMeta: JsonChartMeta[] = [];
for (const f of jsonFiles) {
  const fp = path.join(DATA_DIR, f);
  try {
    const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const type = detectChartType(f, parsed);
    if (type === 'scatter') {
      const sourcePath = path.join(
        DATA_DIR,
        f.replace(/\.json$/, '.source.json')
      );
      if (!fs.existsSync(sourcePath)) {
        throw new Error(
          'scatter source.json が無い。一次ソースの取得レシピを用意してから生成する'
        );
      }
      const sourceData = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
      const sourceInspection = inspectChartSourceManifest(sourceData);
      if (sourceInspection.verdict === 'invalid') {
        throw new Error(
          `scatter source.json が再取得不能: ${sourceInspection.detail}`
        );
      }
      const dataLint = lintScatterData(f, parsed, sourceData);
      if (dataLint.errors.length > 0) {
        throw new Error(dataLint.errors.join(' | '));
      }
      jsonMeta.push({ file: f, type, parsed, scatterSource: sourceData });
      continue;
    }
    jsonMeta.push({ file: f, type, parsed });
    jsonOkCount++;
    log(`  [ok ] ${f}  type=${type || 'unknown'}`);
  } catch (e) {
    jsonNgCount++;
    err(`  [ng ] ${f}  ${e instanceof Error ? e.message : String(e)}`);
  }
}

if (jsonNgCount > 0) {
  err(`JSON syntax check failed: ${jsonNgCount} file(s) invalid`);
  process.exit(2);
}

// --dry-run: stop here
if (DRY_RUN) {
  log(`[done] dry-run: ${jsonOkCount} JSON file(s) valid`);
  process.exit(0);
}

// --validate: 構造 (ERROR) + dark mode/パレット (WARN) を data/*.svg と
// article.md インライン SVG の両方で検査する。
if (VALIDATE) {
  let errorCount = 0;
  let warnCount = 0;
  let targetCount = 0;

  const report = (label, { errors, warnings }) => {
    targetCount++;
    if (errors.length === 0 && warnings.length === 0) {
      log(`  [ok  ] ${label}`);
      return;
    }
    for (const e of errors) {
      errorCount++;
      err(`  [err ] ${label}  ${e}`);
    }
    for (const w of warnings) {
      warnCount++;
      warn(`  [warn] ${label}  ${w}`);
    }
  };

  // 1. data/*.svg (生成物)
  const svgFiles = fs.existsSync(DATA_DIR)
    ? fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.svg'))
    : [];
  log(`[info] data/*.svg: ${svgFiles.length} file(s)`);
  for (const f of svgFiles) {
    report(`data/${f}`, validateSvg(path.join(DATA_DIR, f)));
  }

  // 2. article.md インライン <svg> (手書き — 品質バラつきの主因)
  const inlineSvgs = extractInlineSvgsFromFile(ARTICLE_MD);
  log(`[info] article.md inline <svg>: ${inlineSvgs.length} block(s)`);
  inlineSvgs.forEach((svg, i) => {
    report(`article.md inline-svg #${i + 1}`, lintSvgContent(svg));
  });

  if (targetCount === 0) {
    warn('検査対象の SVG なし (data/*.svg もインライン SVG も無い)');
    log(`[done] validate: 0 svg, JSON ok=${jsonOkCount}`);
    process.exit(0);
  }

  log(
    `[done] validate: ${targetCount} target(s), errors=${errorCount}, warnings=${warnCount}`
  );
  if (warnCount > 0) {
    warn(
      'WARN は描画は壊れないが品質基準未達 (dark mode 非対応 / theme 色 inline)。' +
        ' svg-builder 経由で再生成すると解消する。'
    );
  }
  // ERROR のみ CI を fail させる (WARN は可視化のみ、既存資産を壊さない)
  if (errorCount > 0) {
    err(`SVG validation failed: ${errorCount} error(s)`);
    process.exit(3);
  }
  process.exit(0);
}

/**
 * 徹底ルール (§1.7): SVG を生成したら必ず対応する source.json (出典 manifest) もセット出力する。
 * 「1画像=1設定ファイル」を generator レベルで保証し、「絵だけ (元データ消失)」の発生を構造的に防ぐ。
 * 既存 source.json (fetch-ranking-data-r2 が SSOT から確定したもの) があれば尊重し上書きしない。
 */
function writeChartSourceIfMissing(
  sourcePath: string,
  dataFile: string,
  type: string | undefined,
  parsed: Record<string, unknown> | undefined
): void {
  if (fs.existsSync(sourcePath)) return; // 確定済み (fetch-ranking-data-r2 等) を尊重
  const p = (parsed || {}) as Record<string, unknown>;
  const rankings = p.rankings as Record<string, unknown> | undefined;
  const rankingKey = (p.rankingKey || rankings?.rankingKey) as
    | string
    | undefined;
  const subtitle = typeof p.subtitle === 'string' ? p.subtitle : '';
  const year = (p.year as string) || subtitle.match(/(\d{4})/)?.[1];
  const common = {
    generatedBy: 'generate-article-charts.ts',
    chartType: type || 'unknown',
    dataFile,
    year,
    unit: (p.unit || rankings?.unit) as string | undefined,
    label: (p.title || p.label || rankings?.label) as string | undefined,
  };
  let manifest: Record<string, unknown>;
  if (rankingKey) {
    manifest = {
      kind: 'ranking',
      rankingKey,
      source: `r2:${rankingR2Key(rankingKey, "values")}`,
      upstream: 'metric config → e-Stat → R2 app/ranking',
      ...common,
    };
  } else if (p.derived) {
    manifest = { kind: 'derived', formula: p.derived, ...common };
  } else {
    manifest = {
      kind: type === 'summary' ? 'authored' : type || 'unknown',
      incomplete: true,
      note: '出自(rankingKey/derived)が data json に無い。fetch-ranking-data-r2 か backfill-source で SSOT を補完すること',
      ...common,
    };
  }
  fs.writeFileSync(sourcePath, JSON.stringify(manifest, null, 2));
}

/**
 * The metric behind a chart (data json `rankingKey`, else its source manifest), so its colours follow
 * the metric's authored scheme: maps shade with the scheme, bars use its single hue. A colour set in
 * the data json (scheme / palette) still wins; charts without a metric keep the generator defaults.
 */
function metricConfigOf(baseName: string, parsed: unknown) {
  const p = (parsed && !Array.isArray(parsed) ? parsed : {}) as Record<string, unknown>;
  let key = (p.rankingKey ?? (p.rankings as Record<string, unknown> | undefined)?.rankingKey) as string | undefined;
  const manifestPath = path.join(DATA_DIR, `${baseName}.source.json`);
  if (!key && fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<string, unknown>;
    key = (manifest.kind === 'ranking' ? manifest.rankingKey : manifest.kind === 'metric' ? manifest.metricKey : undefined) as string | undefined;
  }
  return key ? getMetricConfig(key) : undefined;
}
function metricVisualizationOf(baseName: string, parsed: unknown) {
  const metric = metricConfigOf(baseName, parsed);
  return metric && metricPresentation(metric);
}

const metricSourceOf = (key: string) => {
  const source = getMetricConfig(key)?.source;
  return source && 'displayName' in source ? source.displayName : undefined;
};
const manifestOf = (baseName: string) => {
  const file = path.join(DATA_DIR, `${baseName}.source.json`);
  return (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}) as Record<string, unknown>;
};
type ChartTheme = (typeof CHART_THEMES)['light'];
const withSource = <T extends { source: string }>(chart: T, parsed: unknown, baseName: string): T =>
  ({ ...chart, source: chartSourceName(parsed, manifestOf(baseName), metricSourceOf) || chart.source });

/** What a kind of chart draws with: the template's renderer, or the reason its data cannot give the template. */
function typeRendererOf(baseName: string, type: string, parsed: unknown): ((theme: ChartTheme) => string) | { skip: string } {
  if (type === 'scatter') {
    const chart = scatterCharts.get(baseName) ?? { skip: '散布図の入力が無い' };
    return 'skip' in chart ? chart : (theme) => renderRelationshipScatterChart(chart as ScatterChart, theme);
  }
  if (type === 'bar' || type === 'tile-grid') {
    const metric = metricConfigOf(baseName, parsed);
    const ranking = rankingChartFromArticleData(parsed, { metric, prefCodeOf, prefNameOf: (code) => prefNameOf(code) });
    if (!('skip' in ranking)) {
      const render = type === 'bar' ? renderRankingBarsChart : renderTileMapChart;
      return (theme) => render(withSource(ranking, parsed, baseName), theme);
    }
    // Not all 47: the map cannot be filled, and the bar's card takes any set of rows.
    const items = itemBarChartFromArticleData(parsed, { metric, manifest: manifestOf(baseName) });
    if ('skip' in items) return { skip: `${ranking.skip}・${items.skip}` };
    const missing = [!items.unit && '単位', !items.yearLabel && '年'].filter(Boolean);
    warn(`${baseName}: ${ranking.skip}。項目の棒で描く${missing.length ? ` — ${missing.join('と')}が data にも source.json にも無いカードになる。data json に足して作り直す` : ''}`);
    return (theme) => renderItemBarsChart(withSource(items, parsed, baseName), theme);
  }
  if (type === 'line') {
    if (hasCyclicAxis(parsed)) {
      const chart = groupedBarChartFromArticleData(parsed);
      return 'skip' in chart ? chart : (theme) => renderGroupedBarsChart(withSource(chart, parsed, baseName), theme);
    }
    const chart = lineChartFromArticleData(parsed);
    return 'skip' in chart ? chart : (theme) => renderLineChart(withSource(chart, parsed, baseName), theme);
  }
  if (type === 'stacked-bar' && stackedFormOf(parsed) === 'area') {
    const chart = stackedAreaChartFromArticleData(parsed);
    return 'skip' in chart ? chart : (theme) => renderStackedAreaChart(withSource(chart, parsed, baseName), theme);
  }
  if (type === 'stacked-bar') {
    const chart = stackedChartFromArticleData(parsed);
    return 'skip' in chart ? chart : (theme) => renderStackedChart(withSource(chart, parsed, baseName), theme);
  }
  const chart = radarChartFromArticleData(parsed, manifestOf(baseName));
  return 'skip' in chart ? chart : (theme) => renderRadarChart(withSource(chart, parsed, baseName), theme);
}
const TEMPLATE_KINDS = new Set(['bar', 'tile-grid', 'line', 'stacked-bar', 'radar', 'scatter']);

/**
 * Every statistical chart is one of the shared 4:5 types: `<name>.svg` (light) and `<name>-dark.svg`, shown on
 * the site's dark theme. `-mobile.svg` and `-ig.svg` are the same image, so the article's mobile switch and
 * Instagram keep their file names. A chart whose data cannot give its type stops here: there is no other drawing.
 */
function writeTypeChart(baseName: string, type: string, parsed: unknown, provenance: string): string {
  const render = typeRendererOf(baseName, type, parsed);
  if ('skip' in render) throw new Error(`型の画像にできない (${render.skip})`);
  const light = render(CHART_THEMES.light), dark = render(CHART_THEMES.dark);
  const write = (suffix: string, svg: string) => fs.writeFileSync(path.join(DATA_DIR, `${baseName}${suffix}.svg`), provenance + svg, 'utf8');
  write('-dark', dark);
  if (type === 'bar' || type === 'stacked-bar') write('-mobile', light);
  if (type === 'bar') write('-ig', light);
  log(`  [gen] ${baseName}-dark.svg  (型の画像 4:5)`);
  return light;
}

// Default mode: generate SVGs
const chartNames: string[] = [];
const failedCharts: string[] = [];
// Scatter type images need the year, which the article data does not carry: find the year whose
// observed values give exactly the 47 points (R2 app/stats/<key>/values.json, read once per metric).
const R2_FETCH = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;
// The script runs as CJS (no top-level await), so each file is fetched in a child process.
const valuesCache = new Map<string, { areaCode: string; yearCode: string; yearName?: string; value: number | null }[] | null>();
const valuesOf = (key: string) => {
  if (!valuesCache.has(key)) {
    const out = spawnSync(process.execPath, ['-e', 'fetch(process.argv[1]).then(async(r)=>{if(!r.ok)process.exit(1);process.stdout.write(await r.text())}).catch(()=>process.exit(1))',
      `${R2_FETCH}/${statsR2Key(key, "prefecture")}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    let rows = null;
    try { rows = out.status === 0 ? JSON.parse(out.stdout)?.rows ?? null : null; } catch { rows = null; }
    valuesCache.set(key, Array.isArray(rows) ? rows : null);
  }
  return valuesCache.get(key)!;
};
const scatterCharts = new Map<string, ScatterChart | { skip: string }>();
const articleText = fs.existsSync(ARTICLE_MD) ? fs.readFileSync(ARTICLE_MD, 'utf8') : '';
const isMetric = (key: string) => Boolean(getMetricConfig(key));
const articleKeys = [...new Set([...articleText.matchAll(/\/ranking\/([a-z0-9-]+)/g)].map((m) => m[1]))].filter(isMetric);
for (const { file, type, parsed, scatterSource } of jsonMeta) {
  if (type !== 'scatter' || !scatterSource) continue;
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const xKey = text(scatterSource.xKey) || text(scatterSource.base), yKey = text(scatterSource.yKey) || text(scatterSource.pair);
  // Older articles keep { areaName, areaCode, x, y } rows under `data`.
  const points = ((Array.isArray(parsed.points) ? parsed.points : Array.isArray(parsed.data) ? parsed.data : []) as { x?: unknown; y?: unknown; label?: unknown; areaName?: unknown; areaCode?: unknown }[])
    .filter((p) => typeof p.x === 'number' && typeof p.y === 'number')
    .map((p) => {
      // Older data writes 沖縄 for 沖縄県, and a few labels lost a character to bad encoding (佐賀��).
      const name = String(p.label ?? p.areaName ?? '').replace(/�/g, '');
      const code = p.areaCode ? String(p.areaCode).slice(0, 2) : ['', '県', '府', '都'].map((suffix) => prefCodeOf(name + suffix)).find(Boolean) ?? '';
      return { ...p, label: name, code };
    });
  const codes = points.map((p) => `${p.code}000`);
  const sourceKeys = metricKeysInSource(scatterSource, isMetric);
  const metric = (key: string) => (key ? getMetricConfig(key) ?? undefined : undefined);
  // The stored values that reproduce every point prove the axis: the manifest's key first, then any metric it or the article names.
  const resolveAxis = (preferred: string, axis: 'x' | 'y', label: unknown) => {
    const values = points.map((p) => p[axis] as number);
    for (const key of new Set([preferred, ...sourceKeys, ...articleKeys])) {
      const rows = key ? valuesOf(key) : null;
      const hit = rows && matchScatterAxis(values, codes, rows);
      if (hit) return { metric: metric(key) as never, year: hit.year, asWritten: hit.scale !== 1, record: { metricKey: key, year: hit.year, ...(hit.scale === 1 ? {} : { scale: hit.scale }), proof: 'values' } as ChartAxisRecord };
    }
    const year = sourceAxisYear(scatterSource, axis, `${String(label ?? '')} ${text(parsed[`${axis}Unit`])}`);
    return { year, asWritten: true, record: year ? ({ year, proof: 'manifest' } as ChartAxisRecord) : null };
  };
  const known = scatterSource.axes as { x?: ChartAxisRecord; y?: ChartAxisRecord } | undefined;
  const xAxis = resolveAxis(known?.x?.metricKey || xKey, 'x', parsed.xLabel), yAxis = resolveAxis(known?.y?.metricKey || yKey, 'y', parsed.yLabel);
  const excluded = scatterSource.excludedAreas;
  scatterCharts.set(file.replace(/\.json$/, ''), scatterChartFromArticleData({ ...parsed, points }, {
    x: xAxis, y: yAxis,
    prefCodeOf, unitLabel, prefNameOf: (code) => prefNameOf(code),
    excludedCount: Array.isArray(excluded) && text(scatterSource.exclusionReason) ? excluded.length : 0,
    sourceNames: [...sourceKeys.map((key) => text((metric(key) as { source?: { displayName?: unknown } } | undefined)?.source?.displayName)).filter(Boolean), ...sourceNamesOf(scatterSource)],
    colorMetric: metric(sourceKeys[0]) as never,
    bodyNames: prefecturesNamedNear(articleText, file.replace(/\.json$/, ''), points.map((p) => prefNameOf(p.code))),
  }));
  // What was proved goes back into source.json, so the axes stay recorded in one shape however the manifest began.
  if (xAxis.record && yAxis.record) {
    const axes = { x: xAxis.record, y: yAxis.record };
    if (JSON.stringify(known) !== JSON.stringify(axes)) {
      fs.writeFileSync(path.join(DATA_DIR, file.replace(/\.json$/, '.source.json')), `${JSON.stringify({ ...scatterSource, axes }, null, 2)}\n`);
    }
  }
}

for (const { file, type, parsed } of jsonMeta) {
 // 1 つの図が描けなくても記事の残りの図は作り直す。描けない図は今の SVG を残して警告する
 try {
  const baseName = file.replace(/\.json$/, '');
  const svgPath = path.join(DATA_DIR, `${baseName}.svg`);
  let svg;
  const provenance = buildProvenanceLine(file, new Date());
  if (type && TEMPLATE_KINDS.has(type)) {
    svg = writeTypeChart(baseName, type, parsed, provenance);
  } else if (type === 'summary') {
    svg = genFindingsCardSvg(parsed);
  } else if (type) {
    warn(`chart type "${type}" not implemented for ${file} — emitting stub SVG`);
    svg = genStubSvg(type, baseName);
  } else {
    warn(`unknown chart type for ${file} — skipping`);
    continue;
  }
  // 2026-05-25 追加: data-source provenance を SVG 冒頭に embed
  // factual cross-check (article-factual-check.mjs) が SVG 値の出所を trace するために使用。
  // agent 手書きの inline SVG (article.md 内) には provenance がないので、
  // chart 系のチェッカーは「provenance 付き SVG = generator 経由で data から作られた」と信頼可能。
  // 相関 scatter 等 file 名に "--" を含むものは buildProvenanceLine が XML 安全化する
  // (生 "--" を XML コメントに入れると <img> 描画で broken image になる)。
  fs.writeFileSync(svgPath, provenance + svg, 'utf8');
  // 徹底ルール (§1.7): SVG を書いたら必ず source.json もセット出力 (1画像=1設定ファイル)。
  writeChartSourceIfMissing(
    path.join(DATA_DIR, `${baseName}.source.json`),
    file,
    type,
    parsed
  );
  chartNames.push(baseName);
  log(`  [gen] ${baseName}.svg  (${(svg.length / 1024).toFixed(1)} KB)`);

 } catch (error) {
  warn(`${file}: 図を描けない (${error instanceof Error ? error.message : String(error)})。今の SVG を残す`);
  failedCharts.push(file);
 }
}
if (failedCharts.length) warn(`描けなかった図 ${failedCharts.length} 件: ${failedCharts.join(', ')}`);

// Phase 3: placeholder replacement
const replaced = replacePlaceholders(chartNames);
log(`[info] Replaced ${replaced} placeholder(s) in article.md`);

log(`[done] generate: ${chartNames.length} SVG file(s) written`);
