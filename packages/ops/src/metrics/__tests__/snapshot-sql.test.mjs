import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { datasetDir, datasetPath } from "../../../../../config/datasets.mjs";
import { parseSqlArgs, querySnapshots } from "../snapshot-sql.mjs";

let root;
const put = (path, body) => {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof body === "string" ? body : JSON.stringify(body));
};

before(() => {
  root = mkdtempSync(join(tmpdir(), "snapshot-sql-"));
  const gsc = datasetDir("gsc.snapshots");
  const ga4 = datasetDir("ga4.snapshots");
  const head = "clicks,impressions,ctr,position";
  put(`${gsc}/2026-W29/pages.csv`, `page,${head}\nhttps://stats47.jp/blog/rice,3,30,0.1,5\n`);
  put(`${gsc}/2026-W50/pages.csv`, `page,${head}\nhttps://stats47.jp/blog/rice,8,80,0.1,4\nhttps://stats47.jp/blog/rice#top,2,20,0.1,6\n`);
  put(`${gsc}/2026-W50/queries.csv`, `query,${head}\n"米, ""収穫量""",1,10,0.1,3\n`);
  put(`${gsc}/2026-W50/summary.json`, { rolling28d: { periodStart: "2026-11-13", periodEnd: "2026-12-10" } });
  const ga4Csv = "pagePath,screenPageViews,activeUsers,averageSessionDuration,engagementRate\n/blog/rice,50,40,12.5,0.7\n";
  put(`${ga4}/2026-W49/pages-clean.csv`, ga4Csv);
  put(`${ga4}/2026-W49/pages-clean.meta.json`, { status: "failed" });
  put(`${ga4}/2026-W50/pages-clean.csv`, ga4Csv);
  put(`${ga4}/2026-W50/pages-clean.meta.json`, { status: "ok", periodStart: "2026-11-15", periodEnd: "2026-12-12" });
  put(datasetPath("blog.articles"), {
    articles: [
      { slug: "rice", title: "米", status: "published", rankingKeys: ["rice-harvest", "rice-price"] },
      { slug: "unseen", title: "検索に出ない記事", status: "published" },
    ],
  });
});
after(() => rmSync(root, { recursive: true, force: true }));

const rows = (sql) => querySnapshots(root, sql).rows.map((row) => ({ ...row }));

test("記事台帳と GSC を path で結べる (# 違いの URL は同じ path に集まり、検索に出ない記事も残る)", () => {
  assert.deepEqual(
    rows(`select a.slug, sum(g.clicks) clicks from articles a
          left join gsc_pages_28d g on g.path = a.path and g.week = '2026-W50' group by 1 order by 1`),
    [{ slug: "rice", clicks: 10 }, { slug: "unseen", clicks: null }],
  );
});

test("期間の記録が無い週は期間を null にし、推測で埋めない", () => {
  assert.deepEqual(rows("select distinct week, period_start, period_end from gsc_pages_28d order by 1"), [
    { week: "2026-W29", period_start: null, period_end: null },
    { week: "2026-W50", period_start: "2026-11-13", period_end: "2026-12-10" },
  ]);
});

test("取得に失敗した週の GA4 は、古い CSV が残っていても読まない", () => {
  assert.deepEqual(rows("select week, surface, page_views from ga4_pages_28d"), [{ week: "2026-W50", surface: "blog", page_views: 50 }]);
});

test("引用符とカンマを含む検索語・記事のランキングキーを読める", () => {
  assert.deepEqual(rows("select query from gsc_queries_28d"), [{ query: '米, "収穫量"' }]);
  assert.equal(rows("select * from article_ranking_keys").length, 2);
});

test("28 日の表を week なしで集計すると警告し、week があれば警告しない", () => {
  assert.equal(querySnapshots(root, "select sum(clicks) from gsc_pages_28d").warnings.length, 1);
  assert.equal(querySnapshots(root, "select week, sum(clicks) from gsc_pages_28d group by 1").warnings.length, 0);
});

test("ファイルを作れる文と、黙って捨てられる 2 文目を拒む", () => {
  const before = readdirSync(root);
  assert.throws(() => querySnapshots(root, `attach '${join(root, "x.db")}' as x`), /SELECT/);
  assert.throws(() => querySnapshots(root, `vacuum into '${join(root, "y.db")}'`), /SELECT/);
  assert.throws(() => querySnapshots(root, "select 1; select 2"), /1 文だけ/);
  assert.deepEqual(readdirSync(root), before);
  assert.equal(querySnapshots(root, "select 1 as n; -- 終わり\n").rows.length, 1);
});

test("数値の列が壊れていたら 0 にせず落とす", () => {
  const path = `${datasetDir("gsc.snapshots")}/2026-W51/pages-finalized7d.csv`;
  put(path, "page,clicks,impressions,ctr,position\nhttps://stats47.jp/,,10,0.1,5\n");
  assert.throws(() => querySnapshots(root, "select * from gsc_pages_7d"), /clicks が数値ではない/);
});

test("引数: SQL と --file は片方だけ、不正な値は拒む", () => {
  assert.deepEqual(parseSqlArgs(["select 1", "--limit", "0"]), { sql: "select 1", file: "", limit: 0, format: "csv", tables: false });
  assert.equal(parseSqlArgs(["--tables"]).tables, true);
  for (const argv of [[], ["select 1", "--file", "q.sql"], ["select", "1"], ["select 1", "--limit", "x"], ["select 1", "--format", "xml"], ["--help"]]) {
    assert.throws(() => parseSqlArgs(argv));
  }
});
