#!/usr/bin/env node
/**
 * build-expansion-queue.mjs — ランキング拡充「キュー」を構築/更新する単一の頭脳。
 *
 * ブログ是正ループ (build-remediation-queue.mjs) と同型の「継続計測ループ」の状態SSOT。
 * SSDS 候補プールを需要ファーストでスコアし、生成/公開/計測の状態を upsert で保持する。
 *
 * 状態ライフサイクル (candidate → generated → published → measured):
 *   - candidate : まだ config 未生成 (queue の pending)
 *   - generated : config が存在 ((statsDataId,cdCat01) が metrics に有る) が未公開
 *   - published : KNOWN_RANKING_KEYS に有る (本番 200 想定)
 *   - measured  : GSC 実測済 (measure-expansion-impact.mjs が gsc を付与)
 *
 * 優先度 = 需要スコア (キーワード + 単位 + 認知度) − 細分ブレークダウン penalty。
 * ★計測ゲート: measured の gsc 流入を categoryTraffic に集計し、流入の付いたカテゴリの
 *   pending を優先する (闇雲に増やさず「流入が付いた系統だけ深掘り」= thin-content 回避)。
 *
 * 真実源: data/estat/expansion-queue.json (git tracked, 状態を保持)
 * 入力  : data/estat/ssds-candidates.json (enumerate-ssds-indicators.mjs → CI で再生成)
 *         data/estat/ssds-level-links.json (同上。市区町村の表と都道府県の表の項目の対応表)
 *
 * ★都道府県版の取りこぼし (levelGap): 市区町村だけの指標がすでに公開している項目の都道府県版は、需要の点数に関わらず
 *   先頭に並べる (2026-12-08。市区町村の指標と題名が同じなので、題名の重複判定で 155 件が黙って落ちていた)。
 *   これは新しい指標ではなく既存の指標の出典を都道府県の表へ替える作業で、cityMetricKey がその指標の key。
 *
 * Usage:
 *   node .claude/scripts/estat/build-expansion-queue.mjs                 # 構築/更新 (状態を保ったまま upsert)
 *   node .claude/scripts/estat/build-expansion-queue.mjs --next 30       # 次に生成すべき pending 上位 N (JSONL)
 *   node .claude/scripts/estat/build-expansion-queue.mjs --mark-generated <statsDataId> <cdCat01> <key>
 *   node .claude/scripts/estat/build-expansion-queue.mjs --mark-withdrawn <statsDataId> <cdCat01> <key> <理由>
 *   node .claude/scripts/estat/build-expansion-queue.mjs --mark-withdrawn <file.json>   # [{id|statsDataId+cdCat01, key, reason}] をまとめて
 *     定義から外した候補を台帳 withdrawn に key と理由付きで残す。作り直しても引き継がれ、--next は返さず excluded に回す
 *   node .claude/scripts/estat/build-expansion-queue.mjs --mark-published <key>
 *   node .claude/scripts/estat/build-expansion-queue.mjs --summary       # 集計のみ
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { addWithdrawn, keepTrackedCandidates, nextBatch, withdrawnExclusion, withdrawnIds } from "../../../packages/ops/src/estat/expansion-tracking.mjs";
import { excludedIds } from "../../../packages/ops/src/estat/ssds-level-exceptions.mjs";
import { judgeTitle, splitQualifier } from "../../../packages/ops/src/estat/title-collision.mjs";
import { isOfficialRate } from "../../../packages/data-configs/src/estat/ssds-rate-name.mjs";
import { findLevelGaps, parseMetricSource, prefPairToCityMetric } from "../../../packages/ops/src/estat/ssds-level-coverage.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..", "..");
const CAND_FILE = path.join(ROOT, `${datasetDir("estat.candidates")}/ssds-candidates.json`);
// EXPANSION_QUEUE_FILE はテスト用の差し替え (本番の台帳を触らずに CLI を検証する)
const QUEUE_FILE = process.env.EXPANSION_QUEUE_FILE || path.join(ROOT, `${datasetDir("estat.candidates")}/expansion-queue.json`);
const METRICS_DIR = path.join(ROOT, datasetDir("metrics.definitions"));
const LEVEL_LINKS_FILE = path.join(ROOT, datasetPath("estat.ssds-level-links"));
/** 都道府県版の取りこぼしを、需要の点数 (最大 8 前後 + 流入の加点 10) より必ず上に並べるための加点 */
const LEVEL_GAP_BOOST = 100;
const KNOWN_FILE = path.join(ROOT, "packages/ranking/src/config/known-ranking-keys.ts");

