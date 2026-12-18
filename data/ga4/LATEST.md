# GA4 Latest — 2026-W50

## 確定7日 KPI (jpFinalized7d — Japan-only clean。WoW はここだけ)

期間: 2026-12-06 〜 2026-12-12（直前7日: 2026-11-29 〜 2026-12-05・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Active Users | 5026 | 5023 | +3 (+0.1%) |
| Sessions | 6020 | 6048 | -28 (-0.5%) |
| Engaged Sessions | 4198 | 4242 | -44 (-1%) |
| Pageviews | 10718 | 11397 | -679 (-6%) |
| Engagement Rate | 69.73% | 70.14% | |

> pollution 監視: raw sessions 10982 − JP 6020 = 4962 (45.2%)。raw を KPI へ混ぜない。

## 参考系列 (legacy history — 基盤混在のため週次ゲートに使わない)

| Metric | 値 | basis |
|---|---|---|
| Active Users | 5611 | jp-calendar-week |
| Sessions | 6537 | jp-calendar-week |
| Pageviews | 11164 | jp-calendar-week |

> basis=jp-calendar-week は Japan-only カレンダー週 (2026-10-10 以前の日曜実行分は末日未確定。金曜に前週を取る現行は確定済み)、
> basis=raw-rolling28d は無フィルタ 28 日合計 (overseas/(not set) 汚染あり)。KPI は上段の確定7日を使う。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / legacy = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` は W22 以前が raw 28 日合計、W23 以降が Japan-only
> カレンダー週と基盤が混在していたため `basis` 列で行ごとに明記した (値は不変)。
