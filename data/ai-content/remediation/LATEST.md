# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-25T11:43:23.437Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 755 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5840 件)

- ✅ done: 5830 件 (99.8% / impressions 計 198361)
- ⏳ needs-regen: 10 件 (impressions 計 188)
  - 内訳: stale-year 4 / missing 6
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **38.1 件/日** (2026-07-30 からの平均)
- 残り 10 件 → **完了見込み 約 1 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Fri, 25 Dec 2026 11:41:12 GMT | financial-assets-per-household | 0 |
| Fri, 25 Dec 2026 11:41:12 GMT | net-assets-per-household | 0 |
| Fri, 25 Dec 2026 11:41:12 GMT | sole-proprietor-aged-70-plus-rate | 0 |
| Fri, 25 Dec 2026 07:32:21 GMT | total-area-including-northern-territories-and-takeshima | 2 |
| Fri, 25 Dec 2026 07:25:12 GMT | sports-facility-count | 1 |
| Fri, 25 Dec 2026 07:20:36 GMT | zoo-count | 172 |
| Fri, 25 Dec 2026 07:20:36 GMT | retail-store-count-alt | 162 |
| Fri, 25 Dec 2026 07:20:36 GMT | secondary-industry-employees-per-establishment-census | 57 |
| Fri, 25 Dec 2026 07:20:36 GMT | port-inbound-ships | 55 |
| Fri, 25 Dec 2026 07:20:36 GMT | tsunami-evacuation-building-count | 43 |
| Fri, 25 Dec 2026 07:20:36 GMT | transport-communication-expenditure-total | 14 |
| Fri, 25 Dec 2026 07:20:36 GMT | regional-perinatal-center-count | 12 |
| Fri, 25 Dec 2026 07:20:36 GMT | urban-parks-area | 0 |
| Fri, 25 Dec 2026 07:20:36 GMT | womens-pants-consumption-expenditure | 0 |
| Fri, 25 Dec 2026 07:20:35 GMT | physicians-in-medical-facilities | 132 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 176 | gini-coefficient-disposable-income | stale-year | 🟠手動是正候補 | - |
| 12 | gini-coefficient-financial-assets | stale-year | 🟠手動是正候補 | - |
| 0 | agricultural-management-entity-count | stale-year | 🟠手動是正候補 | - |
| 0 | core-farm-worker-aged-65-plus-rate | missing | 🟠手動是正候補 | - |
| 0 | farm-successor-secured-rate | missing | 🟠手動是正候補 | - |
| 0 | housing-land-debt-per-household | stale-year | 🟠手動是正候補 | - |
| 0 | junior-high-full-school-lunch-rate | missing | 🟠手動是正候補 | - |
| 0 | school-lunch-monthly-fee-elementary | missing | 🟠手動是正候補 | - |
| 0 | school-lunch-monthly-fee-junior-high | missing | 🟠手動是正候補 | - |
| 0 | u-turn-rate-by-birth-prefecture | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位10件。自動失敗が続いた場合だけ agent で是正する。
