---
name: sns-weekly-report
domain: channel
description: >-
  data/sns/metric-snapshots の週次 CSV
  スナップショットから SNS パフォーマンスレポートを Markdown で生成する。Use when user
  says "SNSレポート", "週次レポート", "SNS分析". プラットフォーム横断で集計.
disable-model-invocation: true
primary_agent: sns-metrics-sync
---

`data/sns/metric-snapshots/YYYY-MM-DD/metrics.csv`（`/update-sns-metrics` が蓄積）を集計し、週次レポートを Markdown で生成する。

## 集計

```bash
node .claude/scripts/sns/sns-weekly-report.mjs 2026-W48 --dry-run
```

週を省略すると前週。対象の ISO 週に差し替える。停止中は保存済みの記録を読み、dry-run のみ。週報の再開後に保存する場合は `--dry-run` を外す。集計は `packages/ops/src/sns/lib/observed-posts.mjs` を週報と横断集計で共有する。

- 取得週ごとに投稿別の最新累積を採る。同じ取得対象の再観測を足さない。IDがない外部キーは未結合として扱い、個別施策の効果判定に使わない。
- 表現比較は `sns.experiments` の型別投稿IDで照合する。同じ入力版・媒体・経過満日数で双方に数値がある項目だけを比べる。異なる経過日の観測や、古い投稿に後付けした企画は採用の根拠にしない。
- 当週・前週の観測対象は異なり得る。未計測をゼロにせず、累積値の差を週内の伸びと解釈しない。公開本数は投稿台帳の公開日から別に数える。
- 取得元の個別メトリクス、GA4の流入元別セッション、AdSenseの流入元区分は別々に報告する。管理画面は `/channel#referrals` を参照。
- 保存先は `data/sns/weekly-reports/YYYY-Www.md`。自動生成される集計表を手で変更せず、`## 分析・next action` に対象・仮説・欠測・判断を追記する。判断の基準は [SNSコンテンツ設計](../../../../docs/10_SNS戦略/01_SNSコンテンツ設計.md)。
- 同週の週次レビューがあれば相互参照する。採択した未完了施策だけを improvement-triage に渡し、同じ原因の新規カードを増やさない。
