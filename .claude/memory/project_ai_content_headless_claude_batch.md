---
name: project_ai_content_headless_claude_batch
description: "ranking ai-content ローカル量産は headless `claude -p` (Sonnet author+critic, Opus は quarantine 例外のみ)。1 件 ≈$0.55、Agent tool 経路 ($17/件) の 1/30。中断・再開・rebase 競合・スロットリングの運用上の罠"
metadata:
  node_type: memory
  type: project
  originSessionId: 33048715-f478-4fce-88e5-a2612912bc1f
  modified: 2026-09-05T15:48:41.363Z
---

2026-09-05〜06 に ranking ai-content 残 1,445 件を `run-claude-batch.sh` (headless `claude -p`) で量産開始。
分業: author/critic = Sonnet 5 (effort low・concurrency 2)、quarantine (3 連続 REJECT) の key だけ Opus 5 headless
(`--model claude-opus --cli-effort medium --keys ...`)。Agent tool (`ranking-content-author`) は使わない。
実測: 35 件バッチ ≈50 分、通過率 65-77%、≈$0.55/key・≈$0.8/公開件。

**Why (運用の罠、実測で踏んだもの):**
- **Claude セッション利用枠の枯渇** (5h 窓) で preflight が落ちると driver は「report が無い」で停止する。CLI の欠陥ではない。リセット時刻を待って再起動。
- **リセット直後はサーバー側スロットリング** ("temporarily limiting requests (not your usage limit)") が 5-10 分続く。author が通った直後の critic が落ちると author 出力ごと FAIL (Opus 2 件 $0.49 が無駄になった)。対策: バッチ開始前に小さな Sonnet probe で待つ (`run100-v2.sh` の `wait_for_capacity`) + 再試行を 60s×5 (計 15 分) に延長。
- **中断時に outbox の残骸を別 commit で先行公開すると、次バッチが同じ key を再選定して rebase が modify/delete 競合する**。キューは R2 から再導出するので publish が R2 に届く前に始めると再選定される。順序: 残骸 push → publish run 完了 → 90 秒待つ → driver 起動。競合したら `git rm` で重複分を落として `rebase --continue`。
- driver 実行中に `generate-parallel.ts` や prompt を直したら **すぐ commit する**。未コミットの tracked 変更があるとバッチ末尾の `git rebase` が止まる (別ファイルでも)。
- バッチログは `grep -vE` で濾すため `--line-buffered` が無いと数分遅れる。
- `paren-number` の最頻は「受療率（人口10万対）」のような単位注記。ゲートは緩めず prompt に NG/OK 例を足した (2026-09-06)。

**How to apply:** 再開手順は worktree `/Users/minamidaisuke/stats47-ai-content-lean` (branch develop) で
`.local/ci/run100-v2.sh` (PREFIX/TARGET/MAX_BATCHES env) を python `os.setsid()` で detached 起動し、ログ `.local/ci/*.log` を Monitor する。
正典は `.claude/rules/ranking-content-standards.md` §2026-09-05。関連 [[project_ai_content_remediation_queue]]。

**2026-09-07 更新:** 残863件では Codex Spark author+critic の最初の20件だけで入力約105万token、採用13件
(65%)。concurrency 6 は5分timeoutを誘発し、2まで落とす必要があった。残件をすべて同じ経路で処理するのは
品質よりも再読・再計算コストが支配的になるため、大規模な構造補完は定型文の `ai:backfill` に切り替えた (この経路は 2026-12-03 のオーナー判断「定型文はやめよう」で削除。Gemini の日次 run も 2026-12-28 に撤去し、今は `run-claude-batch.sh` だけ)。
数値・順位・地域集計は決定的コードに閉じ、モデルは単位・同率・方向性・少数地域などの代表境界10件を意味レビューする。
個別ページの独自洞察を改善する場合は headless author+critic 経路を引き続き使い、両経路を混在させない。
