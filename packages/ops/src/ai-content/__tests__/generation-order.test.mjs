/**
 * 日次生成の順番のテスト。
 *   node --test packages/ops/src/ai-content/__tests__/generation-order.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { orderForGeneration } from "../lib/generation-order.mjs";

test("解説の無いページを、表示回数の多い年が古いだけのページより先に出す", () => {
  const entries = [
    { rankingKey: "stale-big", reason: "stale-year", impressions: 5000 },
    { rankingKey: "missing-small", reason: "missing", impressions: 3 },
    { rankingKey: "missing-big", reason: "missing", impressions: 900 },
    { rankingKey: "stale-small", reason: "stale-year", impressions: 10 },
  ];
  assert.deepEqual(
    orderForGeneration(entries).map((e) => e.rankingKey),
    ["missing-big", "missing-small", "stale-big", "stale-small"],
  );
});

test("元の配列は変えない", () => {
  const entries = [
    { rankingKey: "a", reason: "stale-year", impressions: 1 },
    { rankingKey: "b", reason: "missing", impressions: 1 },
  ];
  orderForGeneration(entries);
  assert.equal(entries[0].rankingKey, "a");
});
