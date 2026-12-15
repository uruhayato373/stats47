---
name: generate-instagram-schedule
domain: channel
description: Instagram スケジュール JSON を D1 + ig-posted-log.jsonl を参照して重複なし自動生成する。Use when user says "IGスケジュール生成", "次のスケジュール", "generate-instagram-schedule".
disable-model-invocation: true
primary_agent: instagram-strategist
---

限定実験の対象は [第一候補４件の手順](../../../../docs/10_SNS戦略/01_SNSコンテンツ設計.md#第一候補４件の小規模配信実験) を使う。`npm run sns:pilot:check` から開始し、通常の一括生成・即時投稿・過去投稿への推定紐付けは行わない。

実行前に [配信の停止・再開条件と個別承認（§0・§3）](../../../rules/sns-content-standards.md) を確認する。

Instagram 投稿スケジュール JSON を自動生成する。

## 重複防止の仕組み

以下 3 つのソースから「投稿済み / スケジュール済み」キーを収集し、すべて除外する:

1. **ローカル D1** `sns_posts` テーブル（`platform='instagram' AND status='posted'`）
2. **`data/sns/ig-posted-log.jsonl`** — GitHub Actions 投稿後に自動追記されるログ
3. **`data/sns/instagram-w*-schedule.json`** — 過去・現在の全スケジュールファイル

## 実行前の確認事項

- [ ] 新しい ranking アセット（stills）が `.local/r2/sns/ranking/<key>/instagram/stills/` に存在すること
- [ ] 新しいリールが `.local/r2/sns/bar-chart-race/<key>/instagram/reel.mp4` に存在すること
- アセットが不足していれば `/render-sns-stills` でレンダリングしてから実行

## 実行コマンド

```bash
# 候補一覧確認（--dry-run）
node .claude/scripts/instagram/generate-schedule.cjs \
  --from 2026-06-11 --to 2026-07-01 \
  --images 14 --reels 3 \
  --dry-run

# スケジュール生成・保存
node .claude/scripts/instagram/generate-schedule.cjs \
  --from 2026-06-11 --to 2026-07-01 \
  --images 14 --reels 3 \
  --out data/sns/instagram-w20-schedule.json
```

## 引数

| 引数 | 必須 | デフォルト | 説明 |
|---|---|---|---|
| `--from` | - | 翌日 | 開始日 (YYYY-MM-DD) |
| `--to` | - | from+20日 | 終了日 (YYYY-MM-DD) |
| `--images` | - | 18 | ranking 画像スロット数 |
| `--reels` | - | 3 | bar-chart-race リールスロット数 |
| `--out` | - | stdout のみ | 出力ファイルパス |
| `--dry-run` | - | false | 候補一覧のみ表示 |

## 教材 (参考文献) の企画

予約表を作る前に `npm run reference:expansion -- pending --channel instagram` を読み、カルーセルの切り口 (§2-3c) に合う企画を題材に入れる。
台帳登録後の投稿 ID で `record --status planned` (投稿されたら `done`)、Instagram に向かないものは `declined --reason`。正典 `.claude/rules/reference-source-standards.md` §5「分析企画の展開」。

## 生成後の手順

1. 出力された schedule JSON を確認する。**スクリプト側の編集は不要**
   (2026-07-07〜 `post-from-schedule.cjs` が当日エントリを含む週ファイルを自動選択する。
   エントリに `time` "HH:MM" JST を持たせると 08:03/12:03/19:03 の該当 cron 枠で配信、
   未指定は 08:00 扱い。同一日に複数エントリ可 — 各 cron 実行が未投稿の最早 1 件を消化)。

2. 各エントリを投稿台帳へ下書きとして登録し (`post_id` を書き戻す)、オーナーの承認を記録する。
   IG cron は `post_id` が承認済みのエントリだけを投稿し、投稿時刻が来ても承認待ちなら exit 3 で止まる
   (正典 `.claude/rules/sns-content-standards.md` §3-1):
   ```bash
   node .claude/scripts/instagram/register-ig-schedule.cjs --schedule instagram-wXX
   node .claude/scripts/sns/approve-posts.cjs --schedule instagram-wXX   # オーナーが承認を指示したときだけ
   ```

3. schedule JSON を commit → develop へ push (IG cron は develop を checkout して予約表を読む):
   ```bash
   git add data/sns/instagram-wXX-schedule.json
   git commit -m "feat(instagram): WXX スケジュール追加"
   # develop へ push すれば予約表は読まれる。main 宛ての PR は開かない
   ```

4. 不足アセットがある場合:
   - ranking 画像: `/render-sns-stills` → `/push-r2 sns/ranking/<key>`
   - bar-chart-race リール: `/bar-chart-race --step render` → `/push-r2 sns/bar-chart-race/<key>`

## 参照スクリプト

- `generate-schedule.cjs`: 本スキルの実体
- `backfill-posted-log.cjs`: D1 → ig-posted-log.jsonl の初回バックフィル（一度だけ実行）
- `post-from-schedule.cjs`: GitHub Actions 投稿スクリプト（ig-posted-log へ自動追記）
