import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createServer } from "node:http";

import { chromium } from "playwright";

import { createBrowserMeasurementSession, errorFinding } from "../lib/measure-browser.ts";

// 2026-12-12 の監査は /geo の console_errors を件数だけ残し、原因 (外部の広告の通信の切断) を後から追えなかった
test("エラーの文面を 1 行に詰め、読み込み元のクエリを落とす", () => {
  assert.equal(errorFinding("console_error", "a\n  b", "https://x.test/s.js?id=1"), "console_error: a b (https://x.test/s.js)");
  assert.equal(errorFinding("page_error", "x".repeat(300)).length, "page_error: ".length + 200);
});

const BROWSER_MISSING = existsSync(chromium.executablePath()) ? false : "Chromium が無い環境では走らせない (npx playwright install chromium で入る)";

test("自サイトのエラーは文面ごと数える", { skip: BROWSER_MISSING }, async () => {
  const server = createServer((_, res) => {
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.end("<title>t</title><link rel='icon' href='data:,'><h1>x</h1><script>console.error('自サイトの失敗'); throw new Error('実行時の失敗')</script>");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const session = await createBrowserMeasurementSession();
  try {
    const result = await session.measure(`http://127.0.0.1:${server.address().port}/`, { runs: 1 });
    assert.equal(result.console_errors, 1);
    assert.equal(result.page_errors, 1);
    assert.ok(result.ui_findings.some((f) => f.startsWith("console_error: 自サイトの失敗")));
    assert.ok(result.ui_findings.includes("page_error: 実行時の失敗"));
  } finally {
    await session.close();
    server.close();
  }
});
