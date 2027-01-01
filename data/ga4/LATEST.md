# GA4 Latest — 2026-W52

## 確定7日 KPI (jpFinalized7d — Japan-only clean。WoW はここだけ)

期間: 2026-12-20 〜 2026-12-26（直前7日: 2026-12-13 〜 2026-12-19・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Active Users | 5331 | 5562 | -231 (-4.2%) |
| Sessions | 6061 | 6618 | -557 (-8.4%) |
| Engaged Sessions | 3920 | 4294 | -374 (-8.7%) |
| Pageviews | 9695 | 10574 | -879 (-8.3%) |
| Engagement Rate | 64.68% | 64.88% | |

> pollution 監視: raw sessions 41215 − JP 6061 = 35154 (85.3%)。raw を KPI へ混ぜない。

## 参考系列 (legacy history — 基盤混在のため週次ゲートに使わない)

| Metric | 値 | basis |
|---|---|---|
| Active Users | 5399 | jp-calendar-week |
| Sessions | 6119 | jp-calendar-week |
| Pageviews | 9620 | jp-calendar-week |

> basis=jp-calendar-week は Japan-only カレンダー週 (2026-10-10 以前の日曜実行分は末日未確定。金曜に前週を取る現行は確定済み)、
> basis=raw-rolling28d は無フィルタ 28 日合計 (overseas/(not set) 汚染あり)。KPI は上段の確定7日を使う。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / legacy = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` は W22 以前が raw 28 日合計、W23 以降が Japan-only
> カレンダー週と基盤が混在していたため `basis` 列で行ごとに明記した (値は不変)。
