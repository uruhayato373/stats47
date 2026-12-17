/**
 * 広告の手順書・agent・規約の文面が、広告枠の台帳と食い違わないこと。台帳と画面のコードの一致は
 * apps/web/src/lib/__tests__/ad-placements.test.ts が見る (アプリは .claude を読まないので、文面だけここで見る)。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (rel) => readFileSync(new URL(`../../../../${rel}`, import.meta.url), "utf8");

test("自動広告は 2026-11-04 からオンなので、手順書と agent にオフとは書かない", () => {
  for (const rel of [".claude/skills/analytics/adsense-improvement/SKILL.md", ".claude/agents/affiliate-manager.md", ".codex/agents/affiliate-manager.toml"]) {
    assert.doesNotMatch(read(rel), /自動広告[・、]広告インテントはオフ|現在はオフ/, rel);
  }
});

test("320×100 は規約の表でも、受け入れる枠が無いと書く", () => {
  assert.match(read(".claude/rules/affiliate-ads-standards.md"), /\| モバイル横長 \| \*\*320×100\*\* \| モバイル枠 \(今は受け入れる枠が無い/);
});
