import assert from "node:assert/strict";
import test from "node:test";

import { findCommentaryGap } from "../lib/commentary-gap.mjs";

test("キューがまだ知らない新しい公開と、作り直し待ちを数え、済みと対象外は数えない", () => {
  const entries = [
    { rankingKey: "done-key", status: "done" },
    { rankingKey: "stale-key", status: "needs-regen" },
    { rankingKey: "flat-key", status: "not-eligible" },
  ];
  assert.deepEqual(findCommentaryGap(["done-key", "stale-key", "flat-key", "new-key"], entries), ["stale-key", "new-key"]);
});
