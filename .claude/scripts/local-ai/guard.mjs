#!/usr/bin/env node
// ローカル AI を使う処理を、共通ロックと空きメモリの確認を通してから実行する薄い入口。
// 使い方: node .claude/scripts/local-ai/guard.mjs [--min-gib 3] [--timeout 3600] -- <コマンド> [引数...]
// 例:     node .claude/scripts/local-ai/guard.mjs -- npm run issues:triage-local
// 本体は packages/ops/src/local-ai/guard.mjs (テストもそこ)。
import { runGuarded } from '../../../packages/ops/src/local-ai/guard.mjs';

const argv = process.argv.slice(2);
const sep = argv.indexOf('--');
const command = sep >= 0 ? argv.slice(sep + 1) : [];
const opts = sep >= 0 ? argv.slice(0, sep) : argv;
const opt = (name, fallback) => {
  const i = opts.indexOf(name);
  return i >= 0 ? Number(opts[i + 1]) : fallback;
};
if (command.length === 0) {
  console.error('使い方: guard.mjs [--min-gib 3] [--timeout 3600] -- <コマンド> [引数...]');
  process.exit(2);
}
process.exit(await runGuarded(command, { minGiB: opt('--min-gib', 3), timeoutSec: opt('--timeout', 3600) }));