const CAT = { A: "population", B: "landweather", C: "economy", D: "administrativefinancial",
  E: "educationsports", F: "laborwage", G: "educationsports", H: "infrastructure",
  I: "socialsecurity", J: "socialsecurity", K: "safetyenvironment", L: "economy" };

const DEMAND = /所得|収入|貯蓄|負債|消費|支出|生産|産出|出荷|販売|物価|地価|家賃|持ち家|住宅|世帯|医師|看護|病床|病院|診療所|保育|待機児童|大学|高校|進学|図書館|公園|博物館|失業|求人|就業|給与|年収|犯罪|交通事故|火災|災害|ごみ|水道|下水|電力|通信|農業|製造|小売|事業所|観光|外国人|移動|転入|転出|通勤|婚姻|離婚|出生|死亡|高齢|自給率|普及率|保険|財政|税|教員|学級|農家|漁業/;
// 細分ブレークダウン (低需要・キュー下位/除外)
const FINE = /（男）|（女）|・男|・女|構成比|再掲|自然度|ボランティア|行動者率|詳細票|（\d+～?\d*歳|（子供が|（母親の年齢|（\d+人）|（\d+区分|（\d+\.?\d*ha/;

const clean = (n) => n.replace(/（(平成|昭和)\d+年基準）/g, "").replace(/^[A-Z]\d+(_|＿)/, "").trim();

function loadExisting() {
  const pairs = new Set(), titles = [];
  const rateNames = new Map();
  const pairToKey = new Map();
  const sources = [];
  for (const f of fs.readdirSync(METRICS_DIR)) {
    if (!f.endsWith(".ts") || f === "index.ts") continue;
    const t = fs.readFileSync(path.join(METRICS_DIR, f), "utf8");
    const source = parseMetricSource(t);
    if (source) sources.push(source);
    const sid = t.match(/"statsDataId":\s*"([^"]+)"/);
    const cat = t.match(/"cdCat01":\s*"([^"]+)"/);
    const ti = t.match(/"title":\s*"([^"]+)"/);
    const key = t.match(/"key":\s*"([^"]+)"/);
    if (sid && cat) { pairs.add(`${sid[1]}|${cat[1]}`); if (key) pairToKey.set(`${sid[1]}|${cat[1]}`, key[1]); }
    if (ti && key) titles.push({ key: key[1], title: ti[1], isRate: Boolean(sid && cat) && isOfficialRate(ROOT, { statsDataId: sid[1], cdCat01: cat[1] }, rateNames) });
  }
  return { pairs, titles, pairToKey, sources };
}

function loadKnown() {
  try {
    const t = fs.readFileSync(KNOWN_FILE, "utf8");
    return new Set([...t.matchAll(/"([a-z0-9][a-z0-9-]*)"/g)].map((m) => m[1]));
  } catch { return new Set(); }
}

function score(title, unit) {
  let s = 0;
  if (DEMAND.test(title)) s += 3;
  if (unit === "％") s += 3;
  else if (unit === "円" || unit === "千円" || unit === "百万円") s += 2;
  else if (["世帯", "施設", "所", "件", "床", "人口", "校", "人", "戸", "事業体", "学級"].includes(unit)) s += 1;
  if (clean(title).length <= 10) s += 1;
  return s;
}

