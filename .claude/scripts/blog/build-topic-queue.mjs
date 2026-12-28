#!/usr/bin/env node
/**
 * build-topic-queue.mjs — 新規ブログ記事「次に何を書くか」の状態付きキューを構築/更新する。
 *
 * remediation-queue (既存記事の是正) の姉妹スクリプト。是正ではなく **新規記事のネタ選定** が責務。
 * 正典: .claude/agents/blog-seo-strategist.md §戦略コンテキスト / 型定義: .claude/rules/blog-quality-standards.md
 *
 * スコア (エフェメラル計算 → 状態付きキュー JSON。永続 DB は作らない):
 *   combined = 0.35*queryGap + 0.25*seasonality + 0.20*surprise + 0.20*competitionGap
 *   - queryGap:       GSC pages.csv の /ranking/<key> imp (専用ブログ記事が無いもの) → norm(log(imp))
 *                     F/G 型は /areas/<code> imp を県別関心の proxy に使う
 *   - seasonality:    data/seasonality-table.json (品目×月)。今月or来月に需要の山があれば 1
 *   - surprise (B型): |r| × カテゴリ距離 (跨ぎ=1 / 同一=0.3)。同語幹ペア (消費量vs支出額等) は除外
 *   - competitionGap: F/G (決算カード/migration-flow)=1.0 / B=0.8 / D2=0.6 / A=0.5
 *
 * lane:
 *   - must-write:   queryGap の生 imp >= MUST_WRITE_IMP (検索需要実証済)
 *   - opportunity:  それ以外
 *   - source=correlation (2 指標の相関の組) は must-write にせず、全候補の最後に並べる (根拠は下の DEFERRED_SOURCES)
 *
 * 真実源: data/blog/topic-queue.json (git tracked、status を upsert で保持)
 *
 * Usage:
 *   node .claude/scripts/blog/build-topic-queue.mjs                       # 構築/更新
 *   node .claude/scripts/blog/build-topic-queue.mjs --week 2026-W26       # GSC 週指定
 *   node .claude/scripts/blog/build-topic-queue.mjs --corr-limit 60       # B型の per-key 相関 fetch 上限
 *   node .claude/scripts/blog/build-topic-queue.mjs --min-gap-imp 20      # gsc-gap 候補の imp 下限 (既定 50)
 *   node .claude/scripts/blog/build-topic-queue.mjs --max-pending A=120,D2=80  # 型ごとの pending 上限を上書き
 *   node .claude/scripts/blog/build-topic-queue.mjs --next 5              # pending 上位 N を JSONL で
 *   node .claude/scripts/blog/build-topic-queue.mjs --add-pending <topicKey> --title <題案> --archetype <型> --reason <理由> [--label <名>] [--metric a,b]
 *       手で企画を足す正規の入口 (source "manual"。作り直しでも消えない)
 *   node .claude/scripts/blog/build-topic-queue.mjs --mark-in-progress <topicKey>
 *   node .claude/scripts/blog/build-topic-queue.mjs --mark-done <topicKey> --slug <slug>
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { addManualEntry, buildManualEntry, manualPendingToKeep } from "../../../packages/ops/src/blog/lib/topic-queue-manual-core.mjs";
import {
  correlationTitle,
  parseMetricConfigSource,
  spuriousReasons,
} from "../../../packages/ops/src/blog/lib/topic-queue-spurious-core.mjs";
import { R2_PUBLIC_BASE_URL } from "../../../packages/types/mirror/site-config.cjs";
import { rankingR2Key } from "../../../packages/r2-storage/mirror/r2-keys.mjs";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..", "..", "..");

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const QUEUE_PATH = path.join(PROJECT_ROOT, `${datasetDir("blog.operations")}/topic-queue.json`);
const SEASONALITY_PATH = path.join(__dirname, "data", "seasonality-table.json");
const METRICS_DIR = path.join(PROJECT_ROOT, datasetDir("metrics.definitions"));
const PREFS_PATH = path.join(PROJECT_ROOT, datasetPath("areas.prefectures"));
const GEO_CONTENT_PIPELINE_PATH = path.join(
  PROJECT_ROOT,
  ".local/geo-content-pipeline/items.json",
);
const R2_BASE = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;

const MUST_WRITE_IMP = 300; // 週 imp がこれ以上ある未記事化テーマは must-write
// gsc-gap 候補の下限 imp。題材を広げるときは --min-gap-imp で下げる (需要の小さい題材も拾う)
const MIN_GAP_IMP = parseInt(getArg("--min-gap-imp", "50"), 10);
// 0.6 → 0.65 (2026-07-18 TOPIC-QUEUE-SPURIOUS-FILTER-01): |r| 0.60-0.65 帯は 47 点標本では
// 機序の書けないノイズ相関が多く blog-critic REVISE の温床だった (例 豚肉消費量×労災給付 r=-0.62)
const CORR_MIN_R = 0.65;
const WEIGHTS = { queryGap: 0.35, seasonality: 0.25, surprise: 0.2, competitionGap: 0.2 };
const COMPETITION_GAP = { F: 1.0, G: 1.0, H: 1.0, B: 0.8, D2: 0.6, A: 0.5 };
// pending はスコア上位のみ保持 (肥大防止。in-progress/done は無条件保持)。
// 型別上限で B 一色を防ぎ、型ポートフォリオ (blog-seo-strategist.md §戦略コンテキスト) に沿った候補ミックスを保つ
const MAX_PENDING_BY_ARCHETYPE = { B: 60, A: 40, D2: 40, F: 15, G: 15, H: 10 };
// 一度に多く書くとき (wave) は --max-pending A=120,D2=80 で型ごとの上限を上書きする
for (const pair of String(getArg("--max-pending", "")).split(",").filter(Boolean)) {
  const [type, n] = pair.split("=");
  if (!(type in MAX_PENDING_BY_ARCHETYPE) || !/^\d+$/.test(n ?? "")) throw new Error(`--max-pending の形が違う: ${pair} (例 A=120,D2=80)`);
  MAX_PENDING_BY_ARCHETYPE[type] = Number(n);
}
const MAX_PAIRS_PER_BASE = 2; // B型: 同一 base metric からの相関ペアは上位 2 件まで (near-duplicate 防止)
// 倫理的にセンシティブな指標を B型「意外な関係」クリックベイトの軸にしない (ブランド毀損防止)。
// 中絶・自殺・死因等を軽い相関ネタにするのは不適切。metric key の部分一致で B候補から除外する。
// (A/D2/F/G の真面目な単体記事は別途可。ここでは B型の surprise 軸としての利用のみ弾く)
const SENSITIVE_METRIC_PATTERNS = [
  "abortion",
  "suicide",
  "death-rate",
  "death-count",
  "mortality",
  "deaths-",
  "-deaths",
];
const isSensitive = (key) =>
  SENSITIVE_METRIC_PATTERNS.some((p) => key.includes(p));

// ── 状態ヘルパ ──────────────────────────────────────────────────────────────
function loadQueue() {
  if (!fs.existsSync(QUEUE_PATH)) return null;
  return JSON.parse(fs.readFileSync(QUEUE_PATH, "utf8"));
}
function saveQueue(q) {
  fs.mkdirSync(path.dirname(QUEUE_PATH), { recursive: true });
  fs.writeFileSync(QUEUE_PATH, JSON.stringify(q, null, 2) + "\n");
}
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
function summarize(queue) {
  const s = { total: queue.length, pending: 0, inProgress: 0, done: 0, mustWritePending: 0, byArchetype: {} };
  for (const e of queue) {
    if (e.status === "pending") {
      s.pending++;
      if (e.lane === "must-write") s.mustWritePending++;
      s.byArchetype[e.archetype] = (s.byArchetype[e.archetype] || 0) + 1;
    } else if (e.status === "in-progress") s.inProgress++;
    else if (e.status === "done") s.done++;
  }
  return s;
}

// ── 手で企画を足すモード ────────────────────────────────────────────────────
const addPending = getArg("--add-pending", null);
if (addPending) {
  const q = loadQueue();
  if (!q) {
    console.error("[error] queue が無い。先に build を実行: node build-topic-queue.mjs");
    process.exit(1);
  }
  const entry = buildManualEntry({
    topicKey: addPending,
    title: getArg("--title", ""),
    archetype: getArg("--archetype", ""),
    reason: getArg("--reason", ""),
    label: getArg("--label", ""),
    metricKeys: String(getArg("--metric", "")).split(",").filter(Boolean),
  });
  const next = addManualEntry(q.queue, entry);
  if (!next) {
    console.error(`[error] topicKey が既にある: ${addPending}`);
    process.exit(1);
  }
  q.queue = next;
  q.summary = summarize(q.queue);
  saveQueue(q);
  console.error(`[ok] ${addPending} を pending に足した (source: manual)`);
  process.exit(0);
}

// ── 状態更新モード ──────────────────────────────────────────────────────────
const markInProgress = getArg("--mark-in-progress", null);
const markDone = getArg("--mark-done", null);
if (markInProgress || markDone) {
  const q = loadQueue();
  if (!q) {
    console.error("[error] queue が無い。先に build を実行: node build-topic-queue.mjs");
    process.exit(1);
  }
  const key = markInProgress || markDone;
  const entry = q.queue.find((e) => e.topicKey === key);
  if (!entry) {
    console.error(`[error] topicKey がキューに無い: ${key}`);
    process.exit(1);
  }
  if (markInProgress) {
    entry.status = "in-progress";
    entry.in_progress_at = todayStr();
  } else {
    entry.status = "done";
    entry.done_at = todayStr();
    entry.published_slug = getArg("--slug", entry.published_slug || null);
  }
  q.summary = summarize(q.queue);
  saveQueue(q);
  console.error(`[ok] ${key} → ${entry.status}${entry.published_slug ? ` (slug: ${entry.published_slug})` : ""}`);
  process.exit(0);
}

// ── --next モード ───────────────────────────────────────────────────────────
const nextN = getArg("--next", null);
if (nextN) {
  const q = loadQueue();
  if (!q) {
    console.error("[error] queue が無い。先に build を実行");
    process.exit(1);
  }
  const pending = q.queue.filter((e) => e.status === "pending").slice(0, parseInt(nextN, 10));
  for (const e of pending) console.log(JSON.stringify(e));
  if (pending.length === 0) process.exit(2);
  process.exit(0);
}

// ── build モード ────────────────────────────────────────────────────────────

// 1. metric registry (git TS を regex スキャン。tsx 不要の軽量読み)
function loadMetrics() {
  const metrics = new Map();
  for (const file of fs.readdirSync(METRICS_DIR)) {
    if (!file.endsWith(".ts") || file === "index.ts") continue;
    const src = fs.readFileSync(path.join(METRICS_DIR, file), "utf8");
    const meta = parseMetricConfigSource(src);
    if (meta) metrics.set(meta.key, meta);
  }
  return metrics;
}

// metric title → 照合用の語幹 (「マヨネーズ・マヨネーズ風調味料消費支出額」→「マヨネーズ」)
function stemOf(title) {
  let s = title.split(/[・（(]/)[0];
  s = s.replace(/(消費支出額|消費量|支出額|購入数量|購入額|生産量|出荷額|保有率|普及率|割合|比率|率|数|額)$/u, "");
  return s.length >= 2 ? s : title.slice(0, 4);
}

// 2. GSC snapshot
function findLatestSnapshot() {
  const dir = path.join(PROJECT_ROOT, datasetDir("gsc.snapshots"));
  if (!fs.existsSync(dir)) return null;
  const weeks = fs.readdirSync(dir).filter((d) => /^\d{4}-W\d{2}$/.test(d));
  return weeks.sort().reverse()[0] || null;
}
function loadPagesCsv(week) {
  const ranking = new Map(); // key → {imp, clicks, position}
  const areas = new Map(); // prefCode → imp
  if (!week) return { ranking, areas };
  const csv = path.join(
    PROJECT_ROOT,
    datasetDir("gsc.snapshots"),
    week,
    "pages.csv",
  );
  if (!fs.existsSync(csv)) return { ranking, areas };
  const lines = readCsvParts(csv).split(/\r?\n/).filter((l) => l.trim());
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length < 5) continue;
    const url = cols[0];
    const imp = parseInt(cols[2], 10) || 0;
    const m = url.match(/\/ranking\/([a-z0-9-]+)\/?$/);
    if (m) {
      const prev = ranking.get(m[1]);
      ranking.set(m[1], {
        imp: (prev?.imp || 0) + imp,
        clicks: (prev?.clicks || 0) + (parseInt(cols[1], 10) || 0),
        position: parseFloat(cols[4]) || 0,
      });
      continue;
    }
    const a = url.match(/\/areas\/(\d{5})\/?$/);
    if (a) areas.set(a[1], (areas.get(a[1]) || 0) + imp);
  }
  return { ranking, areas };
}

// 3. 公開済み記事 (R2) — 既記事化テーマの dedup
async function loadPublishedArticles() {
  try {
    const res = await fetch(`${R2_BASE}/app/blog/all.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return (json.articles || []).filter((a) => a.published);
  } catch (e) {
    console.error(`[warn] blog all.json 取得失敗 (${e.message}) — dedup なしで続行`);
    return [];
  }
}
function buildCoverageIndex(articles) {
  // 記事 title + tags を連結した検索空間。metric 語幹の部分一致で「既記事化」判定
  return articles.map((a) => ({
    slug: a.slug,
    haystack: [a.title || "", a.seoTitle || "", ...(a.tags || []).map((t) => t.tagKey || "")].join("|"),
  }));
}
function coveredBy(coverage, stem) {
  if (!stem || stem.length < 2) return null;
  const hit = coverage.find((c) => c.haystack.includes(stem));
  return hit ? hit.slug : null;
}

// 4. seasonality
function loadSeasonality() {
  try {
    return JSON.parse(fs.readFileSync(SEASONALITY_PATH, "utf8")).patterns || [];
  } catch {
    return [];
  }
}
function seasonalityScore(patterns, text, nowMonth) {
  const horizon = [nowMonth, (nowMonth % 12) + 1]; // 今月 + 来月 (~8週)
  for (const p of patterns) {
    if (!p.match.some((m) => text.includes(m))) continue;
    if ((p.months || []).some((mo) => horizon.includes(mo))) return { score: 1, label: p.label };
    return { score: 0.3, label: p.label }; // 季節商材だが今は山ではない
  }
  return { score: 0, label: null };
}

// 5. B型: per-key 相関 fetch (GSC imp 上位キーに限定して fetch 数を抑制)
async function fetchCorrelationPairs(keys) {
  const out = [];
  const CONCURRENCY = 8;
  for (let i = 0; i < keys.length; i += CONCURRENCY) {
    const batch = keys.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (key) => {
        try {
          const res = await fetch(`${R2_BASE}/app/correlation/by-ranking-key-v2/${key}.json`);
          if (!res.ok) return null;
          const snapshot = await res.json();
          const pairs = Object.values(snapshot.groups ?? {}).flat().sort((a, b) =>
            Math.abs(b.populationAdjustedR) - Math.abs(a.populationAdjustedR) ||
            (a.rankingKey < b.rankingKey ? -1 : a.rankingKey > b.rankingKey ? 1 : 0));
          return { key, json: { ...snapshot, pairs } };
        } catch {
          return null;
        }
      }),
    );
    out.push(...results.filter(Boolean));
  }
  return out;
}

const week = getArg("--week", findLatestSnapshot());
const corrLimit = parseInt(getArg("--corr-limit", "60"), 10);

const metrics = loadMetrics();
const { ranking: gscRanking, areas: gscAreas } = loadPagesCsv(week);
const articles = await loadPublishedArticles();
const coverage = buildCoverageIndex(articles);
const seasonPatterns = loadSeasonality();
const nowMonth = new Date().getMonth() + 1;

console.error(
  `[input] metrics=${metrics.size} / GSC week=${week || "なし"} (ranking pages=${gscRanking.size}, areas=${gscAreas.size}) / published articles=${articles.length}`,
);

const maxRankingImp = Math.max(1, ...[...gscRanking.values()].map((v) => v.imp));
const maxAreaImp = Math.max(1, ...[...gscAreas.values()]);
const normImp = (imp, max) => (imp <= 0 ? 0 : Math.log(1 + imp) / Math.log(1 + max));

const candidates = [];

// ── (a) gsc-gap 候補 (A / D2): ranking ページに検索流入があるのに専用記事が無い ──
for (const [key, g] of gscRanking) {
  if (g.imp < MIN_GAP_IMP) continue;
  const m = metrics.get(key);
  if (!m || !m.isActive) continue;
  const stem = stemOf(m.title);
  const existing = coveredBy(coverage, stem);
  if (existing) continue; // 既記事化 → 是正は remediation-queue の領分
  const archetype = m.isKakei || /(消費|支出|購入)/.test(m.title) ? "D2" : "A";
  const season = seasonalityScore(seasonPatterns, m.title, nowMonth);
  candidates.push({
    topicKey: `gap-${key}`,
    archetype,
    metricKeys: [key],
    label: m.title,
    source: "gsc-gap",
    scores: {
      queryGap: normImp(g.imp, maxRankingImp),
      seasonality: season.score,
      surprise: 0,
      competitionGap: COMPETITION_GAP[archetype],
    },
    evidence: {
      gscImp: g.imp,
      gscClicks: g.clicks,
      gscPosition: g.position,
      seasonLabel: season.label,
      rankingUrl: `/ranking/${key}`,
    },
    suggestedTitle: archetype === "D2" ? `${stem}消費量 日本一はどこ` : `${stem}が多い県はどこ`,
  });
}

// ── (a') gsc-gap の後処理: 書けない題材と、同じ指標の見方違いを外す (2026-12-07 BLOG-TOPIC-QUEUE-FOLLOWUP-01) ──
// 1. 準備 (generate-blog-article.ts) のデータ検査で必ず止まる題材を先に外す。判定の正本は
//    packages/ai-content/src/services/blog-topic-gate.ts (行数 40〜47・値の種類 10 以上・家計調査は 0 でない県が 40 以上)。
//    ここは待ち行列に書けない題材を並べないための前さばきで、最終の判定は準備が行う。404 は外し、通信の失敗では外さない。
// 2. 実数と人口あたりのように同じ指標の見方違い (key の末尾が -per-…) は、表示回数の最も大きい 1 題だけを残す。
//    書き終えた題材・執筆中の題材と同じ指標なら、残りも出さない (同じ問いの記事が 2 本並ぶと検索で食い合う)。
const GATE_MIN_ROWS = 40;
const GATE_MAX_ROWS = 47;
const GATE_MIN_DISTINCT = 10;
const FETCH_CONCURRENCY = 12;
async function unwritableReason(key, isKakei) {
  try {
    const res = await fetch(`${R2_BASE}/${rankingR2Key(key, "values")}`);
    // 404 は R2 にランキングの値が無い = 準備の接地で必ず止まる (2026-12-07 に 8 題が 404 で書けなかった)
    if (res.status === 404) return "ランキングの値が無い (404)";
    if (!res.ok) return null;
    const partitions = (await res.json()).partitions ?? [];
    const latest = [...partitions].sort((a, b) => String(b.yearCode).localeCompare(String(a.yearCode)))[0];
    if (!latest) return null;
    const values = (latest.values ?? []).map((v) => v.value).filter((v) => typeof v === "number" && Number.isFinite(v));
    if (values.length < GATE_MIN_ROWS || values.length > GATE_MAX_ROWS) return `${values.length} 行`;
    if (new Set(values).size < GATE_MIN_DISTINCT) return `値が ${new Set(values).size} 種類`;
    if (isKakei && values.filter((v) => v !== 0).length < GATE_MIN_ROWS) return "購入世帯のある県が 40 未満";
    return null;
  } catch {
    return null;
  }
}
const baseKeyOf = (key) => key.replace(/-per-[a-z0-9-]+$/, "");
{
  const settled = new Set(
    (loadQueue()?.queue ?? [])
      .filter((e) => e.source === "gsc-gap" && (e.status === "done" || e.status === "in-progress"))
      .map((e) => baseKeyOf(e.metricKeys[0])),
  );
  const settledKeys = new Set(
    (loadQueue()?.queue ?? []).filter((e) => e.status === "done" || e.status === "in-progress").map((e) => e.topicKey),
  );
  const unwritable = new Map();
  const targets = candidates.filter((c) => !settledKeys.has(c.topicKey));
  for (let i = 0; i < targets.length; i += FETCH_CONCURRENCY) {
    await Promise.all(
      targets.slice(i, i + FETCH_CONCURRENCY).map(async (c) => {
        const reason = await unwritableReason(c.metricKeys[0], metrics.get(c.metricKeys[0])?.isKakei);
        if (reason) unwritable.set(c.topicKey, reason);
      }),
    );
  }
  const bestOfBase = new Map();
  for (const c of candidates) {
    if (unwritable.has(c.topicKey) || settledKeys.has(c.topicKey)) continue;
    const base = baseKeyOf(c.metricKeys[0]);
    const best = bestOfBase.get(base);
    if (!best || c.evidence.gscImp > best.evidence.gscImp) bestOfBase.set(base, c);
  }
  let duplicates = 0;
  const kept = candidates.filter((c) => {
    if (settledKeys.has(c.topicKey)) return true; // 状態の引き継ぎは下の upsert が行う
    if (unwritable.has(c.topicKey)) return false;
    const base = baseKeyOf(c.metricKeys[0]);
    if (settled.has(base) || bestOfBase.get(base) !== c) {
      duplicates++;
      return false;
    }
    return true;
  });
  console.error(
    `[gap-filter] 書けない題材を除外: ${unwritable.size} 件 (${[...unwritable].slice(0, 5).map(([k, r]) => `${k}: ${r}`).join(" / ")}) / 同じ指標の見方違いを除外: ${duplicates} 件`,
  );
  candidates.length = 0;
  candidates.push(...kept);
}

// ── (b) correlation 候補 (B): GSC imp 上位キーの per-key top-20 からカテゴリ跨ぎ高相関 ──
const topKeys = [...gscRanking.entries()]
  .filter(([key]) => metrics.get(key)?.isActive)
  .sort((x, y) => y[1].imp - x[1].imp)
  .slice(0, corrLimit)
  .map(([key]) => key);
const corrData = await fetchCorrelationPairs(topKeys);
console.error(`[corr] per-key 相関 fetch: ${corrData.length}/${topKeys.length} 件成功`);

const seenPairs = new Set();
const spuriousTally = {};
const spuriousExamples = [];
let countPairOnly = 0;
let sizePairOnly = 0;
for (const { key: baseKey, json } of corrData) {
  const baseMetric = metrics.get(baseKey);
  if (!baseMetric) continue;
  let pairsFromThisBase = 0;
  // per-key JSON は人口規模の影響を除いた順位相関 (populationAdjustedR) の絶対値降順 top-20。
  // 上から見て base あたり MAX_PAIRS_PER_BASE 件で打ち切る
  for (const p of json.pairs || []) {
    if (pairsFromThisBase >= MAX_PAIRS_PER_BASE) break;
    const r = p.pearsonR;
    if (Math.abs(r) < CORR_MIN_R) continue;
    const pairMetric = metrics.get(p.rankingKey);
    if (!pairMetric || !pairMetric.isActive) continue;
    const pairId = [baseKey, p.rankingKey].sort().join("--");
    if (seenPairs.has(pairId)) continue;
    seenPairs.add(pairId);
    // センシティブ指標 (中絶/自殺/死因) を B型相関ネタの軸にしない (ブランド毀損防止)
    if (isSensitive(baseKey) || isSensitive(p.rankingKey)) continue;
    // 疑似相関の決定的除外 (TOPIC-QUEUE-SPURIOUS-FILTER-01):
    // 自己/派生・同義 family・規模ペア・同一 category・年度乖離・欠測/全国値混入
    const spurious = spuriousReasons({
      base: baseMetric,
      pair: pairMetric,
      pearsonR: r,
      partialRPopulation: p.partialRPopulation ?? null,
      scatterData: p.scatterData ?? null,
    });
    if (spurious.length > 0) {
      for (const reason of spurious) {
        spuriousTally[reason] = (spuriousTally[reason] || 0) + 1;
      }
      // 件数×件数のルールが無ければ候補に残っていた組 (このルールで新たに外れた件数)
      if (spurious.length === 1 && spurious[0] === "count-pair") countPairOnly++;
      // 規模×規模 (件数×金額の総額・金額の総額どうし) のルールだけで外れた組
      if (spurious.length === 1 && spurious[0] === "size-pair") sizePairOnly++;
      spuriousExamples.push(`${pairId} (r=${r.toFixed(2)}): ${spurious.join(",")}`);
      continue;
    }
    const baseStem = stemOf(baseMetric.title);
    const pairStem = stemOf(pairMetric.title);
    if (baseStem === pairStem) continue; // 消費量 vs 支出額 のような自明ペア
    const sameCategory = baseMetric.category === pairMetric.category;
    // 人口統制偏相関が弱い = 「両方とも人口に比例する実数」の見かけ相関 (例 児童数×通勤者数 r=1.00)。
    // B型の主張「意外な関係」が成立しないため大きく減点する。|r|>0.9 の超高相関は
    // ほぼ人口アーティファクトなので、偏相関がよほど強く残らない限り同様に扱う
    const partialR = p.partialRPopulation;
    const populationConfounded =
      (partialR != null && Math.abs(partialR) < 0.45) ||
      (Math.abs(r) > 0.9 && (partialR == null || Math.abs(partialR) < 0.6));
    const surprise = Math.abs(r) * (sameCategory ? 0.3 : 1.0) * (populationConfounded ? 0.2 : 1.0);
    if (surprise < CORR_MIN_R * 0.5) continue; // 同カテゴリ/人口交絡の弱ペアは載せない
    const existing = coveredBy(coverage, baseStem) && coveredBy(coverage, pairStem);
    if (existing) continue;
    const g = gscRanking.get(baseKey) || { imp: 0 };
    const season = seasonalityScore(seasonPatterns, baseMetric.title + pairMetric.title, nowMonth);
    candidates.push({
      topicKey: `corr-${pairId}`,
      archetype: "B",
      metricKeys: [baseKey, p.rankingKey],
      label: `${baseMetric.title} × ${pairMetric.title} (r=${r.toFixed(2)})`,
      source: "correlation",
      scores: {
        queryGap: normImp(g.imp, maxRankingImp),
        seasonality: season.score,
        surprise: Math.round(surprise * 1000) / 1000,
        competitionGap: COMPETITION_GAP.B,
      },
      evidence: {
        pearsonR: Math.round(r * 1000) / 1000,
        partialRPopulation: partialR != null ? Math.round(partialR * 1000) / 1000 : null,
        populationConfounded,
        crossCategory: !sameCategory,
        categories: [baseMetric.category, pairMetric.category],
        gscImp: g.imp,
        rankingUrls: [`/ranking/${baseKey}`, `/ranking/${p.rankingKey}`],
      },
      suggestedTitle: correlationTitle(baseStem, pairStem, r),
    });
    pairsFromThisBase++;
  }
}
// 件数×件数の組 (BLOG-TOPIC-PAIR-PER-CAPITA-01) は他の理由と重なっても必ず件数を出す
console.error(
  `[count-pair] 人口で割っていない件数指標どうしの組を除外: ${spuriousTally["count-pair"] || 0} 件` +
    ` (うち他の除外理由が無く、このルールだけで外れた組 ${countPairOnly} 件)`,
);
// 件数×金額の総額・金額の総額どうしの組 (BLOG-TOPIC-PAIR-SCALE-01)
console.error(
  `[size-pair] 件数×金額の総額・金額の総額どうしの組を除外: ${spuriousTally["size-pair"] || 0} 件` +
    ` (うち他の除外理由が無く、このルールだけで外れた組 ${sizePairOnly} 件)`,
);
if (Object.keys(spuriousTally).length > 0) {
  console.error(`[spurious] 疑似相関の除外: ${JSON.stringify(spuriousTally)}`);
  for (const ex of spuriousExamples.slice(0, 10)) console.error(`  - ${ex}`);
  if (spuriousExamples.length > 10) console.error(`  … 他 ${spuriousExamples.length - 10} 件`);
}

// ── (c) F 市区町村内格差 / (d) G 移動フロー: 県別。/areas imp を関心 proxy に ──
let prefs = [];
try {
  prefs = JSON.parse(fs.readFileSync(PREFS_PATH, "utf8"));
} catch {
  console.error("[warn] prefectures.json が読めない — F/G 候補をスキップ");
}
for (const { prefCode, prefName } of prefs) {
  const areaImp = gscAreas.get(prefCode) || 0;
  const fStem = `${prefName}の市町村財政`;
  if (!coveredBy(coverage, fStem)) {
    candidates.push({
      topicKey: `finance-gap-${prefCode}`,
      archetype: "F",
      metricKeys: [],
      label: `${prefName} 市区町村の財政格差 (決算カード)`,
      source: "finance-cards",
      scores: {
        queryGap: normImp(areaImp, maxAreaImp) * 0.7, // 県ページ imp は間接 proxy なので減衰
        seasonality: 0,
        surprise: 0,
        competitionGap: COMPETITION_GAP.F,
      },
      evidence: { areaImp, dataPath: `apps/web/public/finance-cards/cities/`, areaUrl: `/areas/${prefCode}` },
      suggestedTitle: `${prefName} 財政が厳しい市町村`,
    });
  }
  const gSeason = seasonalityScore(seasonPatterns, "移住転出", nowMonth);
  if (!coveredBy(coverage, `${prefName}の転出`)) {
    candidates.push({
      topicKey: `migration-${prefCode}`,
      archetype: "G",
      metricKeys: ["population-migration-inter-prefecture"],
      label: `${prefName} の人口移動フロー (転出先/転入元)`,
      source: "migration-flow",
      scores: {
        queryGap: normImp(areaImp, maxAreaImp) * 0.7,
        seasonality: gSeason.score,
        surprise: 0,
        competitionGap: COMPETITION_GAP.G,
      },
      evidence: { areaImp, dataKey: `app/stats/population-migration-inter-prefecture/migration-flow-<year>.json`, areaUrl: `/areas/${prefCode}` },
      suggestedTitle: `${prefName}の人はどこへ移住する`,
    });
  }
}

// ── (e) H Geo空間横断: lineage・47県artifact・保存則を満たした分析だけを記事候補へ ──
try {
  const geoPipeline = JSON.parse(fs.readFileSync(GEO_CONTENT_PIPELINE_PATH, "utf8"));
  for (const item of geoPipeline.items || []) {
    if (!item.publicationReady) continue;
    if (coverage.some((article) => article.slug === item.editorial.blogSlug)) continue;
    candidates.push({
      topicKey: item.editorial.topicKey,
      archetype: "H",
      metricKeys: item.metricKeys || [],
      label: item.title,
      source: "geo-content-pipeline",
      scores: {
        queryGap: 0,
        seasonality: 0,
        surprise: item.analysisKind === "spatial-cross" ? 0.9 : 0.5,
        competitionGap: COMPETITION_GAP.H,
      },
      evidence: {
        canonicalUrl: item.free.canonicalPath,
        manifestKey: item.evidence?.manifestKey ?? null,
        detailAreas: item.evidence?.quality?.detailAreas ?? 47,
        conservationChecks: item.evidence?.quality?.conservationChecks ?? 47,
        spatialOperations: item.spatialOperations || [],
        themeKeys: item.themeKeys || [],
        paidProductId: item.paid.productId,
      },
      suggestedTitle: item.editorial.suggestedTitle,
    });
  }
} catch (error) {
  console.error(`[warn] Geo content pipeline が読めない (${error.message}) — H候補をスキップ`);
}

// 2 指標の相関の組 (source=correlation) は最後に並べ、must-write にしない (2026-12-07)。
// 組の gscImp は片方の指標のランキングページの表示回数で、組そのものを探す検索の数ではない。
// 実測 (GSC 2026-10-30〜11-26・公開 902 本): slug が -vs- の記事 88 本は 1 本あたり 2.0 クリック・中央値 1。
// 同じ期間に型 A は 185 本で 8.7 (上位 3 本を除いて 6.3)、型 F は 7 本で 6.1、型 B でも -vs- 以外の 65 本は 8.6。
// 見直すときは同じ集計をやり直す (記事の frontmatter の archetype と pages.csv のクリックを slug で結ぶ)。
const DEFERRED_SOURCES = new Set(["correlation"]);
const isDeferred = (c) => DEFERRED_SOURCES.has(c.source);

// ── combined スコア + lane ──────────────────────────────────────────────────
for (const c of candidates) {
  const s = c.scores;
  c.combinedScore =
    Math.round(
      (WEIGHTS.queryGap * s.queryGap +
        WEIGHTS.seasonality * s.seasonality +
        WEIGHTS.surprise * s.surprise +
        WEIGHTS.competitionGap * s.competitionGap) *
        1000,
    ) / 1000;
  c.lane = !isDeferred(c) && (c.evidence.gscImp || 0) >= MUST_WRITE_IMP ? "must-write" : "opportunity";
}
const LANE_RANK = { "must-write": 0, opportunity: 1 };
candidates.sort((x, y) => {
  if (isDeferred(x) !== isDeferred(y)) return isDeferred(x) ? 1 : -1;
  if (LANE_RANK[x.lane] !== LANE_RANK[y.lane]) return LANE_RANK[x.lane] - LANE_RANK[y.lane];
  return y.combinedScore - x.combinedScore;
});

// ── 既存キューの状態を引き継いで upsert ─────────────────────────────────────
const prev = loadQueue();
const prevByKey = new Map((prev?.queue || []).map((e) => [e.topicKey, e]));

const queue = [];
let priority = 0;
const pendingByArchetype = {};
for (const c of candidates) {
  const old = prevByKey.get(c.topicKey);
  let status = "pending";
  let extra = {};
  if (old) {
    if (old.status === "in-progress") {
      status = "in-progress";
      extra = { in_progress_at: old.in_progress_at || null };
    } else if (old.status === "done") {
      status = "done";
      extra = { done_at: old.done_at || null, published_slug: old.published_slug || null, measured: old.measured || null };
    }
  }
  if (status === "pending") {
    const cap = MAX_PENDING_BY_ARCHETYPE[c.archetype] ?? 20;
    if ((pendingByArchetype[c.archetype] || 0) >= cap) continue; // 型別上限で上位のみ保持
    pendingByArchetype[c.archetype] = (pendingByArchetype[c.archetype] || 0) + 1;
  }
  queue.push({ ...c, status, priority: status === "pending" ? ++priority : null, ...extra });
  prevByKey.delete(c.topicKey);
}
// 手で足した pending の企画 (--add-pending) は作り直しで消さない
for (const entry of manualPendingToKeep([...prevByKey.values()], new Set(candidates.map((c) => c.topicKey)))) {
  queue.push({ ...entry, priority: ++priority });
  prevByKey.delete(entry.topicKey);
}
// 今回の候補生成に現れなかった in-progress / done は保持 (GSC 変動で消えるのを防ぐ)
for (const [, old] of prevByKey) {
  if (old.status === "in-progress" || old.status === "done") queue.push({ ...old, priority: null });
}

const result = {
  generatedAt: new Date().toISOString(),
  gscWeek: week || null,
  scoring:
    "combined = 0.35*queryGap + 0.25*seasonality + 0.20*surprise + 0.20*competitionGap; lane: must-write (imp>=300) > opportunity; source=correlation は must-write にせず最後に並べる",
  summary: summarize(queue),
  // 型B 候補から決定的ルールで外した組の件数 (reason code → 件数。1 組が複数 reason を持ちうる)
  correlationExclusions: { ...spuriousTally, countPairOnly, sizePairOnly },
  queue,
};
saveQueue(result);

const s = result.summary;
process.stderr.write(
  `\ntopic-queue 更新: ${QUEUE_PATH}\n` +
    `  pending ${s.pending} (must-write ${s.mustWritePending}) / in-progress ${s.inProgress} / done ${s.done}\n` +
    `  pending 型内訳: ${JSON.stringify(s.byArchetype)}\n\n次の 8 件 (pending 上位):\n`,
);
for (const e of queue.filter((e) => e.status === "pending").slice(0, 8)) {
  process.stderr.write(
    `  #${e.priority} [${e.lane}/${e.archetype}] ${e.topicKey} | score ${e.combinedScore} | imp ${e.evidence.gscImp || e.evidence.areaImp || 0} | ${e.label}\n`,
  );
}
