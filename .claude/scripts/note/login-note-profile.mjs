/**
 * note.com 永続プロファイルへの対話ログイン (note-operator 用)
 *
 * kdp-operator と同型: 専用の永続プロファイル (.local/playwright-note-profile) を使い、
 * ログイン状態を跨いで保持する。headed Chrome を開き、ユーザーが stats47 でログインするのを待つ。
 * current_user の urlname==stats47 を検知したら config/note-account.json を書き、終了する。
 *
 * 別アカウント (dobokunote 等) でのログインは検知して警告する (取り違え防止)。
 *
 * ふだんの入り直しは `node packages/ops/src/measurement/refresh-session.mjs note [--wait-human]` を使う
 * (同じプロファイルで入り直し、保存済みセッションも書き出す)。これは口座の記録 (note-account.json) を作り直すときに使う。
 *
 * 実行: node .claude/scripts/note/login-note-profile.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { ACCOUNT_PATH, PROFILE, currentUrlname, launchContext } from '../../../packages/ops/src/note/lib/note-session.mjs';

const EXPECTED = "stats47";
const TIMEOUT_MS = 10 * 60 * 1000;

mkdirSync(PROFILE, { recursive: true });

const ctx = await launchContext({ headless: false });
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto("https://note.com/login", { waitUntil: "domcontentloaded" }).catch(() => {});
console.log("[note-login] ブラウザで note.com に stats47 としてログインしてください (最大 10 分待機)…");

const deadline = Date.now() + TIMEOUT_MS;
let name = null;
while (Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 4000));
  name = await currentUrlname(ctx);
  if (name === EXPECTED) break;
  if (name && name !== EXPECTED) {
    console.log(`[note-login] 別アカウントでログイン中: ${name} — stats47 に切り替えてください`);
  }
}

if (name === EXPECTED) {
  writeFileSync(
    ACCOUNT_PATH,
    JSON.stringify({ accountName: EXPECTED, urlname: EXPECTED, profile: ".local/playwright-note-profile" }, null, 2) + "\n",
  );
  console.log(`[note-login] LOGGED_IN stats47 — プロファイル保持 + ${ACCOUNT_PATH} を記録しました`);
  await ctx.close();
  process.exit(0);
} else {
  console.log("[note-login] タイムアウト: stats47 のログインを検知できませんでした");
  await ctx.close();
  process.exit(1);
}
