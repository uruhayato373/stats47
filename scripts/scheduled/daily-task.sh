#!/bin/bash
# daily-task.sh — この Mac の毎日の定期実行の唯一の入口 (launchd com.stats47.daily-task・2026-11-30)。
#
# 旧 5 本 (session-preflight / local-resources / threads-topup / sns-image-review / x-verify-posted) の launchd の登録を
# 1 本にまとめた。launchd は 09:00 / 09:30 / 21:30 / 23:40 とログイン時にこのスクリプトを起こし、
# packages/ops/src/daily-task/daily-task.mjs が「時刻を過ぎていて、まだ回していない枠」を選んで回す。
#
#   09:00  切れたセッション (a8・kdp・note) の入り直し 1 回 → セッションの事前確認 → ローカルの掃除 → 朝の要約
#          (失敗した GitHub Actions・開いているアラート Issue・期日が来たカード・承認待ちの枚数。読むだけ)
#          日曜は続けて予約中の SNS 画像の週次確認 (sns-image-review.sh)
#   09:30  Threads 予約の補充 (threads-topup.sh)
#   21:30  Threads 予約の補充
#   23:40  X の公開済み確認 (x-verify-posted.sh)
#
# 段は既存のスクリプトをそのまま呼ぶ。1 段が落ちても次へ進み、1 回の実行の最後に記録を 1 行
# (.local/daily-task/runs.jsonl) と macOS の通知を 1 通だけ出す (失敗と要確認を並べ、無ければ「異常なし」)。
# ログ: ~/Library/Logs/stats47/daily-task.log (各段のログは同じフォルダの <段>.log)。管理画面 /ops/mac-schedule が読む。
#
# 使い方:
#   bash scripts/scheduled/daily-task.sh                    # まだ回していない枠を回す (launchd が呼ぶ形)
#   bash scripts/scheduled/daily-task.sh --slot morning     # 1 枠だけ手で回す (morning | threads-am | threads-pm | night)
#   bash scripts/scheduled/daily-task.sh --dry-run          # 回す段を表示するだけ (--slot と併用できる)
#   bash scripts/scheduled/daily-task.sh install            # launchd へ登録し、旧 5 本の登録を外す (オーナーが Mac で 1 回)
#   bash scripts/scheduled/daily-task.sh uninstall          # 登録を外す
source "$(dirname "$0")/_common.sh"

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)"
LABEL="com.stats47.daily-task"
AGENTS_DIR="$HOME/Library/LaunchAgents"
LEGACY=(session-preflight local-resources threads-topup sns-image-review x-verify-posted)

bootout() { # label
  launchctl bootout "gui/$UID/$1" 2>/dev/null || true
}

case "${1:-}" in
  install)
    # plist は本体の作業フォルダ ($PROJECT_DIR) のスクリプトを指す。そこに無いうちに旧登録を外すと何も動かなくなる
    for file in scripts/scheduled/daily-task.sh packages/ops/src/daily-task/daily-task.mjs; do
      if [ ! -f "$PROJECT_DIR/$file" ]; then
        echo "$PROJECT_DIR/$file が無い。この変更を $PROJECT_DIR に取り込んでから install する" >&2
        exit 1
      fi
    done
    for name in "${LEGACY[@]}"; do
      bootout "com.stats47.$name"
      rm -f "$AGENTS_DIR/com.stats47.$name.plist"
    done
    bootout "$LABEL"
    mkdir -p "$AGENTS_DIR"
    cp "$REPO/scripts/scheduled/$LABEL.plist" "$AGENTS_DIR/$LABEL.plist"
    launchctl bootstrap "gui/$UID" "$AGENTS_DIR/$LABEL.plist"
    # git 自身の定期保守 (commit-graph・prefetch・incremental repack)。旧 local-resources.sh install から引き継ぐ
    git -C "$PROJECT_DIR" maintenance start
    echo "installed: $AGENTS_DIR/$LABEL.plist (旧 5 本の登録は外した)"
    launchctl list | grep com.stats47 || true
    exit 0
    ;;
  uninstall)
    bootout "$LABEL"
    rm -f "$AGENTS_DIR/$LABEL.plist"
    echo "removed: $AGENTS_DIR/$LABEL.plist"
    exit 0
    ;;
esac

ENTRY="$REPO/packages/ops/src/daily-task/daily-task.mjs"
# 端末から手で回すとき・表示だけのときは画面へ出す。launchd からはログへ書く (管理画面が結果を読む)
if [ -t 1 ] || [[ " $* " == *" --dry-run "* ]] || [[ " $* " == *" --help "* ]]; then
  exec node "$ENTRY" "$@"
fi
log_run daily-task node "$ENTRY" "$@"
