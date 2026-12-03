import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "../../../..");
const read = (relative) => readFileSync(resolve(root, relative), "utf8");

// 2026-12-03 オーナー決定で KDP を外した (収益化戦略 §3.4)。週次の計画・レビューが KDP の公開ゲートや
// 公開の入口を書き戻すと、外した投資が毎週の計画に戻ってくる。既刊を直すときの入口は /kdp-publish に残す。
test("weekly review does not regenerate the KDP gate", () => {
  const skill = read(".claude/skills/management/weekly-review/SKILL.md");
  assert.doesNotMatch(skill, /npm run kdp:weekly/);
  assert.match(skill, /KDP は 2026-12-03 のオーナー決定で外した/);
});

test("weekly plan has no KDP publish entry", () => {
  const skill = read(".claude/skills/management/weekly-plan/SKILL.md");
  assert.doesNotMatch(skill, /kdp:weekly-publish/);
  assert.doesNotMatch(skill, /## KDP公開ゲート/);
  assert.match(skill, /KDP は 2026-12-03 のオーナー決定で外した/);
});

test("root scripts expose deterministic gate and guarded publisher", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.scripts["kdp:weekly"], "npm run products:kindle:weekly --workspace=@stats47/product-factory --");
  assert.equal(pkg.scripts["kdp:weekly-publish"], "node .claude/scripts/kdp/kdp-weekly-publish.mjs");
});
