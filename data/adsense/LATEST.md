# AdSense Latest — 2026-W49

## 確定7日 KPI (finalized7d・前週比は直前の重複しない7日)

期間: 2026-11-29 〜 2026-12-05 (前週比の相手: 2026-11-22 〜 2026-11-28)

| Metric | 確定7日 | 前週比 |
|---|---|---|
| Earnings | 1197.00 ▲ |  (+16.0%) |
| Page Views | 8514 ▼ |  (-10.1%) |
| Page RPM | 141.000 ▲ | |
| Impressions | 23834 ▼ |  (-3.3%) |
| 公式 Imp RPM | ¥50.00 | |
| Clicks | 162 ▲ |  (+13.3%) |
| CTR | 0.68% · | |
| 公式 CPC | ¥7.00 | |
| Viewability | 57.6% · | |
| Ad Requests | 39775 | |
| Coverage | 77.4% | |

## 収益分解

- Impression density (imp/PV): **2.799** (前週 2.603)
- Viewable imp / PV: **1.612**
- 公式 Imp RPM: ¥50.00 / 公式 CPC: ¥7.00

## デバイス別（確定7日 / 前週比）

| Platform | RPM | Viewability | 公式CPC | 収益/click(legacy) | imp/PV | Earnings |
|---|---|---|---|---|---|---|
| Connected TV | ¥0.00 ▼ | 0.0% ▼ -50.0pp | ¥0.00 | ¥0.00 | 0.000 | ¥0.00 |
| Desktop | ¥79.00 ▲ | 63.4% ▲ | ¥8.00 | ¥8.33 | 2.460 | ¥408.00 (+2.5%) |
| Mobile | ¥253.00 ▲ | 50.3% · | ¥7.00 | ¥7.06 | 3.443 | ¥762.00 (+23.3%) |
| Tablet | ¥84.00 ▲ | 50.9% ▼ -9.6pp | ¥5.00 | ¥5.20 | 2.227 | ¥26.00 (+62.5%) |

> ⚠️ **要確認の退行**: Tablet viewability -9.6pp（60.5%→50.9%）

## ページ種別 (GA4・確定7日と同じ窓・全世界)

| ページ種別 | PV | 広告の表示 | クリック | 収益 | 1,000 PV あたり | 前週の 1,000 PV あたり |
|---|---|---|---|---|---|---|
| ランキング | 5010 | 9845 | 65 | ¥463 | ¥92.4 | ¥82.9 |
| ブログ記事 | 2199 | 5429 | 27 | ¥260 | ¥118.4 | ¥98.6 |
| その他 | 2928 | 3601 | 24 | ¥248 | ¥84.7 | ¥65.5 |
| 地域 (県・市区町村) | 953 | 1334 | 7 | ¥77 | ¥80.4 | ¥38.7 |
| テーマ | 1374 | 1367 | 15 | ¥65 | ¥47.4 | ¥38.0 |
| ホーム | 367 | 666 | 1 | ¥31 | ¥83.4 | ¥43.7 |
| カテゴリ | 157 | 251 | 0 | ¥7 | ¥42.2 | ¥68.4 |
| 検索 | 432 | 279 | 0 | ¥5 | ¥11.7 | ¥8.8 |
| 合計 | 13420 | 22772 | 139 | ¥1155 | ¥86.1 | |

> GA4 の AdSense 連携 (2026-10-13〜) のページ別の値を `page-type.mjs` で分類した。合計は AdSense の値より少なく出る週がある (W43 ¥182 対 ¥210、W44 ¥266 対 ¥313。11-04〜11-10 は ¥596 対 ¥611)。収益の総額は上の AdSense の値を使い、この表はページ種別どうしの比較に使う。クリックは少ないので、判断は 1,000 PV あたりで行う。

履歴: [`history.csv`](./history.csv) / [`history-devices.csv`](./history-devices.csv) (デバイス別) / [`history-units.csv`](./history-units.csv) (ユニット別) / [`history-formats.csv`](./history-formats.csv) (フォーマット別) / [`history-placements.csv`](./history-placements.csv) (配置別) / [`history-bid-types.csv`](./history-bid-types.csv) (入札型別) / [`history-page-types.csv`](./history-page-types.csv) (ページ種別)

> schema v2 (2026-07-28): 公式 `COST_PER_CLICK`/`IMPRESSIONS_RPM`/`AD_REQUESTS`/`AD_REQUESTS_COVERAGE` を追加。
> 旧 `cpc` 列 (earnings/clicks) は**公式 CPC ではない**ため `earnings_per_click_legacy` へ改名した (値は不変)。
> 公式値が無い過去週は `-` (null)。0 で埋めない。ESTIMATED_EARNINGS は月次確定まで変動しうる推定値。
