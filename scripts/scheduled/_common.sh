#!/bin/bash
# launchd から呼ばれるラッパーの共通 env/helper。
# 各スクリプト冒頭で `source "$(dirname "$0")/_common.sh"` する。

set -euo pipefail

export PATH="/opt/homebrew/opt/node@22/bin:/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export LANG="ja_JP.UTF-8"
export LC_ALL="ja_JP.UTF-8"

# このファイルの置き場所から求め、symlink を解決した実体のパスにする (pwd -P)。
# symlink 側のパスで node のスクリプトを起動すると、ESM の「直接起動されたか」の判定 (argv[1] と import.meta.url の比較) が
# 一致せず、本体が何もせずに exit 0 で終わる (2026-12-02 Mac mini。/Users/minamidaisuke が /Users/mini への symlink)
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)"
LOG_DIR="$HOME/Library/Logs/stats47"
mkdir -p "$LOG_DIR"

log_run() {
  local name="$1"
  shift
  local log_file="$LOG_DIR/${name}.log"
  {
    echo ""
    echo "=== $(date -Iseconds) [${name}] start ==="
  } >> "$log_file"
  cd "$PROJECT_DIR"
  if "$@" >> "$log_file" 2>&1; then
    echo "=== $(date -Iseconds) [${name}] ok ===" >> "$log_file"
  else
    local rc=$?
    echo "=== $(date -Iseconds) [${name}] FAILED rc=${rc} ===" >> "$log_file"
    return $rc
  fi
}

# macOS の通知。日次タスク (daily-task.sh) の中で呼ばれたときは出さず、STATS47_NOTICE_FILE へ 1 行ずつ溜める
# (日次タスクが 1 回の実行の最後に 1 通へまとめる)。
notify_mac() { # message
  if [ -n "${STATS47_NOTICE_FILE:-}" ]; then
    printf '%s\n' "$1" >> "$STATS47_NOTICE_FILE"
    return 0
  fi
  osascript -e 'on run argv' -e 'display notification (item 1 of argv) with title "stats47"' -e 'end run' "$1" || true
}

# 古い鍵を片付ける。2 つの処理が同時に見つけても、相手が作り直した新しい鍵を消さないよう、名前を替えてから中の番号を確かめる
take_stale_lock() { # 鍵 見つけたときの番号
  local aside="$1.stale.$$"
  mv "$1" "$aside" 2>/dev/null || return 0
  if [ "$(cat "$aside/pid" 2>/dev/null || true)" != "$2" ]; then mv "$aside" "$1" 2>/dev/null || true; return 0; fi
  rm -rf "$aside"
}

# 定期実行専用の clone を 1 つの処理だけが使うための鍵。clone を戻す (reset) 処理が重なると、反映前の記録が消える。
# 番号が同じでも別の処理なら (再起動の後など) 古い鍵とみなして引き継ぐ。空かなければ 1 を返す。cwd は clone。
hold_clone_lock() { # 待つ秒数
  local lock="$PWD/.local/clone.lock" waited=0 pid
  [ "${STATS47_CLONE_LOCK_HELD:-}" = 1 ] && return 0
  mkdir -p "$PWD/.local"
  while ! mkdir "$lock" 2>/dev/null; do
    pid=$(cat "$lock/pid" 2>/dev/null || true)
    if [ -n "$pid" ] && ! ps -o command= -p "$pid" 2>/dev/null | grep -q 'scripts/scheduled/\|weekly-saturday'; then
      take_stale_lock "$lock" "$pid"
      continue
    fi
    # 番号を書く前に落ちた鍵は 1 分で引き継ぐ
    if [ -z "$pid" ] && [ "$waited" -ge 60 ]; then take_stale_lock "$lock" ''; continue; fi
    [ "$waited" -lt "$1" ] || return 1
    sleep 10
    waited=$((waited + 10))
  done
  echo "$$" > "$lock/pid"
  export STATS47_CLONE_LOCK_HELD=1
  # shellcheck disable=SC2064
  trap "rm -rf '$lock'" EXIT
}

# 専用 clone で作った記録のコミットを develop へ push する (cwd は clone)。
# - 取得・監査は記録として git add しない追跡ファイル (A8・楽天の成果は CI が保管庫から develop へ戻す) と未追跡のファイルも書く。
#   残ったままだと `pull --rebase` が拒否するので、コミットしていない変更は捨てる (2026-10-22・10-31 に記録が 2 回消えた)
# - clone の remote は HTTPS。キーチェーンの古いトークンでは push できなかったので、gh のトークンで認証する (2026-10-31)
# - push できなければ、次の段の `reset --hard` で消えないよう、コミットを clone のブランチ unpushed/<日付>-<名前> に残す
push_clone_records() { # label
  local label="$1" attempt
  git reset --quiet --hard HEAD
  git clean --quiet -fd
  for attempt in 1 2 3; do
    if git pull --quiet --rebase origin develop &&
      git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push --quiet origin HEAD:develop; then
      return 0
    fi
    git rebase --abort 2>/dev/null || true
    sleep 5
  done
  local keep
  keep="unpushed/$(TZ=Asia/Tokyo date +%F)-$label"
  git branch -f "$keep" HEAD
  echo "push できなかった。記録のコミットを clone のブランチ $keep に残した ($(git rev-parse --short HEAD))" >&2
  return 1
}
