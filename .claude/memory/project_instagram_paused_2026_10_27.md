---
name: project_instagram_paused_2026_10_27
description: 2026-10-27 に Instagram の自動投稿を停止し、2026-12-09 に X・Threads も含めて SNS の投稿を止めた (戦略を練り直すまで再開しない)。workflow は disabled_manually、コードは残置
metadata:
  node_type: memory
  type: project
  originSessionId: 2e4ed7f8-e981-42e3-a15a-3159fb113618
  modified: 2026-10-27T10:56:59.949Z
---

2026-10-27、オーナーが「Instagram は一旦全て削除」と指示し、範囲を確認すると「自動投稿も止める（コードは残す）」を選んだ。

- GitHub の workflow を `gh workflow disable` で止めた (yml は未変更): `post-instagram-scheduled.yml` / `sns-port-bubble-daily.yml` / `migration-flow-weekly.yml` / `migration-flow-monthly.yml` / `migration-flow-annual.yml`。再開は `gh workflow enable <file>`。migration-flow の 3 本は 2026-11-14 のオーナー決定「人の移動の動画は一旦やめる」で yml ごと削除した
- 計測 `sns-metrics-weekly.yml` とトークン延長 `instagram-token-refresh.yml` は動かしたまま (投稿しない・再開時にトークン切れを避ける)
- 未コミットだった Business Suite 予約の作業 (`schedule-business-suite.ts`・launchd plist/sh・post-from-schedule の印判定) は破棄。launchd は未登録だった

**Why:** 2026-10-11 の継続判断 ([[feedback_portfolio_keep_decision_2026_10]]) を Instagram についてはオーナーが上書きした。

**How to apply:** Instagram の投稿・予約を新しく作らない、無効化した workflow を勝手に enable しない。migration-flow の 3 本は削除済みで、再開するときは git の履歴から戻す (`sns-content-standards.md` §2-4)。関連: [[project_sns_reorg_2026_07]] [[project_instagram_graph_api_setup]]

**2026-12-09 追記**: オーナーが「SNS は一旦撤退して戦略を練り直す段階」と述べ、X と Instagram (Threads も) の投稿を止めると決めた。記録は `sns-content-standards.md` §0・事業戦略 §6・`data/business/domain-stances.json` の channel。`sns-verify-threads-posted.yml` と `sns-weekly-report.yml` を `gh workflow disable` で止め、トークン延長・メトリクス取得・R2 の動画掃除は残した。X の量産 (`/post-x-batch`・`publish-x`) と IG の予約も、オーナーが再開を決めるまで動かさない。 同日、オーナー指示「インスタの予約は全部一旦削除」で、未投稿の予約 40 件 (台帳 id 1103〜1187) を `deleted` にし、予約表 w45〜w49 を消した (w44 は投稿済みの 1102 だけ残る)。続けて、予約日の無い下書き 14 件 (id 701〜1193) も同じく `deleted` にした。Instagram の台帳は posted 225 件と deleted だけになった。 さらに同日、X の予約 88 件 (予約時刻は過ぎている・公開されたかは未確定) と下書き 36 件も台帳で `deleted` にした。続けてオーナー指示「88 件を削除する」で、X の検索 (from:stats47jp373 since:2026-10-08) で 88 件すべてが公開済みと照合し (プロフィールのタイムラインは 4 件しか読み込まれず照合に使えない)、台帳に post_url を書いてから X 上で 88 件を削除した (2026-12-09〜10。80 件超の連続削除で X が起動画面のまま止まり、15 分あけて再開した)。10-08 以前の投稿済み 210 件は残っている。
