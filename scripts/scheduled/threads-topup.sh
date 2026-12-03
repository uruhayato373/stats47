#!/bin/bash
# Threads 予約の補充 (ローカル Mac 限定 — Threads にログインした Playwright プロファイルが .local にあるため)。
# 2026-12-03 に SNS の保留で日次タスクの配線から外した (再開するときは packages/ops/src/daily-task/daily-task.mjs の朝の枠へ戻す)。詳細: .claude/skills/sns/publish-threads/SKILL.md
#
# Threads の予約は同時 25 件まで (約 12 日分)。空いた枠だけを台帳 posts.json の Threads 下書きから入れる。
# 時刻を過ぎて回していない枠は、次に日次タスクが起動したとき (起床時・ログイン時) に 1 回だけ回る。
#
# git は触らない (並行セッションとの競合を避けるため)。予約済みは .local/threads-scheduled.jsonl に残り、
# 台帳への反映は `publish-threads.ts --sync-ledger` を人間 / agent がコミット時に行う。
source "$(dirname "$0")/_common.sh"

# 起きた直後はネットワークがまだ無いことがあるので最大 3 分待つ
for _ in $(seq 1 36); do
  if curl -s -o /dev/null --max-time 5 https://www.threads.com/; then break; fi
  sleep 5
done

if ! log_run threads-topup npx tsx .claude/skills/sns/publish-threads/publish-threads.ts --from-queue --fill --no-ledger; then
  notify_mac "Threads の予約補充に失敗しました。ログ: ~/Library/Logs/stats47/threads-topup.log"
  exit 1
fi
