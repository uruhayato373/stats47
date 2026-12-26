#!/usr/bin/env node
/**
 * ブログ記事の【公開前・機械的フロアチェック】(品質判定ではない)。
 *
 * ★ これは「品質を測る」ものではなく「機械的に検出できる欠陥 (床) を弾く」ものである。
 *   - 捕まえる: callout/内部リンク/NG word/factual rank 不一致/truncated 表/source-link 配置/
 *     prose 文字数の床/critic レビュー未通過 など【決定的に判定できる事項】。
 *   - 捕まえられない: 読者価値・冗長性・論理の質・curiosity gap の真正性などの【意味的品質】。
 *     これらは blog-critic (expert/panel review) が別コンテキストで判断する (review.md)。
 *   文字数 (prose) は「薄すぎ」を弾く床であって品質指標ではない。表/markup では稼げない。
 *
 * 1 つでも blocker があれば exit 1。
 *
 * Factual cross-check は `packages/ops/src/blog/lint/article-factual-check.mjs` に切り出し済み (CLI の入口は .claude/scripts/lib/article-factual-check.mjs)。
 * 他 skill (publish-article / draft-from-trend 等) からも同 library が利用可能。
 *
 * Usage:
 *   node .claude/scripts/blog/quality-gate.mjs <slug>
 *
 * exit code:
 *   0 = pass (auto-merge OK)
 *   1 = fail (人間レビュー必要)
 *   2 = file not found
 *
 * 出力 (stdout JSON):
 *   { "pass": true|false, "checks": {...}, "warnings": [...], "blockers": [...] }
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildGroundTruth, checkArticleFactual } from './lint/article-factual-check.mjs';
import { lintConsecutiveCallouts, lintSourceLinkPlacement } from './lint/article-structure-lint.mjs';
import { lintParenNumbers } from './lint/paren-number-lint.mjs';
import { lintStatsTableIds } from './lint/stats-table-id-lint.mjs';
import { lintRelatedLinkNames } from './lint/related-link-lint.mjs';
import { lintFigureCount } from './lint/figure-count-lint.mjs';
import { lintFigureDefinition } from './lint/figure-definition-lint.mjs';
import { lintMetricScope } from './lint/metric-scope-lint.mjs';
import { lintBodyYearSuffix, lintFigureYearMention } from './lint/figure-year-lint.mjs';
import { lintUnregisteredTags } from './lint/blog-tag-lint.mjs';
import { lintInternalLinks, extractInternalLinks, isGoneBlogSlug } from '../../../../apps/web/scripts/lib/internal-link-lint.mjs';
import { inspectChartSourceManifest } from './lint/chart-provenance.mjs';
import { chartSourceShapeErrors } from '../../../svg-builder/src/lint/chart-source-schema.mjs';
import { lintMixedYearTitle } from './lint/title-year-lint.mjs';
import { lintRegionClaims } from './lint/region-claim-lint.mjs';
import { TITLE_PROMISE_WARNING_RULES, lintTitlePromises } from './lint/title-promise-lint.mjs';
import { lintHypernymMetricNames, lintExtremeBaseYear } from './lint/metric-name-lint.mjs';
import { lintBlogContentType } from '../content-types/blog-type-lint.mjs';
import { checkAnalyses } from '../analysis/check-analysis-cycle.mjs';
import { checkArticleNumbers } from '../analysis/article-numbers-core.mjs';
import {
  lintSvgContent,
  lintSvgSize,
  lintResponsiveBarPair,
  lintChoroplethLegend,
  lintFindingsParity,
  lintScatterData,
  lintScatterParity,
  lintScatterQuality,
  lintTileGridQuality,
  lintDarkPair,
  findNonTemplateStatChart,
} from '../../../svg-builder/src/lint/svg-lint.mjs';
import { resolveSlugArticle } from './lib/resolve-article.mjs';
import { loadNonTemplateAllowlist } from './lib/non-template-allowlist.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

/** CLI 本体。元のパスの入口と、直接実行された場合の末尾の両方がここを呼ぶ。引数・出力・終了コードは変えない。 */
export function main() {
const arg = process.argv[2];
if (!arg) {
  console.error('usage: node quality-gate.mjs <slug | path/to/article.md | 記事ディレクトリ>');
  process.exit(1);
}

// arg が .md ファイルパス (contents/blog ドラフト等) ならそのまま検査する。
// それ以外は slug とみなし .local/r2/app/blog/<slug>/ を解決する (CI publish パイプライン用)。
const looksLikePath = arg.endsWith('.md') || /[\\/]/.test(arg); // Windows のパスは \ 区切り
let articlePath;
let dataDir;
let staleStaging = false;
if (looksLikePath) {
  articlePath = path.resolve(arg);
  // 記事ディレクトリを渡されたら article.md を読む (record-critic-findings.mjs と同じ受け方。以前は EISDIR で落ちた)
  if (fs.existsSync(articlePath) && fs.statSync(articlePath).isDirectory()) articlePath = path.join(articlePath, 'article.md');
  dataDir = path.join(path.dirname(articlePath), 'data');
} else {
  // staging に無い slug と、下書きと食い違う古い staging は下書き (contents/blog/<slug>) を読む
  ({ articlePath, staleStaging } = resolveSlugArticle(PROJECT_ROOT, arg));
  dataDir = path.join(path.dirname(articlePath), 'data');
}
const slug = looksLikePath ? path.basename(path.dirname(articlePath)) : arg;
if (isGoneBlogSlug(slug)) {
  console.log(JSON.stringify({ pass: false, checks: { publicationAllowed: false }, warnings: [], blockers: [`公開終了済みのため再公開不可: ${slug} (GONE_BLOG_SLUGS)`] }));
  process.exit(1);
}
if (!fs.existsSync(articlePath)) {
  console.error(`[error] article not found: ${articlePath}`);
  process.exit(2);
}

const content = fs.readFileSync(articlePath, 'utf8');

/** data/*.json (出典 manifest を除く) の数値をファイル名つきで集める。本文の数値の根拠の候補 */
function readDataNumbers(dir) {
  if (!fs.existsSync(dir)) return {};
  const out = {};
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json') || f.endsWith('.source.json')) continue;
    try {
      out[f] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    } catch {
      // 壊れた JSON は系譜の検査が別に止める
    }
  }
  return out;
}

