"use strict";

const { execFileSync } = require("node:child_process");
const path = require("node:path");

// 認証だけはメインのチェックアウトで共有する。台帳と作業素材は実行元に残す。
const [main] = execFileSync("git", ["worktree", "list", "--porcelain", "-z"], {
  cwd: __dirname,
  encoding: "utf8",
}).split("\0");
if (!main.startsWith("worktree ") || !path.isAbsolute(main.slice(9))) {
  throw Error("X のメイン作業ディレクトリを確認できません");
}
module.exports = path.join(main.slice(9), ".local", "playwright-x-profile");
