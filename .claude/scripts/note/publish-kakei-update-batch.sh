#!/usr/bin/env bash
# 公開済み a-kakei 記事を複数、逐次で本番更新する (publish-kakei-update.sh のバッチ版)。
#   * 排他ロックは1回だけ取得し、記事間は launch-note-cdp.mjs の同じブラウザを使い回す (NOTE_PROFILE_LOCK_HELD=1)。
#   * 1本失敗しても継続し、最後に FAIL 一覧を出す (途中停止しない)。
#   * 記事間に 20-40 秒のランダム待機を入れる (SPA 状態の cool down)。
# 使い方: publish-kakei-update-batch.sh <slug1> [<slug2> ...]
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"
LOG="$ROOT/.local/kakei-update-batch-log.tsv"
mkdir -p "$(dirname "$LOG")"; touch "$LOG"

source "$ROOT/.claude/scripts/note/note-browser.sh"
# 口の確認・排他ロック・終了時の後始末 (note-browser.sh。ブラウザは launch-note-cdp.mjs の専用プロファイル)
note_session_begin
# 以降の 1 本ずつの処理はロックと後始末を持たず、同じブラウザを使い回す (stats47 の照合は 1 本ごとに行う)
export NOTE_PROFILE_LOCK_HELD=1

FIRST=1
OK_COUNT=0; FAIL_COUNT=0
FAILED_SLUGS=()
for SLUG in "$@"; do
  if [ "$FIRST" -eq 0 ]; then
    W=$((20 + RANDOM % 21))
    echo "-- wait ${W}s"
    sleep "$W"
  fi
  FIRST=0
  echo "================ $SLUG  $(date +%H:%M:%S)"
  OUT=$(bash "$ROOT/.claude/scripts/note/publish-kakei-update.sh" "$SLUG" 2>&1)
  RC=$?
  echo "$OUT" | sed 's/^/  /'
  if [ "$RC" -eq 0 ] && echo "$OUT" | grep -q "^OK $SLUG"; then
    printf '%s\tOK\t%s\n' "$SLUG" "$(date -Iseconds)" >> "$LOG"
    OK_COUNT=$((OK_COUNT+1))
  else
    printf '%s\tFAIL\trc=%s\n' "$SLUG" "$RC" >> "$LOG"
    FAIL_COUNT=$((FAIL_COUNT+1))
    FAILED_SLUGS+=("$SLUG")
  fi
done

echo "=== batch done: OK=$OK_COUNT FAIL=$FAIL_COUNT ==="
if [ "$FAIL_COUNT" -gt 0 ]; then
  echo "FAILED: ${FAILED_SLUGS[*]}"
fi
