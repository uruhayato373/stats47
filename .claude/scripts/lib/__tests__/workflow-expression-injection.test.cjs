"use strict";
// run: の中へ workflow_dispatch の入力 (inputs.* / github.event.inputs.*) を式のまま展開すると、入力の文字列がシェルとして
// 解釈される (式インジェクション)。env: に受けて "$VAR" で読む形に統一した状態を固定する (ACTIONS-EXPRESSION-INJECTION-01・
// 2026-12-17 に残り 13 箇所を env 経由にして 0 件)。手本は data-refresh.yml。
// 仕様の出典: https://docs.github.com/en/actions/reference/security/secure-use#use-an-intermediate-environment-variable
// (未取得: オフライン作業。実在は docs の「Good practices for mitigating script injection attacks」節)
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

const DIR = path.resolve(__dirname, "../../../../.github/workflows");
const EXPRESSION = /\$\{\{[^}]*\b(?:github\.event\.inputs|inputs)\.[^}]*\}\}/g;

function runStepsWithInputExpressions() {
  const hits = [];
  for (const file of fs.readdirSync(DIR).sort()) {
    if (!file.endsWith(".yml")) continue;
    const doc = yaml.load(fs.readFileSync(path.join(DIR, file), "utf8"));
    for (const [jobId, job] of Object.entries(doc.jobs ?? {})) {
      for (const [index, step] of (job.steps ?? []).entries()) {
        const found = typeof step.run === "string" ? step.run.match(EXPRESSION) : null;
        if (found) hits.push(`${file} ${jobId} step#${index}: ${found.join(" | ")}`);
      }
    }
  }
  return hits;
}

test("run: の中に inputs の式が直接展開されていない (env: 経由にする)", () => {
  assert.deepEqual(runStepsWithInputExpressions(), []);
});

test("検出の正規表現は inputs.x と github.event.inputs.x の両方を拾う (走査が空でない)", () => {
  assert.ok("echo ${{ inputs.a || 'b' }}".match(EXPRESSION));
  assert.ok("echo ${{ github.event.inputs.a }}".match(EXPRESSION));
  assert.equal("echo ${{ github.event_name }}".match(EXPRESSION), null);
  assert.equal("echo ${{ steps.x.outputs.inputs_count }}".match(EXPRESSION), null);
});
