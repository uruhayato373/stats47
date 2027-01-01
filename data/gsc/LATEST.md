# GSC Latest — 2026-W52

## 確定7日 KPI (finalized7d — WoW・フェーズゲートはここだけ)

期間: 2026-12-18 〜 2026-12-24（直前7日: 2026-12-11 〜 2026-12-17・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Clicks | 3184 | 3318 | -134 (-4%) |
| Impressions | 130878 | 138335 | -7457 (-5.4%) |
| CTR | 2.43% | 2.40% | |
| Avg Position | 8.71 | 7.27 | |

## ローリング28日 (rolling28d — 機会発見用。前週比を出さない)

| Metric | ローリング28日 |
|---|---|
| Clicks | 12849 |
| Impressions | 472292 |
| CTR | 2.72% |
| Avg Position | 8.03 |
| Queries rows | 20522 |
| Pages rows | 16346 |

> 28日窓は前回 snapshot と 21 日重複する。この表の週次差分を WoW と呼ばない。

## 明細 (queries / pages) の期間と捕捉率

| 明細 | 期間 | サイト全体のクリック | キーワード表のクリック | キーワード表の捕捉率 | ページ表の捕捉率 |
|---|---|---|---|---|---|
| 28 日 (queries.csv / pages.csv) | 2026-11-27 〜 2026-12-24 | 12849 | 1997 (20522 語) | 15.5% | 101.5% |
| 確定 7 日 (queries-finalized7d.csv / pages-finalized7d.csv) | 2026-12-18 〜 2026-12-24 | 3184 | 474 (9155 語) | 14.9% | 102.0% |

> キーワード表に無いクリックは GSC が検索語を伏せた分で、推定で埋めない。カテゴリ別の需要は [`DEMAND-LATEST.md`](./DEMAND-LATEST.md) を読む。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / ローリング28日 = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` の clicks/impressions/ctr/position は当初から
> ローリング28日合計だったため、列名を `*_rolling28d` に改名した (値は不変)。旧 LATEST の
> 「今週」「前週比」表示は 21 日重複の rolling 差であり WoW ではない。KPI は本ファイル上段の確定7日を使う。
