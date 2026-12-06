# GSC Latest — 2026-W48

## 確定7日 KPI (finalized7d — WoW・フェーズゲートはここだけ)

期間: 2026-11-20 〜 2026-11-26（直前7日: 2026-11-13 〜 2026-11-19・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Clicks | 3480 | 3401 | +79 (+2.3%) |
| Impressions | 106795 | 99473 | +7322 (+7.4%) |
| CTR | 3.26% | 3.42% | |
| Avg Position | 7.27 | 7.39 | |

## ローリング28日 (rolling28d — 機会発見用。前週比を出さない)

| Metric | ローリング28日 |
|---|---|
| Clicks | 17634 |
| Impressions | 615555 |
| CTR | 2.86% |
| Avg Position | 7.22 |
| Queries rows | 23052 |
| Pages rows | 8950 |

> 28日窓は前回 snapshot と 21 日重複する。この表の週次差分を WoW と呼ばない。

## 明細 (queries / pages) の期間と捕捉率

| 明細 | 期間 | サイト全体のクリック | キーワード表のクリック | キーワード表の捕捉率 | ページ表の捕捉率 |
|---|---|---|---|---|---|
| 28 日 (queries.csv / pages.csv) | 2026-10-30 〜 2026-11-26 | 17634 | 3477 (23052 語) | 19.7% | 101.5% |
| 確定 7 日 (queries-finalized7d.csv / pages-finalized7d.csv) | 2026-11-20 〜 2026-11-26 | 3480 | 643 (8054 語) | 18.5% | 101.8% |

> キーワード表に無いクリックは GSC が検索語を伏せた分で、推定で埋めない。カテゴリ別の需要は [`DEMAND-LATEST.md`](./DEMAND-LATEST.md) を読む。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / ローリング28日 = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` の clicks/impressions/ctr/position は当初から
> ローリング28日合計だったため、列名を `*_rolling28d` に改名した (値は不変)。旧 LATEST の
> 「今週」「前週比」表示は 21 日重複の rolling 差であり WoW ではない。KPI は本ファイル上段の確定7日を使う。
