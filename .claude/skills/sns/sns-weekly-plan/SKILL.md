---
name: sns-weekly-plan
domain: channel
description: SNS の週次判断。停止中は計測と見本の確認のみ。再開後も承認済み媒体と企画だけを制作・配信手順に渡す。
disable-model-invocation: true
argument-hint: "[YYYY-Www] [--dry-run]"
primary_agent: strategy-advisor
---

# /sns-weekly-plan — SNS の週次判断

12月の21本に続く１回の[次週案の制作と承認](../../../../docs/10_SNS戦略/01_SNSコンテンツ設計.md#次週案の制作と承認)は 2026-12-28 のオーナー決定で停止した。新しい案は作られない。登録済みの案がある場合だけ、週次では `/channel#next-week` と定例の結果を確認し、個別承認・欠測・期限切れを上書きしない。

## 1. 最初に公開可否を確認する

[実行規約 §0](../../../rules/sns-content-standards.md) と `data/business/domain-stances.json` の channel を読む。停止中、方針不明、指示が食い違う場合は次の読み取りだけで終了する。投稿ゼロを理由に枠を補充しない。

- `npm run sns:trace:check` と `node .claude/scripts/sns/sns-weekly-report.mjs YYYY-Www --dry-run` で台帳・計測状況を確認する。週は引数または前週。記録が欠けたら最終取得日と不足項目を報告する。
- 管理画面 `/channel#referrals` で直前の28日間と比較する。対象週の記録と期間が異なる場合は両方の日付を明示する。過去の投稿や第三者による共有も含む。
- [SNSコンテンツ設計](../../../../docs/10_SNS戦略/01_SNSコンテンツ設計.md) と `/channel/image-templates/review#experiments` の入力版・審査結果・既存の競合調査を確認し、次に検証したい問いを一つ提示する。

**停止中または --dry-run はここまで。** 外部送信、台帳への下書き登録、予約、公開、停止中のジョブの再開はしない。

## 2. 再開を承認された媒体だけを扱う

1. trend-scout が既存の企画・教材・競合調査・検索需要から問いを選ぶ。教材の扱いは reference-source-standards.md §5 に従う。確定した根拠・比較先・前回から変える点を揃える。
2. 上限と採用済みの型を確認し、制作・承認・予約・公開確認は実行規約 §5 の各担当へ渡す。媒体ごとの予約コマンド・頻度をここに複製しない。見本承認を個別投稿の承認に流用しない。
3. sns-metrics-sync が投稿ID、公開結果、素材、計測を照合する。再試行前に公開済みか確認し、重複投稿を防ぐ。
4. 週報の分析欄に、対象期間・欠測・変えた点・結果と次の判断を記す。効果測定が必要な採択済み施策だけを improvement-triage に渡す。繰り返す指摘は共通の原因に集約する。
