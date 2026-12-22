#!/bin/bash
# Claude Code を1セッションだけ開く。自動継続・公開・権限の変更はしない。
set -euo pipefail
cd "$(dirname "$0")/../../.."
root="$(pwd -P)"
ref=.claude/skills/management/growth-levers/reference
mode="${1:-check}"
if [[ "$mode" == preview ]]; then
  preview=1
  shift
  mode="${1:-start}"
else
  preview=0
fi
case "$mode" in
  check|start|resume|audit|close|focus) ;;
  *) echo 'bash .claude/scripts/metrics/growth-yearend.sh [check|preview [モード]|start|resume|audit|close|focus A41]' >&2; exit 2 ;;
esac
[[ "$(git rev-parse --show-toplevel)" == "$root" && -r "$ref/year-end.md" && -r "$ref/year-end-prompts.md" ]] || {
  echo '実行手順と同じ専用worktreeで実行してください。' >&2; exit 1;
}
branch="$(git branch --show-current)"
case "$branch" in
  ''|main|develop) echo 'main、develop、ブランチ未選択の場所からは起動しません。専用作業ブランチを使用してください。' >&2; exit 1 ;;
esac
cli="$HOME/.local/bin/claude"
if [[ ! -x "$cli" ]]; then cli="$(command -v claude || true)"; fi
if [[ "$mode" == check ]]; then
  printf '作業場所 %s\n' "$root"
  git status -sb | sed -n "1,12p"
  npm run -s growth:track -- sprint
  [[ -x "$cli" ]] || { echo 'Claude Code が見つかりません。手動起動は手順書を参照。' >&2; exit 1; }
  "$cli" --version
  exit 0
fi
# 使う指示だけを取り出し、手順書や210件のデータを引数に丸ごと詰めない。
read_prompt() {
  awk -v title="## $1" '
    $0==title { wanted=1; next }
    wanted && /^## / { exit }
    wanted && /^```text$/ { body=1; next }
    body && /^```$/ { exit }
    body { print; count++ }
    END { if (!count) exit 2 }
  ' "$ref/year-end-prompts.md"
}
prompt="$(read_prompt 親)"
effort=medium
options=()
case "$mode" in
  resume) extra="$(read_prompt 再開)" ;;
  audit) extra="$(read_prompt 照合)"; options+=(--permission-mode plan) ;;
  close) extra="$(read_prompt 締め)" ;;
  focus)
    [[ "${2:-}" =~ ^(A[0-9]{2}|U[0-9]{3})$ ]] || { echo '対象番号を1件指定。例 focus A41' >&2; exit 2; }
    task="$(npm run -s growth:track -- prompt --id "$2")"
    extra="$(read_prompt 個別)
$task"
    effort=high ;;
  start) extra='まず工程1の実装に入る。既存の記録を初期化しない。' ;;
esac
prompt="$prompt

今回のモードは ${mode}。下記の範囲を優先する。
$extra"
if [[ "$preview" == 1 ]]; then printf '%s\n' "$prompt"; exit 0; fi
[[ -x "$cli" ]] || { echo 'Claude Code が見つかりません。' >&2; exit 1; }
npm run -s growth:track -- sprint
printf '作業場所 %s （%s） Claude Code sonnet / %s\n' "$root" "$branch" "$effort"
# 空の options でも macOS 標準 Bash 3.2 の nounset に対応する。
exec "$cli" --model sonnet --effort "$effort" --name "stats47-dec31-$mode-$(date +%Y%m%d-%H%M%S)" ${options[@]+"${options[@]}"} "$prompt"
