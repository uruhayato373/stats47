#!/usr/bin/env node
/**
 * note の下書き 1 本を公開する入口。本体と安全条件は packages/ops/src/note/publish-draft.mjs。
 *
 *   node .claude/scripts/note/publish-draft.mjs --key <記事キー> --note <下書きの番号>            # 確認だけ
 *   node .claude/scripts/note/publish-draft.mjs --key <記事キー> --note <下書きの番号> --commit   # 公開・照合・記録
 *
 * launch-note-cdp.mjs の口を NOTE_BU_CDP で渡すとそこへつなぐ。無ければ専用プロファイルを自分で開く。
 */
import { main } from '../../../packages/ops/src/note/publish-draft.mjs';
import { installDialogRaceGuard } from './lib/dialog-race-guard.mjs';

installDialogRaceGuard();
main(process.argv.slice(2)).catch((error) => {
  console.error(`[publish-draft] ${error.message}`);
  process.exitCode = 1;
});
