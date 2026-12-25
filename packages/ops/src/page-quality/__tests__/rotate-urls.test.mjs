import assert from "node:assert/strict";
import test from "node:test";
import { prefectureAreaCodeOf } from "../../../../area/mirror/prefectures.cjs";

import { rotateUrls } from "../lib/rotate-urls.ts";

const prefPages = Array.from({ length: 400 }, (_, i) => ({ path: `/municipalities/ranking/metric-${i}/${prefectureAreaCodeOf((i % 47) + 1)}`, template: "other" }));
const always = ["/", "/municipalities/ranking/metric-1", "/areas/13000/cities/13101", "/ranking/x", "/blog/y"].map((path) => ({ path, template: "other" }));
const week = (n) => new Date(Date.UTC(2026, 11, 26) + n * 7 * 24 * 60 * 60 * 1000);

test("巡回する URL は N 週で必ず 1 回ずつ調べる (調べない URL を作らない)", () => {
  const seen = new Map();
  for (let n = 0; n < 8; n++) for (const u of rotateUrls([...always, ...prefPages], 8, week(n)).urls) seen.set(u.path, (seen.get(u.path) ?? 0) + 1);
  for (const u of prefPages) assert.equal(seen.get(u.path), 1, u.path);
  // 県内のページ以外は間引かない
  for (const u of always) assert.equal(seen.get(u.path), 8, u.path);
});

test("見送った件数を返す (黙って減らさない)", () => {
  const r = rotateUrls([...always, ...prefPages], 8, week(0));
  assert.equal(r.rotated, 400);
  assert.equal(r.urls.length + r.deferred, 405);
  assert.ok(r.deferred > 0);
});

test("分割数 1 は全件、不正な分割数は止める", () => {
  assert.equal(rotateUrls([...always, ...prefPages], 1, week(3)).deferred, 0);
  assert.throws(() => rotateUrls(prefPages, 0, week(0)));
});