// ============================================================================
// NG パターン (rice-harvest 失敗事例より学習)
// ============================================================================
// agent が機械的に curiosity gap を作ったときに陥りやすいパターン。
// これらの phrase は本質的価値を伴わない sensationalism の典型。
const NG_PATTERNS = [
  // 道具で組み立てた本文が年に桁区切りを付けた (2026-12-26 独自分析の記事)。「2,000年前」「2,000年以上」は年数なので通す
  { pattern: /(?<![\d,])(?:1,9|2,0)\d{2}年(?!前|以上|間|もの|の歴史)/, name: '年の桁区切り (2,018年 → 2018年)' },
  // 数値倍率の sensationalism (X倍格差、X倍差 単独)
  { pattern: /\d+,?\d*\s*倍格差/, name: 'X倍格差 (sensationalism)' },
  {
    pattern: /\d{2,}\s*倍差(?!\s*の|を|は|が|が|・|、)/,
    name: 'X倍差 単独 (sensationalism)',
  },
  // 主観的・扇情的形容
  { pattern: /驚愕の/, name: '驚愕の (扇情的)' },
  { pattern: /衝撃の/, name: '衝撃の (扇情的)' },
  { pattern: /(ヤバい|やばい)/, name: 'ヤバい (口語扇情)' },
  { pattern: /信じられない/, name: '信じられない (扇情的)' },
  { pattern: /最大級/, name: '最大級 (主観的形容、根拠不明)' },
  { pattern: /最大の.*ヤミ/, name: '最大のヤミ (扇情的)' },
  // 単なる事実羅列タイトル化のパターン。名前どおり「N位」で終わり、かつ curiosity gap の要素
  // (blog-quality-standards.md の検出パターン + 対比の「のに」) が無いタイトルだけを止める。
  // 旧実装は「N位」を含む引用符つきタイトルをすべて止めていた (「4位なのに空き家は37位」も) (BLOG-TUTORIAL-GATE-GAPS-01)
  // 引用符の有無は題の中身と関係が無いので、"…" '…' 引用符なしの 3 形すべてに掛ける (BLOG-GATE-RANK-CONTEXT-01)。
  {
    pattern:
      /^title:[ \t]*(?:"(?![^"\n]*(?:なぜ|意外|唯一|真因|vs|VS|逆転|[?？]|倍|→|のに))[^"\n]*\d+位"|'(?![^'\n]*(?:なぜ|意外|唯一|真因|vs|VS|逆転|[?？]|倍|→|のに))[^'\n]*\d+位'|(?!["'])(?![^\n]*(?:なぜ|意外|唯一|真因|vs|VS|逆転|[?？]|倍|→|のに))[^\n]*\d+位)[ \t]*$/m,
    name: 'title 「N位」だけで終わる (curiosity gap 不足)',
  },
  // ランキング図の直後に置く truncated 表 (…/⋯/... で省略した部分複製) は読者価値ゼロ → 禁止 (2026-06-02)。
  // 表は「全件掲載」か「省略」の二択。図と重複する中途半端な抜粋表を作らない。
  {
    pattern: /^\s*\|\s*(…|⋯|\.\.\.)\s*\|/m,
    name: 'truncated 表 (…省略の部分複製表)。表は全件 or 省略にする',
  },
];

// ============================================================================
// 必須要素チェック
// ============================================================================
function countCallouts(text) {
  const matches = text.match(
    /^>\s*\[!(NOTE|WARNING|TIP|IMPORTANT|CAUTION)\]/gm
  );
  return matches ? matches.length : 0;
}

function countInternalLinks(text) {
  return extractInternalLinks(text).length;
}

function countSvgCharts(text) {
  // チャートは ![alt](data/foo.svg) の画像参照で埋め込まれる (インライン <svg> は稀)。
  // 両方を数える (旧実装は画像参照を取りこぼし全記事 0 と誤検出していた)。
  const inline = (text.match(/<svg\s+[^>]*xmlns/g) || []).length;
  const imgRef = (text.match(/!\[[^\]]*\]\([^)]*\.svg\)/g) || []).length;
  return inline + imgRef;
}

// ランキング表 (「順位」/rank 列を持つ表) を検出し、上下非対称かを判定する。
// 標準は「上位5+下位5 の SVG チャート」。表だけ・上下非対称表・truncated 表は不可。
// 5 vs 10 の本数差は gate では判定しない (良記事=top10+bottom10 を誤爆しないため。本数は
// blog-quality-standards.md の基準 + blog-critic の意味判断に委ねる)。
// markdown 表は全面禁止 (2026-06-04)。データは SVG 図、列挙/手順は箇条書きで表現する。
// GFM の表は区切り行 (|---|---|) を必ず 1 行持つので、それを 1 表ブロック = 1 件として数える。
// 「どの表なら OK か」の線引きを消すため、ランキング表/比較表/全件表を区別せず一律ブロックする。
function countMarkdownTables(text) {
  // frontmatter / code fence を除外してから区切り行を数える (誤検出防止)。
  let t = text.replace(/^---[\s\S]*?\n---\n/, '');
  t = t.replace(/```[\s\S]*?```/g, '');
  return (t.match(/^\s*\|[ :|-]+\|\s*$/gm) || []).length;
}

// charCount は「読者が読む地の文 (prose)」のみを数える。
// 表・画像参照・タグ (source-link 等)・リンクURL・見出し/引用記号・コード等の markup は
// 読者価値を伴わない水増し要因なので除外する (2026-06-02: 表で字数を稼ぐ gaming を封じる)。
/** 取り除けなくなるまで繰り返す。1 回の置換だと、入れ子のタグが置換のあとで組み上がって残る (CodeQL の指摘) */
function replaceUntilStable(text, pattern, replacement = '') {
  let previous;
  do {
    previous = text;
    text = text.replace(pattern, replacement);
  } while (text !== previous);
  return text;
}

