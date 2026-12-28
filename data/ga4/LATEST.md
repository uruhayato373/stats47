# GA4 Latest — 2026-W51

## 確定7日 KPI (jpFinalized7d — Japan-only clean。WoW はここだけ)

期間: 2026-12-13 〜 2026-12-19（直前7日: 2026-12-06 〜 2026-12-12・重複なし）

| Metric | 確定7日 | 直前7日 | WoW |
|---|---|---|---|
| Active Users | 5562 | 5026 | +536 (+10.7%) |
| Sessions | 6618 | 6020 | +598 (+9.9%) |
| Engaged Sessions | 4294 | 4198 | +96 (+2.3%) |
| Pageviews | 10574 | 10718 | -144 (-1.3%) |
| Engagement Rate | 64.88% | 69.73% | |

> pollution 監視: raw sessions 20435 − JP 6618 = 13817 (67.6%)。raw を KPI へ混ぜない。

## 参考系列 (legacy history — 基盤混在のため週次ゲートに使わない)

| Metric | 値 | basis |
|---|---|---|
| Active Users | 5104 | jp-calendar-week |
| Sessions | 6092 | jp-calendar-week |
| Pageviews | 10159 | jp-calendar-week |

> basis=jp-calendar-week は Japan-only カレンダー週 (2026-10-10 以前の日曜実行分は末日未確定。金曜に前週を取る現行は確定済み)、
> basis=raw-rolling28d は無フィルタ 28 日合計 (overseas/(not set) 汚染あり)。KPI は上段の確定7日を使う。

履歴: 確定7日 = [`history-finalized7d.csv`](./history-finalized7d.csv) / legacy = [`history.csv`](./history.csv)

> schema v2 (2026-07-28): 旧 `history.csv` は W22 以前が raw 28 日合計、W23 以降が Japan-only
> カレンダー週と基盤が混在していたため `basis` 列で行ごとに明記した (値は不変)。
