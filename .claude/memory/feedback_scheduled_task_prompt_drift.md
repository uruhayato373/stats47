---
name: feedback_scheduled_task_prompt_drift
description: Claude の定例タスク (stats47-daily) の指示文はリポジトリ外にあり、台本 daily-task.sh の段を変えても追従しない。段の一覧を指示文に書かず runs.jsonl の steps を正本にする (2026-12-09)
metadata:
  type: feedback
---

Claude のスケジュール済みタスク `stats47-daily` の指示文は `~/.claude/scheduled-tasks/stats47-daily/SKILL.md` にあり、git の外にある。台本 `scripts/scheduled/daily-task.sh` の段を変えるコミットでは直らず、テストでも検出できない。

**Why:** 2026-12-08 のコミット 68eb06a91 で AI 解説の段を台本から外したが、指示文には「AI 解説の生成」の段の説明・ログの grep・報告の節が残った。翌朝の定例は無い段を読みに行き、報告で「段が走らなかった理由は不明・確認が要る」とオーナーに確認を回した (実際は前日の変更どおり)。

**How to apply:**
- 日次タスクの段を足す・外すときは、同じ作業で `mcp__scheduled-tasks__update_scheduled_task` を使い指示文も見直す。
- 指示文には段の一覧を書かない。どの段を回したかは `.local/daily-task/runs.jsonl` の `steps` が正本で、指示文は「steps にある段をそのまま報告する」だけにする (2026-12-09 にこの形へ直した)。
- 定例の報告で台本と指示文の食い違いに気づいたら「原因不明」で終えず、食い違いとして事実を書く。
