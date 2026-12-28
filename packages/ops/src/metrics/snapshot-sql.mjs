/**
 * 週次の計測記録 (GSC・GA4) と記事台帳を `:memory:` の SQLite に載せ、SQL で横断して引く。
 *
 * 正本は git の data/ のまま。DB はプロセスの終了で消える計算手段で、ファイルには書かない (data-storage.md)。
 * 表の名前に集計期間 (28d / 7d) を入れる。28d の表は各週の行が直近 28 日の合計で、隣の週と 21 日重なるため、
 * 週をまたいで足すと同じ日を重ねて数える (期間契約: periods.mjs)。
 *
 * テスト: __tests__/snapshot-sql.test.mjs
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parse } from "csv-parse/sync";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { PAGES_FINALIZED_FILE, QUERIES_FINALIZED_FILE } from "./lib/gsc-demand.mjs";
import { readJson } from "../shared/node-io.mjs";
import { classifyPageSurface } from "./page-type.mjs";
import { readCsvParts } from "./lib/csv-parts.cjs";

export const DEFAULT_LIMIT = 200;

/** ページの URL か pagePath → 結合に使う path (host・query・# を外す) */
const toPath = (page) => page.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0] || "/";
const pageColumns = (page) => {
  const path = toPath(page);
  return [page, path, classifyPageSurface(path)];
};

const GSC_VALUES = ["clicks", "impressions", "ctr", "position"];
/** GSC の期間は summary.json が持つ。2026-W29 以前は summary.json が無く、期間が分からないので null にする */
const gscPeriod = (key) => (dir) => {
  const path = join(dir, "summary.json");
  return (existsSync(path) && readJson(path)[key]) || {};
};
/** 取得に失敗した週は、前回の CSV が残っていても使わない (meta の status が正本) */
const ga4Period = (dir) => {
  const meta = readJson(join(dir, "pages-clean.meta.json"));
  return meta.status === "ok" ? meta : null;
};

const weekly = (dataset, file, period, dimension, values, columns, dims) => ({
  columns: ["week", "period_start", "period_end", ...columns],
  *rows(root) {
    const base = join(root, datasetDir(dataset));
    for (const week of readdirSync(base).sort()) {
      const path = join(base, week, file);
      if (!existsSync(path)) continue;
      const span = period(join(base, week));
      if (!span) continue;
      for (const row of parse(readCsvParts(path), { columns: true, skip_empty_lines: true })) {
        const numbers = values.map((name) => {
          const value = Number(row[name]);
          if (!row[name] || Number.isNaN(value)) throw new Error(`${path}: ${name} が数値ではない (${row[name]})`);
          return value;
        });
        yield [week, span.periodStart ?? null, span.periodEnd ?? null, ...dims(row[dimension]), ...numbers];
      }
    }
  },
});

const gscPages = (file, key) =>
  weekly("gsc.snapshots", file, gscPeriod(key), "page", GSC_VALUES, ["page", "path", "surface", ...GSC_VALUES], pageColumns);
const gscQueries = (file, key) =>
  weekly("gsc.snapshots", file, gscPeriod(key), "query", GSC_VALUES, ["query", ...GSC_VALUES], (query) => [query]);
const articles = (root) => readJson(join(root, datasetPath("blog.articles"))).articles;

