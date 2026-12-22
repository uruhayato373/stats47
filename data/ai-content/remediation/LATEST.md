# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-22T21:41:09.828Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5725 件)

- ✅ done: 2690 件 (47.0% / impressions 計 191439)
- ⏳ needs-regen: 3035 件 (impressions 計 7110)
  - 内訳: stale-year 27 / blocker 7 / missing 3001
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **17.2 件/日** (2026-07-30 からの平均)
- 残り 3035 件 → **完了見込み 約 177 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 22 Dec 2026 21:39:01 GMT | elderly-friendly-apartment-dwellings | 15 |
| Tue, 22 Dec 2026 21:39:00 GMT | dispatched-workers | 54 |
| Tue, 22 Dec 2026 21:39:00 GMT | disaster-recovery-expense-municipal | 9 |
| Tue, 22 Dec 2026 21:38:59 GMT | divorces | 141 |
| Tue, 22 Dec 2026 21:38:59 GMT | culture-recreation-expenditure-ratio-multi-person-households | 72 |
| Tue, 22 Dec 2026 21:38:59 GMT | cpi-change-rate-culture-recreation | 41 |
| Tue, 22 Dec 2026 21:38:59 GMT | education-attainment-graduates-total | 34 |
| Tue, 22 Dec 2026 21:38:59 GMT | detached-houses-wooden | 29 |
| Tue, 22 Dec 2026 21:38:59 GMT | debt-service-by-purpose-municipal | 27 |
| Tue, 22 Dec 2026 21:38:59 GMT | detached-houses | 23 |
| Tue, 22 Dec 2026 21:38:59 GMT | current-balance-ratio | 21 |
| Tue, 22 Dec 2026 21:38:59 GMT | debt-service-by-nature-municipal | 19 |
| Tue, 22 Dec 2026 21:38:59 GMT | design-application-count | 15 |
| Tue, 22 Dec 2026 21:38:59 GMT | early-neonatal-deaths | 10 |
| Tue, 22 Dec 2026 21:38:59 GMT | dependent-population-index | 9 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 551 | single-mother-households | stale-year | 🟠手動是正候補 | - |
| 469 | fishery-species-catch-snow-crab | blocker | 🟠手動是正候補 | internal-wording |
| 429 | real-disposable-income | stale-year | 🟠手動是正候補 | - |
| 239 | waste-treated-total | missing | 🟠手動是正候補 | - |
| 174 | single-mother-households-1-child | stale-year | 🟠手動是正候補 | - |
| 164 | employed-persons-mainly-working | missing | 🟠手動是正候補 | - |
| 163 | real-public-debt-service-ratio | stale-year | 🟠手動是正候補 | - |
| 144 | voter-turnout-mayor | blocker | 🟠手動是正候補 | internal-wording |
| 137 | marriages | stale-year | 🟠手動是正候補 | - |
| 128 | fishery-species-catch-pollock | blocker | 🟠手動是正候補 | internal-wording |
| 121 | fiscal-strength-index-prefecture | stale-year | 🟠手動是正候補 | - |
| 100 | golf-course-tax-grant-municipal | missing | 🟠手動是正候補 | - |
| 100 | urbanization-area | missing | 🟠手動是正候補 | - |
| 94 | factory-industrial-park-rate | blocker | 🟠手動是正候補 | internal-wording |
| 77 | property-income-municipal | missing | 🟠手動是正候補 | - |
| 74 | national-treasury-disbursements-municipal | missing | 🟠手動是正候補 | - |
| 71 | total-revenue-municipal | missing | 🟠手動是正候補 | - |
| 68 | avg-savings-rate-worker-households | stale-year | 🟠手動是正候補 | - |
| 65 | total-fertility-rate | stale-year | 🟠手動是正候補 | - |
| 64 | kindergarten-enrollment-city | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
