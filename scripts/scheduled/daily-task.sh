#!/bin/bash
# daily-task.sh — この Mac の毎日の定期実行の唯一の入口。
#
# 起こすのは Claude のスケジュール済みタスク「【毎朝】stats47 毎日のまとめ」(stats47-daily・毎朝) だけ。
# 2026-12-03 に launchd の登録 (com.stats47.daily-task) をやめ、毎日のことを Claude のタスクに集めた。
# packages/ops/src/daily-task/daily-task.mjs が「時刻を過ぎていて、まだ回していない枠」を選んで回す。
#
#   09:00  切れたセッション (a8・kdp・note) の入り直し 1 回 → セッションの事前確認
#          → (金曜だけ) Google の実ログイン確認 (gsc-login-probe.mjs。土曜の取得の前に入り直せるように) → ローカルの掃除
#          → ランキングの AI 解説の生成 (Gemini API。ai-content-daily.sh) → 朝の要約
#          (失敗した GitHub Actions・開いているアラート Issue・期日が来たカード・承認待ちの枚数。読むだけ)
#
# 段は既存のスクリプトをそのまま呼ぶ。1 段が落ちても次へ進み、1 回の実行の最後に記録を 1 行
# (.local/daily-task/runs.jsonl) と macOS の通知を 1 通だけ出す (失敗と要確認を並べ、無ければ「異常なし」)。
# ログ: ~/Library/Logs/stats47/daily-task.log (各段のログは同じフォルダの <段>.log)。管理画面 /ops/mac-schedule が読む。
#
# 使い方:
#   bash scripts/scheduled/daily-task.sh                    # まだ回していない枠を回す (Claude のタスクが呼ぶ形)
#   bash scripts/scheduled/daily-task.sh --slot morning     # 1 枠だけ手で回す
#   bash scripts/scheduled/daily-task.sh --dry-run          # 回す段を表示するだけ (--slot と併用できる)
#   bash scripts/scheduled/daily-task.sh uninstall          # 旧 launchd の登録を外す (この Mac と MacBook で 1 回)
source "$(dirname "$0")/_common.sh"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)"
AGENTS_DIR="$HOME/Library/LaunchAgents"
# 旧登録: 2026-11-30 までの 5 本と、それをまとめた com.stats47.daily-task
LEGACY=(daily-task session-preflight local-resources threads-topup sns-image-review x-verify-posted)

if [ "${1:-}" = uninstall ]; then
  for name in "${LEGACY[@]}"; do
    launchctl bootout "gui/$UID/com.stats47.$name" 2>/dev/null || true
    rm -f "$AGENTS_DIR/com.stats47.$name.plist"
  done
  echo "removed: launchd の com.stats47.{$(IFS=,; echo "${LEGACY[*]}")}"
  launchctl list | grep com.stats47 || true
  exit 0
fi

ENTRY="$REPO/packages/ops/src/daily-task/daily-task.mjs"
# 端末から手で回すとき・表示だけのときは画面へ出す。Claude のタスクからはログへ書く (管理画面が結果を読む)
if [ -t 1 ] || [[ " $* " == *" --dry-run "* ]] || [[ " $* " == *" --help "* ]]; then
  exec node "$ENTRY" "$@"
fi
log_run daily-task node "$ENTRY" "$@"