const now = process.env.EXPANSION_QUEUE_NOW || new Date().toISOString();
const today = new Date(Date.parse(now) + 9 * 3600000).toISOString().slice(0, 10);
function buildQueue() {
  const cands = JSON.parse(fs.readFileSync(CAND_FILE, "utf8"));
  // ssds-candidates.json は enumerate-ssds-indicators.mjs の生成物 (手で編集しない)。同じ run が書く要約の件数と
  // 食い違えば手編集か書きかけなので、キューを作らずに止める (ESTAT-CATALOG-SSDS-DERIVE-01)
  const sumFile = CAND_FILE.replace(/ssds-candidates\.json$/, "ssds-candidates-summary.json");
  if (fs.existsSync(sumFile)) {
    const n = JSON.parse(fs.readFileSync(sumFile, "utf8")).newCandidates;
    if (typeof n === "number" && n !== cands.length) {
      console.error(`❌ ssds-candidates.json は ${cands.length} 件、要約は ${n} 件。手編集の疑い: node .claude/scripts/estat/enumerate-ssds-indicators.mjs で作り直す`);
      process.exit(1);
    }
  }
  const ex = loadExisting();
  const known = loadKnown();
  const prev = fs.existsSync(QUEUE_FILE) ? JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8")) : { queue: [] };
  const prevById = new Map((prev.queue || []).map((e) => [e.id, e]));
  // 取り下げ台帳は作り直しでも引き継ぐ (定義から消えた候補の key と理由を失わない)
  const withdrawn = prev.withdrawn ?? [];

  // 都道府県の項目 → その項目を市区町村だけで公開している指標の key
  const levelGapOf = prefPairToCityMetric(findLevelGaps(ex.sources, JSON.parse(fs.readFileSync(LEVEL_LINKS_FILE, "utf8")).links));

  const seenTitles = new Set();
  const entries = [];
  // 題名の重複で候補から外したもの。黙って落とさず、相手と理由を残す (SSDS-TITLE-COLLISION-01)
  const excluded = [];
  for (const c of keepTrackedCandidates(cands, prev.queue, ex.pairToKey)) {
    const id = `${c.statsDataId}|${c.cdCat01}`;
    const title = clean(c.name);
    if (!title || title.length < 2) continue;
    // 生成済み ((statsDataId,cdCat01) に config 有り) は dedup に関わらず必ず追跡する
    const generated = ex.pairs.has(id);
    const cityMetricKey = levelGapOf.get(id) ?? null;
    const gone = withdrawnExclusion(withdrawn, id, title, generated);
    if (gone) { excluded.push(gone); continue; }
    let subtitleHint = splitQualifier(title).qualifier;
    // 取りこぼしは題名の重複判定を通さない (同じ題名の市区町村の指標そのものが相手なので、必ず重複に見える)
    if (!generated && !cityMetricKey) {
      const verdict = judgeTitle(title, ex.titles, seenTitles);
      if (!verdict.keep) { excluded.push({ id, title, key: ex.pairToKey.get(id) ?? null, reason: verdict.reason, against: verdict.against }); continue; }
      subtitleHint = verdict.subtitle;
    }
    seenTitles.add(title);

    // 状態判定
    const genKey = generated ? ex.pairToKey.get(id) : null;
    const published = genKey ? known.has(genKey) : false;
    let status = "candidate";
    if (published) status = "published";
    else if (generated) status = "generated";
    // measured は measure スクリプトが gsc を付けたら昇格 (prev を尊重)
    const p = prevById.get(id);
    const same = published && p?.key === genKey && ["published", "measured"].includes(p.status);
    const trackedSince = same && p.trackedSince ? p.trackedSince : today;
    const gsc = same && p.gsc?.periodStart > trackedSince ? p.gsc : null;
    if (gsc) status = "measured";

    entries.push({
      id, statsDataId: c.statsDataId, cdCat01: c.cdCat01,
      title, subtitleHint,
      category: CAT[c.cdCat01[0]] || "population", unit: c.unit || null,
      key: genKey, status, ...(published ? { trackedSince } : {}),
      score: score(title, c.unit || ""),
      // 取りこぼしは細分の除外もしない (市区町村版をすでに公開しているので、出すかどうかの判断は済んでいる)
      fine: cityMetricKey ? false : FINE.test(c.name),
      levelGap: Boolean(cityMetricKey), cityMetricKey,
      gsc,
    });
  }

  // ★計測ゲート: measured の実測流入をカテゴリ別に集計 → pending 優先度に反映
  const catTraffic = {};
  for (const e of entries) if (e.status === "measured" && e.gsc) catTraffic[e.category] = (catTraffic[e.category] || 0) + (e.gsc.impressions || 0);

  const prio = (e) => {
    let p = e.score;
    if (e.fine) p -= 3;                                     // 細分は下位
    // 流入が付いたカテゴリを優先。旧 cap=3/divisor=50 は 50 imp 超で全カテゴリが
    // 頭打ちになり、実測 6 倍差 (safetyenvironment 1657 vs economy 269) が priority に
    // 反映されなかった (2026-09-15 に build-expansion-queue 復旧時に発覚)。
    // cap=10/divisor=100 で imp 1000 まで線形に差が付くようにする。
    p += Math.min(10, (catTraffic[e.category] || 0) / 100);
    if (e.levelGap) p += LEVEL_GAP_BOOST;
    return p;
  };
  entries.forEach((e) => (e.priority = Math.round(prio(e) * 100) / 100));
  // pending (candidate) を優先度降順、その後 status 順
  const order = { candidate: 0, generated: 1, published: 2, measured: 3 };
  entries.sort((a, b) => (order[a.status] - order[b.status]) || (b.priority - a.priority));

  const byStatus = {}; for (const e of entries) byStatus[e.status] = (byStatus[e.status] || 0) + 1;
  const out = {
    generatedAt: now,
    doctrine: "検査 (値・年・単位・重複) を通った候補を出す。計測は公開後の追加投資の判断に使う (2026-12-18 に公開の関門を外した)。",
    summary: {
      totalCandidates: entries.length, byStatus,
      addablePending: entries.filter((e) => e.status === "candidate" && !e.fine).length,
      levelGapPending: entries.filter((e) => e.status === "candidate" && e.levelGap).length,
      excludedByTitle: excluded.filter((x) => !x.withdrawnAt).length,
      withdrawn: withdrawn.length,
      categoryTraffic: catTraffic,
    },
    queue: entries,
    withdrawn,
    excluded,
  };
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(out, null, 1));
  return out;
}

