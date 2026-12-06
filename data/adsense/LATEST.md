# AdSense Latest — 2026-W48

## 確定7日 KPI (finalized7d・前週比は直前の重複しない7日)

期間: 2026-11-22 〜 2026-11-28 (前週比の相手: 2026-11-15 〜 2026-11-21)

| Metric | 確定7日 | 前週比 |
|---|---|---|
| Earnings | 1032.00 ▲ |  (+31.6%) |
| Page Views | 9468 ▼ |  (-10.3%) |
| Page RPM | 109.000 ▲ | |
| Impressions | 24641 ▲ |  (+2.4%) |
| 公式 Imp RPM | ¥42.00 | |
| Clicks | 143 ▲ |  (+5.9%) |
| CTR | 0.58% · | |
| 公式 CPC | ¥7.00 | |
| Viewability | 56.8% · | |
| Ad Requests | 43336 | |
| Coverage | 76.1% | |

## 収益分解

- Impression density (imp/PV): **2.603** (前週 2.281)
- Viewable imp / PV: **1.477**
- 公式 Imp RPM: ¥42.00 / 公式 CPC: ¥7.00

## デバイス別（確定7日 / 前週比）

| Platform | RPM | Viewability | 公式CPC | 収益/click(legacy) | imp/PV | Earnings |
|---|---|---|---|---|---|---|
| Connected TV | ¥66.00 | 50.0% | ¥0.00 | ¥0.00 | 2.000 | ¥0.00 |
| Desktop | ¥70.00 ▲ | 61.9% · | ¥10.00 | ¥10.47 | 2.171 | ¥398.00 (+37.2%) |
| Mobile | ¥174.00 ▲ | 50.9% ▼ | ¥6.00 | ¥6.12 | 3.320 | ¥618.00 (+29.6%) |
| Tablet | ¥59.00 ▲ | 60.5% ▲ +11.0pp | ¥4.00 | ¥4.00 | 2.242 | ¥16.00 (-5.9%) |

## ページ種別 (GA4・確定7日と同じ窓・全世界)

| ページ種別 | PV | 広告の表示 | クリック | 収益 | 1,000 PV あたり | 前週の 1,000 PV あたり |
|---|---|---|---|---|---|---|
| ランキング | 5930 | 11587 | 68 | ¥491 | ¥82.9 | ¥58.1 |
| ブログ記事 | 2252 | 5202 | 19 | ¥222 | ¥98.6 | ¥86.0 |
| その他 | 2839 | 3261 | 27 | ¥186 | ¥65.5 | ¥34.3 |
| テーマ | 1292 | 1434 | 8 | ¥49 | ¥38.0 | ¥27.0 |
| 地域 (県・市区町村) | 933 | 1163 | 2 | ¥36 | ¥38.7 | ¥28.6 |
| ホーム | 302 | 507 | 0 | ¥13 | ¥43.7 | ¥35.0 |
| カテゴリ | 158 | 311 | 0 | ¥11 | ¥68.4 | ¥30.1 |
| 検索 | 301 | 170 | 0 | ¥3 | ¥8.8 | ¥9.9 |
| 合計 | 14007 | 23635 | 124 | ¥1011 | ¥72.2 | |

> GA4 の AdSense 連携 (2026-10-13〜) のページ別の値を `page-type.mjs` で分類した。合計は AdSense の値より少なく出る週がある (W43 ¥182 対 ¥210、W44 ¥266 対 ¥313。11-04〜11-10 は ¥596 対 ¥611)。収益の総額は上の AdSense の値を使い、この表はページ種別どうしの比較に使う。クリックは少ないので、判断は 1,000 PV あたりで行う。

履歴: [`history.csv`](./history.csv) / [`history-devices.csv`](./history-devices.csv) (デバイス別) / [`history-units.csv`](./history-units.csv) (ユニット別) / [`history-formats.csv`](./history-formats.csv) (フォーマット別) / [`history-placements.csv`](./history-placements.csv) (配置別) / [`history-bid-types.csv`](./history-bid-types.csv) (入札型別) / [`history-page-types.csv`](./history-page-types.csv) (ページ種別)

> schema v2 (2026-07-28): 公式 `COST_PER_CLICK`/`IMPRESSIONS_RPM`/`AD_REQUESTS`/`AD_REQUESTS_COVERAGE` を追加。
> 旧 `cpc` 列 (earnings/clicks) は**公式 CPC ではない**ため `earnings_per_click_legacy` へ改名した (値は不変)。
> 公式値が無い過去週は `-` (null)。0 で埋めない。ESTIMATED_EARNINGS は月次確定まで変動しうる推定値。
