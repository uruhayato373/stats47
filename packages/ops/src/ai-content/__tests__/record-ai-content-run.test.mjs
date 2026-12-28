import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { recordAiContentRun } from "../record-ai-content-run.mjs";

const report = {
  version: 1,
  completedAt: "2026-08-30T01:00:00.000Z",
  model: "claude-sonnet",
  resolvedModel: "claude-sonnet-5-5",
  targets: 3,
  counters: { ok: 2, rejected: 1, fail: 0, skip: 0 },
  requests: { author: 4, critic: 3, total: 7 },
  usage: { inputTokens: 100, outputTokens: 200, thinkingTokens: 30, totalTokens: 330 },
  results: [],
};

test("history を run_id で upsert し LATEST を更新する", () => {
  const dir = mkdtempSync(join(tmpdir(), "record-ai-content-run-"));
  try {
    const historyPath = join(dir, "history.csv");
    const latestPath = join(dir, "LATEST.md");
    recordAiContentRun({ report, runId: "123", historyPath, latestPath });
    recordAiContentRun({
      report: { ...report, counters: { ...report.counters, ok: 3, rejected: 0 } },
      runId: "123",
      historyPath,
      latestPath,
    });

    const history = readFileSync(historyPath, "utf8").trim().split("\n");
    assert.equal(history.length, 2, "header + 1 run only");
    assert.match(history[1], /123,claude-sonnet-5-5,3,3,0/);
    assert.match(readFileSync(latestPath, "utf8"), /PASS: 3/);
    assert.doesNotMatch(readFileSync(latestPath, "utf8"), /prompt.*\{/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("過去の Gemini 経路だけが使った列は残し、新しい行では空欄にする", () => {
  const dir = mkdtempSync(join(tmpdir(), "record-ai-content-run-"));
  try {
    const historyPath = join(dir, "history.csv");
    recordAiContentRun({ report, runId: "123", historyPath, latestPath: join(dir, "LATEST.md") });
    const [header, row] = readFileSync(historyPath, "utf8").trim().split("\n").map((line) => line.split(","));
    for (const name of ["quota_failures", "preflight_requests", "preflight_status"]) {
      assert.equal(row[header.indexOf(name)], "", name);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
