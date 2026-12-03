import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import yaml from "js-yaml";

const files = [".github/workflows/affiliate-dashboard-refresh.yml"];

// 広告そのものを変える操作 (提携申請・広告コード適用・広告 R2 push) は workflow に置かない (週次 GA4 の workflow は 2026-12-03 に廃止)
const FORBIDDEN_AD_MUTATIONS = /affiliate-apply|a8-browser[^\n]*apply|push-affiliate|wrangler r2/;

test(`${files[0]}は観測artifactだけで外部変更しない`, () => {
  const source = readFileSync(files[0], "utf8");
  assert.match(source, /permissions:\s*\n\s*contents: read/);
  assert.match(source, /upload-artifact/);
  assert.doesNotMatch(source, /\bgit\s+(push|commit)\b/);
  assert.doesNotMatch(source, FORBIDDEN_AD_MUTATIONS);
});

test("adminと単体HTMLは同じportfolio view modelを使う", () => {
  const admin = readFileSync("apps/admin/lib/server/ads.ts", "utf8");
  const dashboard = readFileSync(".claude/scripts/ads/build-affiliate-dashboard.ts", "utf8");
  assert.match(admin, /buildAffiliatePortfolioViewModel/);
  assert.match(dashboard, /buildAffiliatePortfolioViewModel/);
});

test("変更したworkflowはYAMLとして解釈できる", () => {
  for (const file of files) {
    const parsed = yaml.load(readFileSync(file, "utf8"));
    assert.equal(typeof parsed, "object", file);
  }
});
