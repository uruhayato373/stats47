#!/usr/bin/env node
/**
 * growth:pages — 成長キューで直したページの、公開前と公開後28日の検索実績を比べる。
 *
 * なぜ要るか: 直した URL と変更前の数字が工程ごとの記録に散ると、公開の1か月後に誰も前後を比べられない。
 * 同じ種類で直していないページを対照に置き、季節や検索全体の増減を施策の成果と取り違えないようにする。
 * 出すのは観測の差だけで、効果の判定は週次レビューが行う (evidence-based-judgment.md)。
 *
 *   npm run growth:pages                    # 直近の週まででそろった分を比べる (読むだけ)
 *   npm run growth:pages -- --write <SHA>   # <SHA> から HEAD で変えたページと変更前の数字を台帳へ書く
 *
 * 公開日: 記事は公開すると原稿が git から消えるので、消えたコミットの日付を使う。ランキングは台帳の rankingReleasedAt に書く。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { readCsvParts } from "../metrics/lib/csv-parts.cjs";
import { parseCsv } from "../metrics/lib/measurement-cycle.mjs";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../../../..");
const LEDGER = join(ROOT, datasetPath("gsc.growth-pages"));
const SNAPSHOTS = join(ROOT, datasetDir("gsc.snapshots"));
const git = (...args) => execFileSync("git", ["-C", ROOT, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });

/** 記事・ランキングの種類。それ以外 (絞り込みや # 付き) は比べない */
export const kindOf = (path) => (/^\/blog\/[a-z0-9-]+$/.test(path) ? "blog" : /^\/ranking\/[a-z0-9-]+$/.test(path) ? "ranking" : null);

function readWeek(week) {
  const { rolling28d } = JSON.parse(readFileSync(join(SNAPSHOTS, week, "summary.json"), "utf8"));
  const pages = new Map();
  for (const row of parseCsv(readCsvParts(join(SNAPSHOTS, week, "pages.csv")))) {
    const path = row.page.replace(/^https?:\/\/[^/]+/, "");
    if (kindOf(path)) pages.set(path, { clicks: Number(row.clicks), impressions: Number(row.impressions), position: Number(row.position) });
  }
  return { week, start: rolling28d.periodStart, end: rolling28d.periodEnd, pages };
}

const weeksOnDisk = () => readdirSync(SNAPSHOTS).filter((w) => /^\d{4}-W\d{2}$/.test(w) && existsSync(join(SNAPSHOTS, w, "pages.csv"))).sort();

const EMPTY = { clicks: 0, impressions: 0 };
const sum = (rows) => rows.reduce((a, r) => ({ clicks: a.clicks + r.clicks, impressions: a.impressions + r.impressions }), EMPTY);

/**
 * 公開日の翌日から始まる28日を含む最初の週と、変更前の週を比べる。
 * @param items [{ path, releasedAt }]。releasedAt が無いものは公開待ちとして数えるだけ
 * @param weeks 古い順の週の実績
 */
export function comparePages(items, baseline, weeks) {
  const changed = new Set(items.map((i) => i.path));
  const groups = new Map();
  const count = { waiting: 0, observing: 0 };
  for (const item of items) {
    if (!item.releasedAt) { count.waiting += 1; continue; }
    const after = weeks.find((w) => w.start > item.releasedAt);
    if (!after) { count.observing += 1; continue; }
    const key = `${kindOf(item.path)} ${after.week}`;
    groups.set(key, [...(groups.get(key) ?? []), { ...item, after }]);
  }
  const rows = [...groups].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, list]) => {
    const [kind] = key.split(" ");
    const { after } = list[0];
    const controls = [...new Set([...baseline.pages.keys(), ...after.pages.keys()])].filter((p) => kindOf(p) === kind && !changed.has(p));
    return {
      kind, week: after.week, period: `${after.start}〜${after.end}`, pages: list.length,
      before: sum(list.map((i) => i.before ?? EMPTY)), after: sum(list.map((i) => after.pages.get(i.path) ?? EMPTY)),
      controlPages: controls.length,
      controlBefore: sum(controls.map((p) => baseline.pages.get(p) ?? EMPTY)), controlAfter: sum(controls.map((p) => after.pages.get(p) ?? EMPTY)),
    };
  });
  return { ...count, rows };
}

