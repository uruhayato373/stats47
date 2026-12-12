# GSC Latest — 2026-W49

## 確定7日 KPI (finalized7d — WoW・フェーズゲートはここだけ)

期間: 2026-11-27 〜 2026-12-03（直前7日: 2026-11-20 〜 2026-11-26・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Clicks | 3222 | 3480 | -258 (-7.4%) |
| Impressions | 102481 | 106795 | -4314 (-4%) |
| CTR | 3.14% | 3.26% | |
| Avg Position | 7.62 | 7.27 | |

## ローリング28日 (rolling28d — 機会発見用。前週比を出さない)

| Metric | ローリング28日 |
|---|---|
| Clicks | 15344 |
| Impressions | 516841 |
| CTR | 2.97% |
| Avg Position | 7.34 |
| Queries rows | 22456 |
| Pages rows | 9015 |

> 28日窓は前回 snapshot と 21 日重複する。この表の週次差分を WoW と呼ばない。

## 明細 (queries / pages) の期間と捕捉率

| 明細 | 期間 | サイト全体のクリック | キーワード表のクリック | キーワード表の捕捉率 | ページ表の捕捉率 |
|---|---|---|---|---|---|
| 28 日 (queries.csv / pages.csv) | 2026-11-06 〜 2026-12-03 | 15344 | 2769 (22456 語) | 18.1% | 101.5% |
| 確定 7 日 (queries-finalized7d.csv / pages-finalized7d.csv) | 2026-11-27 〜 2026-12-03 | 3222 | 523 (7552 語) | 16.2% | 101.4% |

> キーワード表に無いクリックは GSC が検索語を伏せた分で、推定で埋めない。カテゴリ別の需要は [`DEMAND-LATEST.md`](./DEMAND-LATEST.md) を読む。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / ローリング28日 = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` の clicks/impressions/ctr/position は当初から
> ローリング28日合計だったため、列名を `*_rolling28d` に改名した (値は不変)。旧 LATEST の
> 「今週」「前週比」表示は 21 日重複の rolling 差であり WoW ではない。KPI は本ファイル上段の確定7日を使う。