// ── CLI ──
const args = process.argv.slice(2);
if (args[0] === "--mark-generated") {
  const [sid, cat, key] = [args[1], args[2], args[3]];
  const q = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
  const e = q.queue.find((x) => x.id === `${sid}|${cat}`);
  if (e) { e.status = "generated"; e.key = key; e.gsc = null; delete e.trackedSince; fs.writeFileSync(QUEUE_FILE, JSON.stringify(q, null, 1)); console.log(`generated: ${key}`); }
  else console.error("not found:", sid, cat);
} else if (args[0] === "--mark-withdrawn") {
  const items = fs.existsSync(args[1] ?? "")
    ? JSON.parse(fs.readFileSync(args[1], "utf8")).map((x) => ({ id: x.id ?? `${x.statsDataId}|${x.cdCat01}`, key: x.key, reason: x.reason }))
    : [{ id: `${args[1]}|${args[2]}`, key: args[3], reason: args.slice(4).join(" ") }];
  const q = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
  try { q.withdrawn = addWithdrawn(q.withdrawn, items, now); } catch (err) { console.error(`❌ ${err.message}`); process.exit(1); }
  const ids = withdrawnIds(q.withdrawn);
  q.excluded ??= [];
  for (const it of items) {
    const e = q.queue.find((x) => x.id === it.id);
    q.queue = q.queue.filter((x) => x.id !== it.id);
    q.excluded = q.excluded.filter((x) => x.id !== it.id);
    q.excluded.push({ ...(withdrawnExclusion(q.withdrawn, it.id, e?.title ?? null, false)) });
    console.log(`withdrawn: ${it.id} (${it.key})`);
  }
  q.summary.withdrawn = ids.size;
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(q, null, 1));
} else if (args[0] === "--mark-published") {
  const key = args[1];
  const q = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
  const e = q.queue.find((x) => x.key === key);
  if (e) { e.status = "published"; e.trackedSince ??= today; fs.writeFileSync(QUEUE_FILE, JSON.stringify(q, null, 1)); console.log(`published: ${key}`); }
  else console.error("not found:", key);
} else if (args[0] === "--next" || args[0] === "--preview") {
  const n = parseInt(args[1] || "30", 10);
  const q = fs.existsSync(QUEUE_FILE) ? JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8")) : buildQueue();
  const preview = args[0] === "--preview";
  const read = id => JSON.parse(fs.readFileSync(datasetPath(id), "utf8"));
  const dir = datasetDir("gsc.snapshots");
  const week = fs.readdirSync(dir).filter(w => /^\d{4}-W\d{2}$/.test(w) && fs.existsSync(path.join(dir, w, "pages.csv"))).sort().at(-1);
  const next = (preview ? q.queue.filter(e => e.status === "candidate" && !e.fine)
    : nextBatch(q.queue, read("estat.expansion-audit"),
      new Map(read("estat.table-snapshots").tables.map(t => [t.statsDataId, t.manifestSha256])), week,
      new Set([...excludedIds(read("estat.ssds-level-exceptions")), ...withdrawnIds(q.withdrawn)]))).slice(0, n);
  for (const e of next) console.log(JSON.stringify(e));
  console.error(`\n${preview ? "検査前の候補" : "検査済みの候補"}: ${next.length} 件`);
} else if (args[0] === "--summary") {
  const q = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
  console.log(JSON.stringify(q.summary, null, 2));
} else {
  const out = buildQueue();
  console.log("expansion-queue 構築:", JSON.stringify(out.summary, null, 2));
}
