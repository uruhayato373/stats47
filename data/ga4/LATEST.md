# GA4 Latest — 2026-W49

## 確定7日 KPI (jpFinalized7d — Japan-only clean。WoW はここだけ)

期間: 2026-11-29 〜 2026-12-05（直前7日: 2026-11-22 〜 2026-11-28・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Active Users | 5023 | 5474 | -451 (-8.2%) |
| Sessions | 6048 | 6431 | -383 (-6%) |
| Engaged Sessions | 4242 | 4564 | -322 (-7.1%) |
| Pageviews | 11397 | 11270 | +127 (+1.1%) |
| Engagement Rate | 70.14% | 70.97% | |

> pollution 監視: raw sessions 8420 − JP 6048 = 2372 (28.2%)。raw を KPI へ混ぜない。

## 参考系列 (legacy history — 基盤混在のため週次ゲートに使わない)

| Metric | 値 | basis |
|---|---|---|
| Active Users | 4971 | jp-calendar-week |
| Sessions | 5976 | jp-calendar-week |
| Pageviews | 11262 | jp-calendar-week |

> basis=jp-calendar-week は Japan-only カレンダー週 (2026-10-10 以前の日曜実行分は末日未確定。金曜に前週を取る現行は確定済み)、
> basis=raw-rolling28d は無フィルタ 28 日合計 (overseas/(not set) 汚染あり)。KPI は上段の確定7日を使う。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / legacy = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` は W22 以前が raw 28 日合計、W23 以降が Japan-only
> カレンダー週と基盤が混在していたため `basis` 列で行ごとに明記した (値は不変)。
