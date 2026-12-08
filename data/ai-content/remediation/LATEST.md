# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-08T05:30:25.888Z
- GSC snapshot: 2026-W48 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2624 件)

- ✅ done: 2624 件 (100.0% / impressions 計 216642)
- ⏳ needs-regen: 0 件 (impressions 計 0)
  - 内訳: —
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **18.5 件/日** (2026-07-30 からの平均)
- 残り 0 件 → **完了見込み 約 0 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 08 Dec 2026 04:49:09 GMT | census-population-change-5y | 110 |
| Tue, 08 Dec 2026 04:49:09 GMT | tissue-toilet-paper-group-consumption-expenditure | 44 |
| Tue, 08 Dec 2026 04:49:09 GMT | furniture-household-goods-budget-share-kakei | 5 |
| Tue, 08 Dec 2026 04:49:09 GMT | national-assessment-elementary-mathematics-correct-rate | 4 |
| Tue, 08 Dec 2026 04:49:09 GMT | natural-disaster-partially-damaged-houses | 1 |
| Tue, 08 Dec 2026 04:49:09 GMT | mens-jacket-consumption-quantity | 0 |
| Tue, 08 Dec 2026 04:49:09 GMT | national-assessment-elementary-japanese-correct-rate | 0 |
| Tue, 08 Dec 2026 04:49:09 GMT | vocational-school-consumption-expenditure | 0 |
| Tue, 08 Dec 2026 04:17:19 GMT | vacant-housing-secondary-residences | 26 |
| Tue, 08 Dec 2026 04:17:19 GMT | single-father-employment-rate | 6 |
| Tue, 08 Dec 2026 04:17:19 GMT | salt-intake-male-age-adjusted | 2 |
| Tue, 08 Dec 2026 04:17:19 GMT | single-mother-households-income-400to499 | 1 |
| Tue, 08 Dec 2026 04:17:18 GMT | public-rent-consumption-quantity | 0 |
| Tue, 08 Dec 2026 04:17:18 GMT | transport-communication-budget-share-kakei | 0 |
| Tue, 08 Dec 2026 04:17:17 GMT | medical-physicians-emergency-medicine | 44 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位0件。自動失敗が続いた場合だけ agent で是正する。