/** 表の名前 → 列と行。クエリに名前が出てくる表だけを読む */
export const TABLES = {
  gsc_pages_28d: gscPages("pages.csv", "rolling28d"),
  gsc_pages_7d: gscPages(PAGES_FINALIZED_FILE, "finalized7d"),
  gsc_queries_28d: gscQueries("queries.csv", "rolling28d"),
  gsc_queries_7d: gscQueries(QUERIES_FINALIZED_FILE, "finalized7d"),
  // GA4 は KPI と同じ日本からの閲覧だけ (raw の pages.csv は汚染の監視専用で、判断に使わない)
  ga4_pages_28d: weekly(
    "ga4.snapshots",
    "pages-clean.csv",
    ga4Period,
    "pagePath",
    ["screenPageViews", "activeUsers", "averageSessionDuration", "engagementRate"],
    ["page", "path", "surface", "page_views", "active_users", "avg_session_seconds", "engagement_rate"],
    pageColumns,
  ),
  articles: {
    columns: ["slug", "path", "title", "status", "published_at", "updated_at"],
    *rows(root) {
      for (const a of articles(root)) {
        yield [a.slug, `/blog/${a.slug}`, a.title ?? null, a.status, a.publishedAt ?? null, a.updatedAt ?? null];
      }
    },
  },
  article_ranking_keys: {
    columns: ["slug", "ranking_key"],
    *rows(root) {
      for (const a of articles(root)) for (const key of a.rankingKeys ?? []) yield [a.slug, key];
    },
  },
};

const mentions = (sql, word) => new RegExp(`\\b${word}\\b`, "i").test(sql);

/**
 * SELECT を 1 文だけ実行する。
 * @param {string} root リポジトリのルート
 * @param {string} sql
 * @returns {{ rows: Record<string, unknown>[], warnings: string[] }}
 */
export function querySnapshots(root, sql) {
  // ATTACH や VACUUM INTO はファイルを作れるので、読み取りの文だけを通す
  if (!/^\s*(select|with)\b/i.test(sql)) throw new Error("SELECT か WITH で始まる文だけを実行できる");
  const used = Object.keys(TABLES).filter((name) => mentions(sql, name));
  const db = new DatabaseSync(":memory:");
  try {
    for (const name of used) {
      const { columns, rows } = TABLES[name];
      db.exec(`create table ${name} (${columns.join(", ")}); begin`);
      const insert = db.prepare(`insert into ${name} values (${columns.map(() => "?").join(", ")})`);
      for (const row of rows(root)) insert.run(...row);
      // 記事との突き合わせ (path) は索引が無いと総当たりになる
      if (columns.includes("path")) db.exec(`create index ${name}_path on ${name} (path)`);
      db.exec("commit");
    }
    const statement = db.prepare(sql);
    // prepare は 1 文目だけを読み、残りを黙って捨てる
    const rest = sql.slice(sql.indexOf(statement.sourceSQL) + statement.sourceSQL.length);
    if (rest.replace(/--.*$/gm, "").replace(/[\s;]/g, "")) throw new Error("一度に実行できるのは 1 文だけ");
    const warnings = used
      .filter((name) => name.endsWith("_28d") && !mentions(sql, "week"))
      .map((name) => `${name} は週ごとに直近 28 日の合計を持ち、隣の週と 21 日重なる。week で 1 週に絞るか、week ごとに分けて集計する`);
    return { rows: statement.all(), warnings };
  } finally {
    db.close();
  }
}

/** argv → { sql, file, limit, format, tables } */
export function parseSqlArgs(argv) {
  const opts = { sql: "", file: "", limit: DEFAULT_LIMIT, format: "csv", tables: false };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`${flag} に値が無い`);
      return value;
    };
    if (flag === "--tables") opts.tables = true;
    else if (flag === "--file") opts.file = next();
    else if (flag === "--limit") opts.limit = Number(next());
    else if (flag === "--format") opts.format = next();
    else if (flag.startsWith("--")) throw new Error(`不明な引数: ${flag}`);
    else if (opts.sql) throw new Error("SQL は 1 つの引数として引用符で囲む");
    else opts.sql = flag;
  }
  if (!Number.isInteger(opts.limit) || opts.limit < 0) throw new Error("--limit は 0 以上の整数 (0 は全件)");
  if (!["csv", "json"].includes(opts.format)) throw new Error("--format は csv か json");
  if (!opts.tables && Boolean(opts.sql) === Boolean(opts.file)) throw new Error("SQL か --file のどちらか 1 つを渡す");
  return opts;
}
