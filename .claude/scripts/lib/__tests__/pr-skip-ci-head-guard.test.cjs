"use strict";
// develop→main の PR の先頭が GITHUB_TOKEN で push された記録コミットになり、品質チェックが承認待ち (action_required) で
// 止まっても必須チェックが付くことの契約 (2026-10-25、PR #1176 の先頭 569a88c44)。見張り役 (pr-skip-ci-head-guard.yml) が
// workflow_run で受け、pr-quality-check.yml を workflow_dispatch で起動し直す。
// pull_request_target の 2 job (skip 指定の先頭・マージコミットの skip 指定でのデプロイ) は、GitHub が公開リポジトリで
// pull_request_target を既定で止めた (2026-12-02 強制) ので 2026-12-03 に外した。外したままであることもここで固定する。
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

const ROOT = path.resolve(__dirname, "../../../..");
const GUARD_PATH = path.join(ROOT, ".github/workflows/pr-skip-ci-head-guard.yml");
const QUALITY_PATH = path.join(ROOT, ".github/workflows/pr-quality-check.yml");
const guardText = fs.readFileSync(GUARD_PATH, "utf8");
const guard = yaml.load(guardText);
const qualityText = fs.readFileSync(QUALITY_PATH, "utf8");
const quality = yaml.load(qualityText);

test("見張り役は pull_request_target を使わず、PR のコードを checkout せず、起動に必要な権限だけを持つ", () => {
  assert.equal(guard.on.pull_request_target, undefined, "公開リポジトリでは GitHub が既定で止める (2026-12-02〜)。startup_failure の run を積む");
  assert.deepEqual(Object.keys(guard.jobs), ["redispatch-approval-required", "redispatch-skip-ci-head"]);
  assert.doesNotMatch(guardText, /actions\/checkout/);
  assert.deepEqual(guard.permissions, { actions: "write", contents: "read", "pull-requests": "read" });
});

test("品質チェックは workflow_dispatch でも PR の値を inputs から受け取って動く", () => {
  const inputs = quality.on.workflow_dispatch.inputs;
  assert.equal(inputs.pr_number.required, true);
  assert.equal(inputs.base_sha.required, true);
  assert.ok(quality.on.pull_request, "通常の pull_request の起動は残す");
  // pull_request のイベント値を単独で参照する箇所が残ると、workflow_dispatch では空文字になり差分の基点が壊れる
  const bare = qualityText.match(/\$\{\{ github\.event\.pull_request\.(?:base\.sha|head\.sha|number) \}\}/g) ?? [];
  assert.deepEqual(bare, [], "inputs への切り替え (|| inputs.x / || github.sha) が無い参照");
  assert.equal(quality.jobs["quality-check"].name, "Code Quality Check", "必須チェックの名前を変えない");
});

test("承認待ちで完了した品質チェックを workflow_run で受ける", () => {
  const on = guard.on.workflow_run;
  assert.ok(on, "workflow_run が無い (GITHUB_TOKEN の push では pull_request_target の run が作られない)");
  assert.ok(on.workflows.includes(quality.name), "品質チェックの workflow 名と一致させる");
  assert.deepEqual(on.types, ["completed"]);
});

// 先頭が skip 指定の記録コミットのときは pull_request の run が作られず、承認待ちの workflow_run も出ない
// (CI-SKIPCI-HEAD-BLOCKS-PR-01)。記録コミットを書く workflow の完了を受けて、同じ head で品質チェックを起動し直す。
// 呼び出し専用の workflow (on が workflow_call だけ) は自分の run を持たず、呼び元の run の job として完了する。
// workflow_run は呼び元の名前で届くので、記録コミットを書く呼び出し専用の workflow は呼び元の名前を数える
// (sync-ranking-keys.yml を sync-snapshots.yml と data-refresh.yml が呼ぶ。2026-12-21)。
function recordingWorkflowNames() {
  const dir = path.join(ROOT, ".github/workflows");
  const files = fs.readdirSync(dir).filter((file) => file.endsWith(".yml") && file !== "pr-skip-ci-head-guard.yml").sort();
  const texts = new Map(files.map((file) => [file, fs.readFileSync(path.join(dir, file), "utf8")]));
  const isRecording = (text) => /\[skip ci\]/.test(text) && /git push/.test(text);
  const isCallOnly = (text) => {
    const on = yaml.load(text).on;
    return on && typeof on === "object" && !Array.isArray(on) && Object.keys(on).join() === "workflow_call";
  };
  const names = [];
  for (const [file, text] of texts) {
    if (!isRecording(text)) continue;
    if (!isCallOnly(text)) {
      names.push(yaml.load(text).name);
      continue;
    }
    const callers = [...texts].filter(([, t]) => t.includes(`uses: ./.github/workflows/${file}`)).map(([, t]) => yaml.load(t).name);
    assert.ok(callers.length > 0, `${file} は呼び出し専用だが、呼び元が無い`);
    names.push(...callers);
  }
  return [...new Set(names)];
}

