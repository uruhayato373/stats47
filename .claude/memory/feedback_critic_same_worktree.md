---
name: feedback-critic-same-worktree
description: blog-critic は記事と同じ worktree で起動する。別の worktree の review.md は書き込みの止めで書けない
metadata:
  node_type: memory
  type: feedback
  originSessionId: da514954-21a1-49d6-bbe5-8b2667fe5626
  modified: 2026-11-30T05:57:44.056Z
---

blog-critic を起動するときは、記事 (`contents/blog/<slug>/`) がある worktree と同じ worktree のセッションから起動する。

**Why:** 2026-11-30 に、メインの worktree から別のエージェントの worktree にある記事を審査させたところ、worktree をまたぐ書き込みを止める hook が review.md の書き込みを止めた。審査役は REVISE と判定したのに、古い PASS の review.md が残り、quality-gate はそれを見て通ってしまう状態になった。

**How to apply:** 記事を直したエージェントの worktree の記事を審査するなら、そのブランチを先に自分の worktree へ取り込んでから審査役を起動する。審査の結果は review.md の articleSha256 が今の本文と一致しているかで確かめる。あわせて、審査役 1 体の PASS をそのまま信じない。同じ日に 1 体目が見逃した指標の定義の誤り (公的部門だけの投資額を民間込みと書いた) を、2 体目が見つけた。関連: [[feedback-agent-output-contract]]