function getCharCount(text) {
  let t = text.replace(/^---[\s\S]*?\n---\n/, ''); // frontmatter
  t = t.replace(/```[\s\S]*?```/g, ''); // code fence
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ''); // 画像参照
  t = replaceUntilStable(t, /<[^>]+>[\s\S]*?<\/[^>]+>/g); // ペアHTML/カスタムタグ (source-link/affiliate-banner 等)
  t = replaceUntilStable(t, /<[^>]+>/g); // 単独タグ
  t = t
    .split('\n')
    .filter((l) => !/^\s*\|/.test(l)) // 表行
    .join('\n');
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'); // [text](url) → text
  t = t.replace(/^[ \t]*#{1,6}\s+/gm, ''); // 見出し記号
  t = t.replace(/^[ \t]*>\s?/gm, ''); // 引用/callout 記号
  t = t.replace(/[*_`~]/g, ''); // 強調記号
  return t.replace(/\s+/g, '').length; // 空白除いた地の文字数
}

function getH2Count(text) {
  const matches = text.match(/^##\s+\S/gm);
  return matches ? matches.length : 0;
}

// YAML はクォートを要求しないので、引用符の有無で判定しない (2026-07-31 修正)。
// 旧実装は `seoTitle: 製造品出荷額ランキング` を「欠落」と誤報していた。実コーパス 424 記事は
// 全件クォート付きで実害は無かったが、生成モデルが書く frontmatter では普通に起こる形で、
// しかもメッセージが「欠落」なので原因を誤らせる。description 側の判定と揃える。
function hasSeoTitle(text) {
  return /^seoTitle:\s*["']?\S/m.test(text);
}

function hasDescription(text) {
  return /^description:\s*["']?.{50,}/m.test(text);
}

// 出典はページ末尾の DataSourceList が chart source.json から描画する (2026-09-25〜)。
// 本文に手書きの「データ出典」節を書くと表記が記事ごとにばらけ、タクソノミーとも接続されない。
// 計算方法・定義などの説明は「## データについて」節に書く。正典: blog-quality-standards.md「出典」
function hasLegacyDataSourceSection(text) {
  return /^#{2,4}\s*データ出典\s*$/m.test(text);
}

// 出典を導出できる手掛かり (図の source.json か本文の /ranking/ リンク)。どちらも無いと
// DataSourceList が何も出せない。図の source.json 自体の有無は系譜 gate が別に見る。
function hasSourceLineage(text) {
  return /\]\(data\/[^)]+?\.svg/.test(text) || /\]\(\/ranking\/[a-z0-9-]+/.test(text);
}

// 文体チェック (2026-06-08): 本文は ですます調 に統一する (正典: blog-quality-standards.md「文体」)。
// である調 (である。/だ。/だった。/ではない。/だろう。/のだ。 等の plain copula 文末) を検出。
// 注: 地の文のみ対象。callout/引用 (> 行)・見出し・表・コード・タグ・frontmatter は除外
// (注記やデータ出典の体言止め・引用は別文体を許容するため)。plain 動詞終止形 (する。等) は
// 誤検出を避け gate では捕まえない (blog-critic の意味判断に委ねる)。copula である調が 1 つでも
// あれば「ですます調に統一されていない」と決定的に判定できる。
function getProseForTone(text) {
  let t = text.replace(/^---[\s\S]*?\n---\n/, ''); // frontmatter
  t = t.replace(/```[\s\S]*?```/g, ''); // code fence
  t = replaceUntilStable(t, /<[^>]+>[\s\S]*?<\/[^>]+>/g); // ペアタグ
  t = replaceUntilStable(t, /<[^>]+>/g); // 単独タグ
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ''); // 画像
  t = t
    .split('\n')
    .filter((l) => !/^\s*\|/.test(l)) // 表行
    .filter((l) => !/^\s*>/.test(l)) // callout / blockquote
    .filter((l) => !/^\s*#{1,6}\s/.test(l)) // 見出し
    .join('\n');
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'); // リンク→テキスト
  return t;
}
const DEARU_ENDINGS = [
  /である[。、]/g,
  /であった[。、]/g,
  /だった[。、]/g,
  /ではない。/g, // 文末のみ。「ではなく、」「ではない、」等の連用中止は ですます と両立するため除外 (誤検知防止)
  /だろう[。、]/g,
  /のだ[。、]/g,
  /のである[。、]/g,
  /(?<![んでぐ])だ。/g, // 「だ。」終止 (んだ。/口語の ぐだ 等は除外)
];
function countDearuEndings(text) {
  const prose = getProseForTone(text);
  let n = 0;
  const samples = [];
  for (const p of DEARU_ENDINGS) {
    const m = prose.match(p) || [];
    n += m.length;
    if (m.length && samples.length < 4) samples.push(m[0]);
  }
  return { count: n, samples };
}

// ============================================================================
// チェック実行
// ============================================================================
const checks = {
  callouts: countCallouts(content),
  internalLinks: countInternalLinks(content),
  charts: countSvgCharts(content),
  charCount: getCharCount(content),
  h2Count: getH2Count(content),
  hasSeoTitle: hasSeoTitle(content),
  hasDescription: hasDescription(content),
  hasLegacyDataSourceSection: hasLegacyDataSourceSection(content),
  hasSourceLineage: hasSourceLineage(content),
  dearuEndings: countDearuEndings(content).count,
};

const blockers = [];
const warnings = [];
if (staleStaging) {
  warnings.push(`.local/r2/app/blog/${slug} が下書きと違うため、下書き contents/blog/${slug} を検査した (古い写しは消す)`);
}

for (const { pattern, name } of NG_PATTERNS) {
  if (pattern.test(content)) {
    blockers.push(`NG_PATTERN: ${name}`);
  }
}

if (checks.internalLinks < 3) {
  blockers.push(
    `internalLinks < 3 (actual: ${checks.internalLinks}) — PageRank 還流不足`
  );
}
// frontmatter が途中で閉じると published などの行が本文へ落ち、公開の判定から外れて素通りする (2026-12-25 観測)
const frontmatter = content.match(/^---\n[\s\S]*?\n---\n/)?.[0];
if (!frontmatter || /^(title|seoTitle|description|published|publishedAt):/m.test(content.slice(frontmatter.length))) {
  blockers.push('frontmatter が無いか途中で閉じている (title / published などの行が本文に出ている)');
}
if (!checks.hasSeoTitle) {
  blockers.push('seoTitle frontmatter 欠落');
}
if (!checks.hasDescription) {
  blockers.push('description frontmatter 欠落 or 短すぎる (< 50 chars)');
}
if (checks.hasLegacyDataSourceSection) {
  blockers.push(
    '手書きの「データ出典」節 — 出典はページ末尾に chart source.json から自動表示される。節を削除し、' +
      '出典は図の source.json に記録する (計算方法・定義などの説明は「## データについて」節へ)'
  );
}
if (!checks.hasSourceLineage) {
  warnings.push('出典を導出できない (図も /ranking/ リンクも無い) — ページ末尾の「データ出典」が表示されない');
}
if (checks.charCount < 1600) {
  blockers.push(
    `prose charCount < 1600 (actual: ${checks.charCount}) — スタブ (極端に薄い) の床。品質の量的判断は blog-critic に委ねる`
  );
}
if (checks.charCount < 2400) {
  warnings.push(
    `prose charCount < 2400 (actual: ${checks.charCount}) — やや短い (critic の意味判断で可否を決める)`
  );
}
if (checks.charCount > 25000) {
  warnings.push(
    `charCount > 25000 (actual: ${checks.charCount}) — 長すぎる可能性`
  );
}
if (checks.h2Count < 4) {
  blockers.push(`H2 sections < 4 (actual: ${checks.h2Count}) — 構造が浅い`);
}

// 文体: ですます調に統一 (である調 copula 文末を blocker。正典: blog-quality-standards.md「文体」)。
if (checks.dearuEndings > 0) {
  const { samples } = countDearuEndings(content);
  blockers.push(
    `である調 文末 ${checks.dearuEndings} 箇所 [${samples.join(',')}] — 本文は ですます調 に統一する ` +
      `(である。→です。/ だった。→でした。/ ではない。→ではありません。/ だろう。→でしょう。)。callout・引用は対象外`
  );
}

if (checks.charts === 0) {
  warnings.push('チャート (SVG) 0 個 — visual 弱い');
}
// callout 連続配置チェック (2026-09-07 追加、article-structure-lint.mjs に集約)。
// 数を満たすために NOTE/WARNING/TIP を固めると本文より注記が目立つため、公開前に止める。
const calloutLayoutLint = lintConsecutiveCallouts(content);
checks.adjacentCalloutClusters = calloutLayoutLint.stats.adjacentCalloutClusters;
checks.adjacentCalloutPairs = calloutLayoutLint.stats.adjacentCalloutPairs;
checks.maxConsecutiveCallouts = calloutLayoutLint.stats.maxConsecutiveCallouts;
blockers.push(...calloutLayoutLint.blockers);

// 図あたり prose 字数 (厚みの担保 ★2026-06-06)。「SVG はあるが文章が薄い」を決定的に弾く。
// 実測: 良記事 ~600字/図 (各図の後に 3-4 段落の解釈) vs 薄い記事 ~280字/図 (図の後 1-2 文で次の図)。
// 総 prose 床だけでは「図を増やして 1 図 1-2 文」を弾けないため、図あたり字数を床にする。
// 副次効果: 図を増やすほど分母が増え prose 要求も増える → まとめ findings 図/装飾 SVG での水増しが不能。
// チャート 0 の記事には適用しない (表禁止チェック・チャート0 warning が別途カバー)。
// 正典: .claude/rules/blog-quality-standards.md「図あたり prose 字数の床」。
if (checks.charts >= 1) {
  const prosePerChart = Math.round(checks.charCount / checks.charts);
  checks.prosePerChart = prosePerChart;
  if (prosePerChart < 350) {
    blockers.push(
      `prose/図 = ${prosePerChart}字 (charts: ${checks.charts}, prose: ${checks.charCount}) < 350 — ` +
        `図を貼って解説が薄い。各図の直後に「なぜ上位/下位か」の解釈段落を足す (良記事は ~600字/図)。図を減らすのも可`
    );
  } else if (prosePerChart < 550) {
    warnings.push(
      `prose/図 = ${prosePerChart}字 (charts: ${checks.charts}) < 550 — 図あたりの解説がやや薄い (良記事は ~600字/図、critic の意味判断で可否)`
    );
  }
}

// source-link 配置チェック (2026-05-28 追加、article-structure-lint.mjs に切り出し)
// 2026-07-24: 重複カード / 連続配置 / 図の無い節への配置 / 末尾集約 を blocker 化。
// カードの羅列は「どのリンクがどの図に対応するか」を失わせ、読者には無関係なリンクに見える。
const sourceLinkLint = lintSourceLinkPlacement(content);
checks.rankingSourceLinks = sourceLinkLint.stats.rankingSourceLinks;
checks.tailRankingLinks = sourceLinkLint.stats.tailRankingLinks;
checks.dupRankingLinks = sourceLinkLint.stats.dupRankingLinks;
checks.adjacentClusters = sourceLinkLint.stats.adjacentClusters;
checks.noFigureSectionLinks = sourceLinkLint.stats.noFigureSectionLinks;
blockers.push(...sourceLinkLint.blockers);
warnings.push(...sourceLinkLint.warnings);

// コンテンツの 4 型 (2026-11-06 追加、正典 content-type-standards.md)。型の決まらない記事は公開しない。
const contentTypeLint = lintBlogContentType(PROJECT_ROOT, slug, articlePath);
checks.contentType = contentTypeLint.type;
blockers.push(...contentTypeLint.blockers);

// 問いの分析の工程 (正典 manage-issue-ledger)。問いに答える記事は視点と根拠が揃うまで公開しない
blockers.push(...checkAnalyses(slug).errors);

// 括弧内数値挿入 (2026-07-31 追加、paren-number-lint.mjs)
// 「都道府県名の直後に括弧で値・順位を入れない」= blog-quality-standards.md「数値の書き方」。
// 括弧内の数値は factual-check が照合対象から外すため (主指標か別指標かを機械が判別できない)、
// 括弧に入れた瞬間に検証されなくなる。散文へ開けば照合対象に入る。
// 既存負債は公開済み 424 記事の 79.5% だが、gate がかかるのは「これから公開する記事」なので
// 既存は brushup で順次是正される (是正キューが blocker として拾う)。
const parenLint = lintParenNumbers(content);
checks.parenNumbers = parenLint.hits.length;
blockers.push(...parenLint.blockers);

// 統計表 ID の照合 (2026-10-07 追加、stats-table-id-lint.mjs)
// 本文の statsDataId を e-Stat のメタ情報の控え (getMetaInfo) と照らし、存在しない ID・
// 控えに無い ID・近くに書いた統計名との食い違いを止める。critic の目視でしか見つからなかった
// 取り違え (賃金構造基本統計調査の表に「県民所得統計」と書いた等) の再発防止。
const statsTableLint = lintStatsTableIds(content);
checks.statsTableIdIssues = statsTableLint.hits.length;
blockers.push(...statsTableLint.blockers);

// 関連記事の紹介の表示名 (2026-11-14 追加、related-link-lint.mjs、BLOG-REVISE-PATTERNS-01)
// `[表示名](/blog/<slug>)` が、リンク先の現在の題と語を 1 つも共有しない、または書き直しで変えた旧題のまま。
// 同時に書き直した姉妹記事への古い紹介が critic の目視でしか見つからなかった。公開済み 294 本で 0 件。
const relatedLinkLint = lintRelatedLinkNames(content);
checks.relatedLinkNameIssues = relatedLinkLint.hits.length;
blockers.push(...relatedLinkLint.blockers);

// 内部リンクの実在チェック (2026-07-24 追加、internal-link-lint.mjs)
// 実在しない ranking key は HTTP 200 + 「ランキングが見つかりません」の soft 404 を返すため、
// ステータス監視では捕まらない。repo 内の key 集合と突合して公開前に弾く。
const linkLint = lintInternalLinks(content);
checks.internalLinksUnique = linkLint.stats.internalLinksUnique;
checks.internalLinksBroken = linkLint.stats.internalLinksBroken;
blockers.push(...linkLint.blockers);
warnings.push(...linkLint.warnings);

// タグ台帳の実在 (2026-10-23 追加、blog-tag-lint.mjs)。公開の段 (export-blog-snapshot) は未登録タグで落ちるので、
// gate でも同じ台帳と照らして push 前に止める (BLOG-TAG-GATE-01)。
const tagLint = lintUnregisteredTags(content);
checks.unregisteredTags = tagLint.unregistered.length;
blockers.push(...tagLint.blockers);

// markdown 表の全面禁止 (2026-06-04): データは SVG 図、列挙/手順は箇条書きで表現する。
// 旧「チャート0 / 上下非対称 / truncated 表」の個別判定は「表禁止」に包含されるため廃止。
const markdownTables = countMarkdownTables(content);
checks.markdownTables = markdownTables;
if (markdownTables > 0) {
  blockers.push(
    `markdown 表 ${markdownTables} 件 — 記事に表は禁止。データは SVG 図 (上位5+下位5 等)、列挙/手順は箇条書きにすること`
  );
}

// 表現の正典統一 (2026-06-02 追加): chart-placeholder 未描画 / インライン svg / 記事内関連セクション禁止。
// チャートは「生成画像 ![](data/*.svg)」に統一。関連ランキング/関連記事はページ側コンポーネントが正典。
checks.chartPlaceholder = /<chart-placeholder/.test(content);
// 手順解説の記事はコード例に <svg> を書く。コードブロックとインラインコードの中は描画されないので数えない
// (BLOG-TUTORIAL-GATE-GAPS-01: 検出を避けるために <svg{...rootProps}> のような不自然な書き方をさせていた)
checks.inlineSvg = /<svg[\s>]/.test(content.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, ''));
checks.inArticleRelated = /^#{2,3}\s*関連(ランキング|記事)/m.test(content);
if (checks.chartPlaceholder) {
  blockers.push(
    'chart-placeholder (未描画) — 生成画像 SVG ![](data/*.svg) に置換すること'
  );
}
if (checks.inlineSvg) {
  blockers.push(
    'インライン <svg> — チャートは生成画像 ![](data/*.svg) に統一 (インライン svg 禁止)'
  );
}
if (checks.inArticleRelated) {
  blockers.push(
    '記事内『関連ランキング/関連記事』セクション — ページ側コンポーネント (ContentNavigation の「この記事のデータを確かめる」「関連記事」) が正典。記事 markdown からは削除'
  );
}

// Factual cross-check (2026-05-25 追加、article-factual-check.mjs に切り出し済)
const factual = checkArticleFactual(content, dataDir);
checks.groundTruthPrefCount = factual.groundTruthPrefCount;
checks.isPerCapitaArticle = factual.isPerCapitaArticle;
blockers.push(...factual.blockers);
warnings.push(...factual.warnings);

// 問いへの回答 (archetype Q) は全国の値・派生の比が多く、県名と順位の照合が効かない。
// 本文の数値はすべて data/*.json (図のデータか appendix-supporting-values.json の補助値) に根拠を置く (2026-11-09)。
if (/^archetype:\s*Q\s*$/m.test(content.split(/\n---\n/)[0] ?? '')) {
  const numbers = checkArticleNumbers(content, readDataNumbers(dataDir));
  checks.articleNumbers = { total: numbers.total, unmatched: numbers.unmatched.length };
  if (numbers.unmatched.length > 0) {
    const sample = numbers.unmatched.slice(0, 8).map((u) => `${u.text}「${u.context}」`).join(' / ');
    blockers.push(
      `本文の数値 ${numbers.unmatched.length} 件が data/*.json に無い (archetype Q)。比・増減率・差・外部の値は data/appendix-supporting-values.json に式と出典つきで置く: ${sample}`
    );
  }
}

// 地方のくくりと題の約束 (2026-11-04 追加)。critic の指摘の型 region・title-promise のうち機械で判定できる形。
// 規則ごとの実測は各 lint の冒頭に書いた。
const claimTruth = buildGroundTruth(dataDir);
const regionClaims = lintRegionClaims(content, claimTruth);
checks.regionClaims = regionClaims.length;
blockers.push(...regionClaims.map((f) => `地方のくくり (${f.rule}): ${f.text}`));
const titlePromises = lintTitlePromises(content, claimTruth);
checks.titlePromises = titlePromises.length;
for (const f of titlePromises) {
  (TITLE_PROMISE_WARNING_RULES.has(f.rule) ? warnings : blockers).push(`題の約束 (${f.rule}): ${f.text}`);
}

// fail-closed: rank 主張があるのに ground truth (data/*.json) が無い記事は「検証不能」= blocker。
// (2026-06-08 追加) cron 自動生成ドラフトが data 無しで rank を捏造 → factual-check は gt 空だと
// skip するため素通りしていた穴を塞ぐ。「N位」を 2 件以上含むのに groundTruthPrefCount===0 なら、
// 数値が一切検証できない状態での公開を止める。data/*.json を生成して再検証すること。
// rank 主張の無い解説記事 (guide 等) は対象外 (rankClaimCount < 2 でスルー)。
const rankClaimCount = (
  getProseForTone(content).match(/(?<![・、と\d])\d+\s*位/g) || []
).length;
checks.rankClaimCount = rankClaimCount;
if (rankClaimCount >= 2 && checks.groundTruthPrefCount === 0) {
  blockers.push(
    `rank 主張 ${rankClaimCount} 件あるが data/*.json (ground truth) が無く検証不能 — ` +
      `数値捏造リスク。/page-data-batch か R2 values から data を生成し factual-check を通すこと`
  );
}

// SVGデータ系譜 gate (2026-06-20 追加・再発防止): 各 data/*.svg は data/<name>.json (再生成用) +
// .source.json (出典manifest) の3点セットが必須 (blog-data-schema.md §1.5)。SVG だけ残って元データが
// 消えると再生成・出典追跡が不能になる事故 (棚卸しで 612枚中 56% が元データ消失) の再発防止。
// blocker (徹底・2026-06-20 昇格): generator (generate-article-charts) が SVG とセットで source.json を必ず
// 出力するため新規記事は通る。既存負債を再公開する記事は復元 (backfill/ssot-restore) してから公開すること。
const svgRefs = [
  ...new Set(
    [...content.matchAll(/\]\(data\/([^)]+)\.svg\)/g)].map((m) => m[1])
  ),
];

// 参照 SVG の実在 gate (2026-07-31 追加): article.md が `![](data/x.svg)` と書いているのに
// ファイルが無ければ本番で画像切れになる。系譜 gate は .json/.source.json しか見ておらず、
// SVG 本体の欠落は誰も検査していなかった (実測: 公開済み 424 記事中 3 記事 / 8 枚が画像切れ)。
const missingSvgFiles = svgRefs.filter(
  (base) => !fs.existsSync(path.join(dataDir, `${base}.svg`))
);
checks.missingSvgFiles = missingSvgFiles.length;
if (missingSvgFiles.length > 0) {
  blockers.push(
    `参照 SVG が存在しない ${missingSvgFiles.length}/${svgRefs.length} 件: ` +
      `${missingSvgFiles.slice(0, 3).join(', ')}${missingSvgFiles.length > 3 ? ' 他' : ''} — ` +
      `本番で画像切れになる。generate-article-charts を通すか本文の参照を外すこと`
  );
}

// 横長2列ランキングは mobile 本文用の縦長バリアントを必須にする。
// 960px canvas を390pxへ縮小すると13pxラベルが約5pxになり、表示されても読めない。
const responsiveChartErrors = [];
for (const base of svgRefs) {
  const desktopPath = path.join(dataDir, `${base}.svg`);
  if (!fs.existsSync(desktopPath)) continue;
  const desktopSvg = fs.readFileSync(desktopPath, 'utf8');
  const mobilePath = path.join(dataDir, `${base}-mobile.svg`);
  const mobileSvg = fs.existsSync(mobilePath)
    ? fs.readFileSync(mobilePath, 'utf8')
    : null;
  const result = lintResponsiveBarPair(`${base}.svg`, desktopSvg, mobileSvg);
  responsiveChartErrors.push(...result.errors);
  // 型の画像 (ランキング・地図) は暗い表示用の -dark.svg と 1 組
  const darkPath = path.join(dataDir, `${base}-dark.svg`);
  const darkSvg = fs.existsSync(darkPath) ? fs.readFileSync(darkPath, 'utf8') : null;
  responsiveChartErrors.push(...lintDarkPair(`${base}.svg`, desktopSvg, darkSvg).errors);
}
checks.responsiveChartErrors = responsiveChartErrors.length;
if (responsiveChartErrors.length > 0) {
  blockers.push(
    `モバイル可読性違反 ${responsiveChartErrors.length} 件: ` +
      `${responsiveChartErrors.slice(0, 2).join(' / ')}${responsiveChartErrors.length > 2 ? ' 他' : ''}`
  );
}

// SVG basename の型判別可能性 gate (2026-07-31 追加): `chart-1` / `inline-chart-2` のような
// 無意味名は blog-svg-chart-standards.md §4 が明確に禁止している。型 (bar/map/line/…) を
// 名前から判定できないと再生成もサイズ検査もディスパッチできない (実測: 公開済み 19 枚)。
// suffix 規約 (-ranking/-map/…) 全体の遵守は既存負債 14.9% のため gate にしない。
const MEANINGLESS_BASENAME_RE = /(?:^|-)(?:inline-)?chart-?\d+$/i;
const meaninglessNames = svgRefs.filter((base) =>
  MEANINGLESS_BASENAME_RE.test(base)
);
checks.meaninglessSvgNames = meaninglessNames.length;
if (meaninglessNames.length > 0) {
  blockers.push(
    `型を判別できない SVG 名 ${meaninglessNames.length} 件: ${meaninglessNames.join(', ')} — ` +
      `blog-svg-chart-standards.md §4 の canonical 命名 (*-ranking / *-map / *-scatter / ` +
      `*-timeseries / *-stacked / *-summary-findings) に沿った名前にすること`
  );
}

const lineageMissing = [];
for (const base of svgRefs) {
  const hasJson = fs.existsSync(path.join(dataDir, `${base}.json`));
  const hasSource = fs.existsSync(path.join(dataDir, `${base}.source.json`));
  if (!hasJson || !hasSource) {
    const miss = [!hasJson && 'json', !hasSource && 'source.json']
      .filter(Boolean)
      .join('+');
    lineageMissing.push(`${base}.svg (${miss}欠落)`);
  }
}
checks.svgLineageMissing = lineageMissing.length;
if (lineageMissing.length > 0) {
  blockers.push(
    `SVGデータ系譜の欠落 ${lineageMissing.length}/${svgRefs.length} 件: ` +
      `${lineageMissing.slice(0, 3).join(', ')}${lineageMissing.length > 3 ? ' 他' : ''} — ` +
      `各 SVG は .json + .source.json の3点セット必須 (§1.5/§1.7)。` +
      `generator(generate-article-charts)を通すか SSOTから復元(backfill-source/regenerate-*)して揃えること`
  );
}

// SVG サイズ統一 gate (2026-06-21 追加・再発防止): 各 data/*.svg の viewBox 幅がカタログの
// 正規サイズ (blog-svg-chart-standards.md §5) に一致するか検査。統一済み (ranking 960/680・
// tilemap 600・findings 960) は blocker / 未統一 (scatter/line/stacked) は warning。
// 新規記事・校正で非正規サイズ SVG が混入するのを公開前に止める。
// 併せて SVG 本体の構造 lint (lintSvgContent) もここで回す (2026-07-31 配線)。
// viewBox/width/height/閉じタグの欠落 = 描画が壊れる、<text> の "undefined"/NaN/[object Object]
// = 生成器がテンプレート値を解決できていない、を error として弾く。従来 audit-chart-quality
// (バッチ) と generate-article-charts (--validate) にしか配線されておらず、公開前 gate は
// これを見ていなかった。実測影響は公開済み 424 記事中 1 記事 (0.2%) で安全に blocker 化できる。
// dark mode 非対応 / theme 色 inline の 2 つは warning のまま (140 枚該当・再生成で解消)。
const sizeBlockers = [];
const sizeWarnings = [];
const contentErrors = [];
const contentWarnings = [];
const legacyCharts = [];
for (const base of svgRefs) {
  const svgFile = path.join(dataDir, `${base}.svg`);
  if (!fs.existsSync(svgFile)) continue; // 欠落は実在 gate が別途捕捉
  const svg = fs.readFileSync(svgFile, 'utf8');
  if (findNonTemplateStatChart(`${base}.svg`, svg)) legacyCharts.push(`${base}.svg`);
  const { errors, warnings } = lintSvgSize(`${base}.svg`, svg);
  sizeBlockers.push(...errors);
  sizeWarnings.push(...warnings);
  const structural = lintSvgContent(svg, `${base}.svg`);
  contentErrors.push(...structural.errors.map((e) => `${base}.svg: ${e}`));
  contentWarnings.push(...structural.warnings.map((w) => `${base}.svg: ${w}`));
}
// 型から外れた図は公開前に止める (CHART-TYPE-ROLLOUT-01 ③)。公開中の旧形式の図は一覧 (blog.non-template-charts、
// 縮小専用) に固定した記事だけが通る。新しい図・新しい記事は型で作り直さないと通らない。
checks.nonTemplateCharts = legacyCharts.length;
const nonTemplateAllowed = loadNonTemplateAllowlist(PROJECT_ROOT);
const legacyNew = legacyCharts.filter((f) => !nonTemplateAllowed.has(`${slug}/${f.replace(/\.svg$/, '')}`));
if (legacyNew.length > 0) {
  blockers.push(
    `型から作られていない統計の図 ${legacyNew.length} 件: ${legacyNew.slice(0, 3).join(', ')}` +
      `${legacyNew.length > 3 ? ' 他' : ''} — generate-article-charts で型から作り直す (旧形式の一覧 blog.non-template-charts は増やさない)`
  );
} else if (legacyCharts.length > 0) {
  warnings.push(`型から作られていない統計の図 ${legacyCharts.length} 件 (一覧に固定された旧形式): ${legacyCharts.slice(0, 3).join(', ')} — 作り直したら一覧から外す`);
}
checks.svgContentErrors = contentErrors.length;
if (contentErrors.length > 0) {
  blockers.push(
    `SVG 構造エラー ${contentErrors.length} 件: ` +
      `${contentErrors.slice(0, 2).join(' / ')}${contentErrors.length > 2 ? ' 他' : ''}`
  );
}
if (contentWarnings.length > 0) {
  warnings.push(
    `SVG 品質 warning ${contentWarnings.length} 件: ` +
      `${contentWarnings.slice(0, 2).join(' / ')}${contentWarnings.length > 2 ? ' 他' : ''}`
  );
}
checks.svgSizeViolations = sizeBlockers.length + sizeWarnings.length;
if (sizeBlockers.length > 0) {
  blockers.push(
    `SVG 非正規サイズ ${sizeBlockers.length} 件 (アスペクト比統一): ` +
      `${sizeBlockers.slice(0, 2).join(' / ')}${sizeBlockers.length > 2 ? ' 他' : ''}`
  );
}

// SVG × json ペア gate (2026-07-13 追加・再発防止): ①choropleth 凡例の意味的ラベル
// (安全/危険 等) が json の legendLabels 明示なしに焼き込まれていないか ②findings カードの
// json heading/text が SVG に全て描画されているか (renderer の heading 脱落バグの再発防止)。
const pairBlockers = [];
const articleCharts = []; // 本文が参照する図の data JSON (下の本文×図の照合で使う)
for (const base of svgRefs) {
  const svgFile = path.join(dataDir, `${base}.svg`);
  const jsonFile = path.join(dataDir, `${base}.json`);
  const sourceFile = path.join(dataDir, `${base}.source.json`);
  if (!fs.existsSync(svgFile) || !fs.existsSync(jsonFile)) continue; // 欠落は lineage gate が捕捉
  let jsonData;
  try {
    jsonData = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  } catch (error) {
    pairBlockers.push(
      `${base}.json を解析できない: ${error instanceof Error ? error.message : String(error)}`
    );
    continue;
  }
  let sourceData;
  if (fs.existsSync(sourceFile)) {
    try {
      sourceData = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
      const sourceInspection = inspectChartSourceManifest(sourceData);
      if (sourceInspection.verdict === 'invalid') {
        pairBlockers.push(
          `${base}.source.json は再取得不能: ${sourceInspection.detail}`
        );
      }
      // generatedBy の /tmp は過去の負債 (週次の audit-chart-axes が数える)。改稿の公開は止めない。
      // 送り箱 (contents/blog/) と他の一時領域は 2026-11-09 から止める (公開後の片付けで指す先が消える)
      const isOldTmpPath = String(sourceData?.generatedBy ?? '').startsWith('/tmp/');
      for (const problem of chartSourceShapeErrors(sourceData).filter((p) => !(isOldTmpPath && p.includes('generatedBy')))) {
        pairBlockers.push(`${base}.source.json の形が違う: ${problem}`);
      }
    } catch (error) {
      pairBlockers.push(
        `${base}.source.json を解析できない: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
  articleCharts.push({ base, json: jsonData, source: sourceData });
  const svg = fs.readFileSync(svgFile, 'utf8');
  pairBlockers.push(
    ...lintChoroplethLegend(`${base}.svg`, svg, jsonData).errors
  );
  pairBlockers.push(...lintFindingsParity(`${base}.svg`, svg, jsonData).errors);
  pairBlockers.push(
    ...lintScatterData(`${base}.svg`, jsonData, sourceData).errors
  );
  pairBlockers.push(...lintScatterParity(`${base}.svg`, svg, jsonData).errors);
  pairBlockers.push(...lintScatterQuality(`${base}.svg`, svg, jsonData).errors);
  // タイルマップの品質不変量 (キャンバス比・透過背景・テーマ非依存・凡例位置)
  pairBlockers.push(
    ...lintTileGridQuality(`${base}.svg`, svg, jsonData).errors
  );
}
checks.svgPairViolations = pairBlockers.length;
if (pairBlockers.length > 0) {
  blockers.push(
    `SVG×json ペア検査 ${pairBlockers.length} 件: ` +
      `${pairBlockers.slice(0, 2).join(' / ')}${pairBlockers.length > 2 ? ' 他' : ''}`
  );
}

// 本文×図の data JSON 照合 (2026-10-26 追加、warning のみ)。critic の目視でしか見つからなかった 3 つの誤り。
// 公開済み 609 + 送り箱 11 記事の実測: 年の混在 13 件 (公開済み 11・送り箱 2) / 呼び名 0 件 / 基準年 0 件。
// 年の混在は正当な並べ方も含むため blocker にしない (BLOG-SEOTITLE-MIXED-YEAR-01 / BLOG-METRIC-NAME-GATE-01)。
const mixedYear = lintMixedYearTitle(content, articleCharts);
checks.mixedYearTitle = mixedYear.warnings.length;
warnings.push(...mixedYear.warnings);
// 図の年と節の本文の年 (2026-11-14 追加、figure-year-lint.mjs、BLOG-REVISE-PATTERNS-01)。
// 本文が語る年と貼った図の年が 1 つも重ならず、年の違いの断りも無い節は blocker (公開済み 294 本で 0 件)。
const figureYear = lintFigureYearMention(content, articleCharts);
checks.figureYearMismatch = figureYear.hits.length;
blockers.push(...figureYear.blockers);
// 図は「2024年」・本文は「2024年度」の食い違い (2026-12-17 追加、YEARFORMAT-REFLECT-01)。公開中に残りがあるので warning
const yearSuffix = lintBodyYearSuffix(content, articleCharts);
checks.yearSuffixMismatch = yearSuffix.hits.length;
warnings.push(...yearSuffix.warnings);
// 図の年の書き方 (年・年度) と出典が指標の定義と違う (2026-12-26 追加、figure-definition-lint.mjs)。上の検査は図を正とするので別に見る
const figureDefinition = lintFigureDefinition(articleCharts);
checks.figureDefinition = figureDefinition.hits.length;
blockers.push(...figureDefinition.blockers);
// 県庁所在市の世帯の値・県の会計だけの値を、県全体や市町村込みの値として書いていないか (2026-12-26 追加)
const metricScope = lintMetricScope(content, articleCharts);
blockers.push(...metricScope.blockers);
warnings.push(...metricScope.warnings);
// 図に出ていない件数の代替テキストと、同じ値の県に違う順位を付けた文 (2026-12-26 追加、figure-count-lint.mjs)
const figureCount = lintFigureCount(content, (file) => {
  const target = path.join(path.dirname(articlePath), file);
  return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
});
checks.figureCount = figureCount.blockers.length;
blockers.push(...figureCount.blockers);
const hypernym = lintHypernymMetricNames(content, articleCharts);
checks.hypernymMetricNames = hypernym.warnings.length;
warnings.push(...hypernym.warnings);
const extremeBase = lintExtremeBaseYear(content, articleCharts);
checks.extremeBaseYear = extremeBase.warnings.length;
warnings.push(...extremeBase.warnings);

if (sizeWarnings.length > 0) {
  warnings.push(
    `SVG 非正規サイズ ${sizeWarnings.length} 件 (未統一カタログ): ` +
      `${sizeWarnings.slice(0, 2).join(' / ')}${sizeWarnings.length > 2 ? ' 他' : ''}`
  );
}

// ============================================================================
// critic レビュー必須 (公開記事は「別 agent の意味レビュー」を経ること) ★再発防止
// ============================================================================
// 2026-06-02: 「書いた本人が自己採点して機械 gate だけ通す → 意味的に無価値な要素
// (例: 図と重複する truncated 表) が公開される」という事故の再発防止。
// このゲートはあくまで【機械的フロアチェック】であり品質判定ではない。意味的品質
// (冗長・図表重複・読者価値・curiosity gap の真正性) は blog-critic (expert/panel
// review) が別コンテキストで判断する。published:true の記事は blog-critic が書いた
// review.md (verdict: PASS) を必須とし、自己採点での公開を構造的に不可能にする。
// 公開判定: 新記事は `published: true`、旧記事は `publishedAt: <実日付>` のみ (published 行なし)。
// どちらも「公開」とみなし critic ゲートの対象にする (旧スタイルの素通りを防ぐ)。
// ドラフトは publishedAt: 未定 / published: false で除外される。
const explicitFalse = /^published:\s*false\s*$/m.test(content);
const isPublished =
  !explicitFalse &&
  (/^published:\s*true\s*$/m.test(content) ||
    /^publishedAt:\s*\d{4}-\d{2}-\d{2}\s*$/m.test(content));
const reviewPath = path.join(path.dirname(articlePath), 'review.md');
let hasCriticPass = false;
if (fs.existsSync(reviewPath)) {
  const rv = fs.readFileSync(reviewPath, 'utf8');
  // verdict: PASS かつ実体のある review (短いダミーを弾く)
  hasCriticPass =
    /^verdict:\s*PASS\b/im.test(rv) && rv.replace(/\s+/g, '').length > 200;
}
checks.published = isPublished;
checks.criticReviewed = hasCriticPass;

// ============================================================================
// 背景: 送り箱の記事に、サムネイル背景の原本が git にあるか ★push 前に止める
// ============================================================================
// 背景の無い記事は公開時に skip され、push 後まで気付けない (2026-10-07、22 記事中 5 記事)。判定は公開時と同じ
// 規則 (apps/web/scripts/lib/blog-background-status.ts) を TS の CLI で呼ぶ。CLI を実行できないときは warning。
const isOutboxDraft = /(?:^|\/)contents\/blog\//.test(articlePath.split(path.sep).join('/'));
if (isPublished && isOutboxDraft) {
  // Windows の npx は npx.cmd で spawnSync から起動できず、背景の無い記事が警告だけで通っていた。node に tsx を読ませる
  const run = spawnSync(
    process.execPath,
    ['--import', 'tsx', path.join(PROJECT_ROOT, 'apps/web/scripts/check-blog-background.ts'), '--article', articlePath],
    { cwd: PROJECT_ROOT, encoding: 'utf8', timeout: 120_000 }
  );
  let status = null;
  try {
    status = JSON.parse((run.stdout || '').trim().split('\n').pop() || 'null');
  } catch {
    status = null;
  }
  checks.background = status?.kind ?? 'unchecked';
  if (status?.ok === false) {
    blockers.push(`背景: ${status.message}`);
  } else if (status?.ok !== true) {
    warnings.push(`背景: ${status?.message ?? '背景の検査を実行できませんでした'}`);
  }
}
if (isPublished && !hasCriticPass) {
  blockers.push(
    'critic レビュー未通過: 公開記事は blog-critic の review.md (verdict: PASS, 実体200字以上) が必須。' +
      '自分が書いた記事を自分で採点して公開してはならない (別 agent の意味レビューを通すこと)'
  );
}

const result = {
  slug,
  pass: blockers.length === 0,
  checks,
  warnings,
  blockers,
};

console.log(JSON.stringify(result, null, 2));
process.exit(blockers.length === 0 ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