test("skip 指定の記録コミットを push する workflow は、すべて見張り役の workflow_run の対象に入っている", () => {
  const listed = new Set(guard.on.workflow_run.workflows);
  const recording = recordingWorkflowNames();
  assert.ok(recording.length > 0, "走査が空 (検出条件が壊れている)");
  const missing = recording.filter((name) => !listed.has(name));
  assert.deepEqual(missing, [], "記録コミットを書く workflow を一覧へ足す (足さないと先頭を奪われても品質チェックが起動しない)");
  // 一覧に残った名前が実在しない workflow だと、改名したときに黙って効かなくなる
  const all = new Set(fs.readdirSync(path.join(ROOT, ".github/workflows")).filter((f) => f.endsWith(".yml"))
    .map((f) => yaml.load(fs.readFileSync(path.join(ROOT, ".github/workflows", f), "utf8")).name));
  assert.deepEqual([...listed].filter((name) => !all.has(name)), [], "一覧に実在しない workflow 名がある");
});

test("skip 指定の先頭は、同じ SHA に品質チェックの run が無いときだけ起動し直す (権限は広げない)", () => {
  const job = guard.jobs["redispatch-skip-ci-head"];
  assert.ok(job.if.includes("github.event.workflow_run.head_repository.full_name == github.repository"));
  assert.ok(job.if.includes(`github.event.workflow_run.name != '${quality.name}'`), "品質チェック自身の完了では動かない (連鎖しない)");
  assert.equal(job.concurrency["cancel-in-progress"], false, "判定を 1 本ずつ行う");
  const run = job.steps.map((step) => step.run ?? "").join("\n");
  assert.match(run, /pulls\?state=open&base=main&head=\$\{REPO%%\/\*\}:develop/);
  assert.match(run, /commits\/\$PR_HEAD" --jq '\.commit\.message' \| grep -qiE/, "先頭のメッセージが skip 指定か確かめる");
  assert.match(run, /workflows\/pr-quality-check\.yml\/runs\?head_sha=\$\{PR_HEAD\}/, "先頭の SHA の run の有無を見る");
  assert.match(run, /if \[ "\$RUNS" != "0" \]; then/, "run が既にあれば起動しない");
  assert.match(run, /gh workflow run pr-quality-check\.yml --repo "\$REPO" --ref develop -f pr_number="\$PR_NUMBER" -f base_sha="\$BASE_SHA"/);
  assert.doesNotMatch(run, /\$\{\{/, "式を run の中へ展開しない (env 経由のみ)");
});

test("起動し直すのは pull_request 由来・承認待ち・develop・同じリポジトリの run だけ", () => {
  const job = guard.jobs["redispatch-approval-required"];
  assert.ok(job, "承認待ちを起動し直す job が無い");
  for (const condition of [
    "github.event_name == 'workflow_run'",
    "github.event.workflow_run.event == 'pull_request'",
    "github.event.workflow_run.conclusion == 'action_required'",
    "github.event.workflow_run.head_branch == 'develop'",
    "github.event.workflow_run.head_repository.full_name == github.repository",
  ]) assert.ok(job.if.includes(condition), condition);
  // workflow_dispatch で起動した run は event が pull_request ではないので、起動し直しが連鎖しない
  assert.doesNotMatch(job.if, /workflow_dispatch/);
});

test("承認待ちの run が今の PR の先頭のときだけ、PR 番号と base の SHA を渡して起動する", () => {
  const run = guard.jobs["redispatch-approval-required"].steps.map((step) => step.run ?? "").join("\n");
  assert.match(run, /pulls\?state=open&base=main&head=\$\{REPO%%\/\*\}:develop/, "open な develop→main の PR を探す");
  assert.match(run, /if \[ "\$PR_HEAD" != "\$HEAD_SHA" \]; then/, "古い先頭の承認待ちでは起動しない");
  assert.match(run, /gh workflow run pr-quality-check\.yml --repo "\$REPO" --ref develop -f pr_number="\$PR_NUMBER" -f base_sha="\$BASE_SHA"/);
});
