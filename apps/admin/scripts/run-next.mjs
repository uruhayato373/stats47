#!/usr/bin/env node
/**
 * gallery の next dev / start をポート解決つきで起動する。
 *
 * ★なぜ wrapper が要るか (2026-08-18 実測): npm は Windows でスクリプトを
 *   `cmd.exe /d /s /c` 経由で実行するため、POSIX の `${PORT:-4747}` が展開されず
 *   リテラル文字列のまま next に渡り、
 *     error: option '-p, --port <port>' argument '${PORT:-4747}' is invalid
 *   で起動できない (Mac/Linux では動くので気づけない)。
 *   同型の罠は .claude/rules/local-environment.md の `NODE_OPTIONS=` 前置と同じ。
 *   ポート解決を Node 側へ寄せて OS 差を消す。
 *
 * bind は 127.0.0.1 固定 (ローカル専用コンソールなので外部公開しない)。
 */
import { parseEnv } from "node:util";
import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";

const DEFAULT_PORT = "4747";
const mode = process.argv[2];
if (mode !== "dev" && mode !== "start") {
  console.error(`usage: run-next.mjs <dev|start> [...next args]`);
  process.exit(2);
}

const raw = process.env.PORT?.trim();
// 不正な PORT は既定へ黙って倒さない (別ポートで起動したつもりの取り違えを防ぐ)
if (raw !== undefined && raw !== "" && !/^\d+$/.test(raw)) {
  console.error(`PORT が数値ではありません: ${JSON.stringify(raw)}`);
  process.exit(2);
}
const port = raw && raw !== "" ? raw : DEFAULT_PORT;

const args = [mode, "-H", "127.0.0.1", "-p", port, ...process.argv.slice(3)];
console.error(`[gallery] next ${args.join(" ")}`);
const childEnv = { ...process.env };
// 非公開のSNS画像・収益明細をサーバーで照合する。別の接続先と認証情報を混ぜない。
const keys = ["R2_S3_ENDPOINT", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"];
const local = new URL("../../../.env.local", import.meta.url);
if (keys.every(k => childEnv[k] == null) && existsSync(local)) {
  const values = parseEnv(readFileSync(local, "utf8"));
  if (keys.every(k => values[k]) && /^https:\/\/[a-z0-9]+(?:\.(?:eu|fedramp))?\.r2\.cloudflarestorage\.com\/?$/i.test(values.R2_S3_ENDPOINT)) {
    for (const k of keys) childEnv[k] = values[k];
  }
}
// 常設 dev と `next build` が同じ .next を上書きすると、起動中の webpack runtime が
// 消えた chunk を参照して落ちる。dev は専用 distDir に固定し、build/start と分離する。
if (mode === "dev" && !childEnv.NEXT_DIST_DIR?.trim()) {
  childEnv.NEXT_DIST_DIR = ".local/next-admin-dev";
}
const child = spawn("next", args, { stdio: "inherit", shell: true, env: childEnv });
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
