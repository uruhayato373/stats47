import assert from "node:assert/strict";
import { test } from "node:test";

import { comparePages, kindOf } from "../growth-pages.mjs";

const row = (clicks, impressions) => ({ clicks, impressions, position: 5 });
const week = (name, start, end, pages) => ({ week: name, start, end, pages: new Map(Object.entries(pages)) });
const baseline = week("2026-W51", "2026-11-20", "2026-12-17", { "/blog/a": row(10, 100), "/blog/c": row(20, 200) });
const mixed = week("2027-W03", "2026-12-25", "2027-01-21", { "/blog/a": row(99, 999) });
const clean = week("2027-W04", "2027-01-01", "2027-01-28", { "/blog/a": row(15, 120), "/blog/c": row(22, 210) });

test("公開日をまたぐ28日は使わず、公開の翌日以降だけの最初の週と比べる", () => {
  const { rows } = comparePages([{ path: "/blog/a", before: row(10, 100), releasedAt: "2026-12-30" }], baseline, [mixed, clean]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].week, "2027-W04");
  assert.deepEqual([rows[0].before.clicks, rows[0].after.clicks], [10, 15]);
});

test("直していない同じ種類のページを対照に置き、直したページを対照に混ぜない", () => {
  const items = [{ path: "/blog/a", before: row(10, 100), releasedAt: "2026-12-30" }, { path: "/blog/c", before: row(20, 200), releasedAt: null }];
  assert.equal(comparePages(items, baseline, [clean]).rows[0].controlPages, 0);
  const only = comparePages(items.slice(0, 1), baseline, [clean]).rows[0];
  assert.deepEqual([only.controlPages, only.controlBefore.clicks, only.controlAfter.clicks], [1, 20, 22]);
});

test("公開待ちと、公開後28日に満たないものは数字を出さない", () => {
  const items = [{ path: "/blog/a", releasedAt: null }, { path: "/blog/b", releasedAt: "2027-01-10" }];
  assert.deepEqual(comparePages(items, baseline, [mixed, clean]), { waiting: 1, observing: 1, rows: [] });
});

test("県別や # 付きの URL は比べない", () => {
  assert.equal(kindOf("/ranking/total-population"), "ranking");
  assert.equal(kindOf("/blog/a#x"), null);
  assert.equal(kindOf("/areas/01000/ranking/x"), null);
});