/** 原稿が消えたコミットの日付 = 公開日 (publish-blog.yml が公開後に消す)。残っていれば公開待ち。 */
function articleReleaseDates(since) {
  const dates = new Map();
  let date = null;
  for (const line of git("log", `--since=${since}`, "--diff-filter=D", "--name-only", "--format=@%cs", "--", "contents/blog").split("\n")) {
    if (line.startsWith("@")) date = line.slice(1);
    const slug = line.match(/^contents\/blog\/([^/]+)\/article\.md$/)?.[1];
    if (slug && !dates.has(slug)) dates.set(slug, date);
  }
  return dates;
}

function write(startSha) {
  const week = weeksOnDisk().at(-1);
  const baseline = readWeek(week);
  const diff = git("diff", "--name-only", "--diff-filter=AM", startSha, "HEAD", "--", "contents/blog", datasetDir("metrics.definitions")).split("\n");
  const paths = diff.map((f) => f.match(/^contents\/blog\/([^/]+)\/article\.md$/)?.[1]?.replace(/^/, "/blog/") ?? f.match(/\/metrics\/([a-z0-9-]+)\.ts$/)?.[1]?.replace(/^/, "/ranking/")).filter(Boolean).sort();
  const pages = paths.map((path) => ({ path, before: baseline.pages.get(path) ?? null }));
  writeFileSync(LEDGER, `${JSON.stringify({ startSha: git("rev-parse", startSha).trim(), recordedAt: new Date().toISOString().slice(0, 10), baselineWeek: week, baselinePeriod: { start: baseline.start, end: baseline.end }, rankingReleasedAt: null, pages }, null, 1)}\n`);
  console.log(`書いた: ${pages.length} ページ (変更前 ${baseline.start}〜${baseline.end})`);
}

export function main(argv = process.argv.slice(2)) {
  const at = argv.indexOf("--write");
  if (at >= 0) {
    if (!argv[at + 1]) throw new Error("--write には開始コミットが要る");
    return write(argv[at + 1]);
  }
  const ledger = JSON.parse(readFileSync(LEDGER, "utf8"));
  const released = articleReleaseDates(ledger.recordedAt);
  const items = ledger.pages.map((p) => {
    const slug = p.path.match(/^\/blog\/(.+)$/)?.[1];
    return { ...p, releasedAt: slug ? (existsSync(join(ROOT, "contents/blog", slug, "article.md")) ? null : released.get(slug) ?? null) : ledger.rankingReleasedAt };
  });
  const weeks = weeksOnDisk().filter((w) => w > ledger.baselineWeek).map(readWeek);
  const { waiting, observing, rows } = comparePages(items, readWeek(ledger.baselineWeek), weeks);
  console.log(`成長キューで直した ${items.length} ページ: 公開待ち ${waiting} / 公開後28日の数字を待つ ${observing} / 比べられる ${rows.reduce((n, r) => n + r.pages, 0)}`);
  if (!rows.length) return;
  const cell = (b, a) => `${b.clicks}→${a.clicks} | ${b.impressions}→${a.impressions}`;
  console.log(`変更前 ${ledger.baselinePeriod.start}〜${ledger.baselinePeriod.end}。対照は、同じ種類で直していないページ\n\n| 種類 | 公開後の28日 | ページ数 | クリック | 表示 | 対照のページ数 | 対照のクリック | 対照の表示 |\n|---|---|---:|---|---|---:|---|---|`);
  for (const r of rows) console.log(`| ${r.kind} | ${r.period} | ${r.pages} | ${cell(r.before, r.after)} | ${r.controlPages} | ${cell(r.controlBefore, r.controlAfter)} |`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
