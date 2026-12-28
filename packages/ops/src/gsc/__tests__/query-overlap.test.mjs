import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { findOverlaps, kindOf, latestWeek, readPageQueries } from "../query-overlap.mjs";

const row = (path, query, impressions, clicks = 0) =>
  ({ page: `https://stats47.jp${path}`, query, impressions: String(impressions), clicks: String(clicks) });

test("2語以上で重なる組だけを、少ない側の表示の多い順に出す", () => {
  const { pairs } = findOverlaps([
    row("/blog/a", "q1", 100, 3), row("/blog/b", "q1", 20),
    row("/blog/a", "q2", 15), row("/blog/b", "q2", 400, 1),
    row("/blog/a", "q3", 9000), row("/blog/c", "q3", 5000),
    row("/ranking/x", "q4", 60), row("/blog/a", "q4", 60), row("/ranking/x", "q5", 60), row("/blog/a", "q5", 60),
  ]);
  assert.deepEqual(pairs.map((p) => [p.a, p.b, p.shared]), [["/blog/a", "/ranking/x", 120], ["/blog/a", "/blog/b", 35]]);
  assert.deepEqual([pairs[1].clicksA, pairs[1].clicksB], [3, 1]);
});

test("見出し付きURLを別ページに数えず、わずかな表示と他サイトを除く", () => {
  const same = ["q1", "q2"].flatMap((q) => [row("/blog/a", q, 50), row("/blog/a#h", q, 50)]);
  assert.equal(findOverlaps(same).pairs.length, 0);
  const small = ["q1", "q2"].flatMap((q) => [row("/blog/a", q, 50), row("/blog/b", q, 9)]);
  assert.equal(findOverlaps(small).pairs.length, 0);
  const other = ["q1", "q2"].flatMap((q) => [row("/blog/a", q, 50), { ...row("/x", q, 50), page: "https://example.com/x" }]);
  assert.equal(findOverlaps(other).pairs.length, 0);
});

test("壊れた数値を0として扱わない", () => {
  assert.throws(() => findOverlaps([row("/blog/a", "q", "x")]), /数値でない/);
});

test("全国版と県内版は市区町村どうしとして分類する", () => {
  assert.equal(kindOf("/municipalities/ranking/k", "/municipalities/ranking/k/04000"), "municipalities/ranking どうし");
  assert.equal(kindOf("/ranking/k", "/blog/k"), "blog と ranking");
});

test("最新の週と分冊を読み、引用符の中のカンマで列をずらさない", () => {
  const dir = mkdtempSync(join(tmpdir(), "overlap-"));
  for (const week of ["2026-W01", "2026-W02", "2026-W03"]) mkdirSync(join(dir, week));
  const head = "page,query,clicks,impressions,ctr,position\n";
  writeFileSync(join(dir, "2026-W01/page-queries.csv"), head);
  writeFileSync(join(dir, "2026-W02/page-queries.csv"), `${head}https://stats47.jp/blog/a,"1,000人 多い",1,20,0.05,3\n`);
  writeFileSync(join(dir, "2026-W02/page-queries.part2.csv"), `${head}https://stats47.jp/blog/b,q,0,30,0,3\n`);
  assert.equal(latestWeek(dir), "2026-W02");
  const rows = readPageQueries("2026-W02", dir);
  assert.deepEqual(rows.map((r) => [r.query, r.impressions]), [["1,000人 多い", "20"], ["q", "30"]]);
  assert.throws(() => readPageQueries("2026-W01", dir), /行が無い/);
});
