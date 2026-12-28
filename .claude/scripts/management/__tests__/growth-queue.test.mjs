import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { growthChecks } from "../../../../packages/ops/src/management/growth-queue.mjs";

// packages のテストは .claude を読めない (check-claude-boundary)。レビューの配線と手順書を読む分だけをここに置く
test("両レビューの契約と実行手順がキューを参照する", () => {
  const read = path => readFileSync(new URL("../../../../" + path, import.meta.url), "utf8");
  const { cadences } = JSON.parse(read(".claude/config/review-wiring.json"));
  for (const type of ["weekly", "monthly"]) {
    const cmd = "npm run growth:queue -- review";
    assert.ok(cadences[type].inputs.some(input => input.run === cmd));
    assert.ok(read(cadences[type].skill).includes(cmd + (type === "weekly" ? " YYYY-Www" : " YYYY-MM")));
    assert.match(read(cadences[type].skill), /growth-focus:/);
  }
});

test("実行台帳だけではレビュー全体を起動せず、複数の変更は検査ごとに1回にまとめる", () => {
  const ledger = ".claude/state/growth-queue/ledger.json";
  assert.deepEqual(growthChecks([ledger]).local, ["npm run check-datasets"]);
  assert.deepEqual(growthChecks(["packages/ops/src/management/growth-queue.mjs"]).local, ["npm run growth:test"]);
  const mixed = growthChecks([ledger, "data/metrics/example.ts", ".claude/config/review-wiring.json",
    ".claude/skills/management/weekly-review/SKILL.md", ".claude/scripts/management/growth-queue.mjs", ledger]);
  assert.equal(mixed.count, 5);
  assert.deepEqual(mixed.local, ["npm run docs:fix", "npm run docs:check", "npm run check-datasets",
    "npm run growth:test", "npm run review-cadence:test"]);
});
