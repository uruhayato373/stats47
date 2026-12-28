const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");

/** 守る意図: オーナー本人の承認なしに main 宛ての PR を開いたりマージしたりできない。承認の判定は packages/ops/src/ci/__tests__/release-approval.test.mjs */
const HOOK = path.resolve(__dirname, "../../../hooks/pre-bash-safety.js");
const denied = (command) => {
  const { stdout } = spawnSync("node", [HOOK], { input: JSON.stringify({ tool_input: { command } }), encoding: "utf8" });
  return stdout.includes('"permissionDecision":"deny"');
};

test("main 宛ての PR の作成を止める", () => {
  assert.equal(denied('gh pr create --base main --head develop --title "x"'), true);
  assert.equal(denied("git push origin develop && gh pr create --head develop --base=main"), true);
});

test("PR のマージを止める", () => {
  assert.equal(denied("gh pr merge 1244 --merge"), true);
  assert.equal(denied("cd repo && gh pr merge 1244 --auto"), true);
});

test("環境変数の自己申告では通さない (2026-12-28)", () => {
  assert.equal(denied('OWNER_APPROVED_RELEASE=1 gh pr create --base main --head develop --title "x"'), true);
  assert.equal(denied("OWNER_APPROVED_RELEASE=1 gh pr merge 1244 --merge"), true);
  assert.equal(denied("gh workflow run deploy-workers.yml --ref main"), true);
  assert.equal(denied("git push origin HEAD:refs/heads/main"), true);
});

test("MCP のマージと main 宛ての PR も止める", () => {
  const hook = path.resolve(__dirname, "../../../hooks/pre-mcp-release.mjs");
  const run = (input) => spawnSync("node", [hook], { input, encoding: "utf8" }).stdout;
  const call = (tool_name, tool_input) => run(JSON.stringify({ tool_name, tool_input }));
  assert.match(call("mcp__github__create_pull_request", { base: "main" }), /"deny"/);
  assert.match(call("mcp__ccd_pr__set_auto_merge", { enabled: true }), /"deny"/);
  assert.equal(call("mcp__github__create_pull_request", { base: "develop" }), "");
  assert.match(run("not json"), /"deny"/, "判定できないときは止める");
});

test("git add -A / --all / . は止め、ファイルを名指しした git add は後ろのコマンドの -A で止めない", () => {
  for (const command of ["git add -A", "git add --all", "git add .", "git add foo.txt -A", "cd repo && git add .", "git add a.txt; git add -A"]) {
    assert.equal(denied(command), true, command);
  }
  // 区切り (&& ; |) の向こうの -A は別のコマンドの引数 (CI-TOOLING-FOLLOWUP-03)
  for (const command of [
    "git add a.txt && git diff --cached | grep -A 30 foo",
    "git add a.txt b.txt; grep -A 3 x y",
    "git add a.txt | cat -A",
    "git add ./a.txt",
  ]) {
    assert.equal(denied(command), false, command);
  }
});

test("読み取りと develop 宛ての PR は止めない", () => {
  assert.equal(denied("gh pr view 1244"), false);
  assert.equal(denied("gh pr list --base main"), false);
  assert.equal(denied("gh pr create --draft --base develop --head x"), false);
});

test("rm -rf はルート・ホームとその中を止め、Claude の一時領域の配下だけを通す (CI-TOOLING-FOLLOWUP-02 の案 a)", () => {
  const rmrf = (target) => ["rm", "-rf", target].join(" ");
  for (const command of [
    rmrf("/"),
    rmrf("~"),
    rmrf("~/stats47"),
    rmrf("/Users/someone"),
    rmrf("/Users/someone/stats47/data"),
    rmrf("/private/tmp"),
    rmrf("/private/tmp/claude-501/../../etc"),
    `${rmrf("/private/tmp/claude-501/x")} /Users/someone`,
  ]) {
    assert.equal(denied(command), true, command);
  }
  for (const command of [
    rmrf("/private/tmp/claude-501/-Users-x/abc/scratchpad/wt"),
    rmrf("/tmp/claude-501/scratchpad/out"),
    `cd /x && ${rmrf("/private/tmp/claude-501/a")} /private/tmp/claude-501/b`,
    rmrf("build"),
  ]) {
    assert.equal(denied(command), false, command);
  }
});
