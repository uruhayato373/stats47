const assert = require("node:assert/strict");
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

/**
 * 守る意図: 共有の作業ツリーで、別の作業者が git add したファイルを自分のコミットに入れない
 * (2026-12-16 の 6711746ab)。自分が名指ししたもの・マージ・パスを指定したコミットは止めない。
 */
const HOOK = path.resolve(__dirname, "../../../hooks/pre-bash-safety.js");

test("名指ししていないファイルが索引にあるコミットだけを止める", (t) => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "foreign-staged-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: dir, stdio: "ignore" });
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "0");
  fs.mkdirSync(path.join(dir, "sub"));
  for (const f of ["mine.md", "theirs.md", "sub/a.md"]) fs.writeFileSync(path.join(dir, f), "x");
  const reason = (command, cwd = dir) => {
    const { stdout } = spawnSync("node", [HOOK], { input: JSON.stringify({ cwd, tool_input: { command } }), encoding: "utf8" });
    return stdout.includes('"permissionDecision":"deny"') ? stdout : "";
  };

  assert.equal(reason('git commit -m "x"'), "", "索引が空なら止めない");
  git("add", "theirs.md");
  assert.match(reason('git add mine.md && git commit -m "x"'), /theirs\.md/);
  assert.match(reason(`cd ${dir} && git commit -m "x"`, os.tmpdir()), /theirs\.md/);
  assert.match(reason(`git -C ${dir} commit -m "x"`, os.tmpdir()), /theirs\.md/);
  assert.equal(reason('git commit -m "x" -- mine.md'), "", "パスを指定したコミット");
  assert.equal(reason('git add theirs.md && git commit -m "x"'), "", "名指ししたファイル");
  git("add", "sub/a.md");
  assert.equal(reason('git add theirs.md sub && git commit -m "x"'), "", "名指ししたディレクトリ");
  fs.writeFileSync(path.join(dir, ".git/MERGE_HEAD"), "0");
  assert.equal(reason("git commit --no-edit"), "", "マージの途中");
});
