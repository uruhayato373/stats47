# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-22T21:51:47.829Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5725 件)

- ✅ done: 2756 件 (48.1% / impressions 計 193346)
- ⏳ needs-regen: 2969 件 (impressions 計 5203)
  - 内訳: stale-year 21 / blocker 7 / missing 2941
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **17.7 件/日** (2026-07-30 からの平均)
- 残り 2969 件 → **完了見込み 約 169 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 22 Dec 2026 21:49:00 GMT | private-establishments | 13 |
| Tue, 22 Dec 2026 21:48:59 GMT | private-employees-individual | 25 |
| Tue, 22 Dec 2026 21:48:59 GMT | personal-services-entertainment-private-net-value-added | 19 |
| Tue, 22 Dec 2026 21:48:59 GMT | prefectural-disbursements-municipal | 16 |
| Tue, 22 Dec 2026 21:48:59 GMT | private-employees-non-company-corporation | 15 |
| Tue, 22 Dec 2026 21:48:59 GMT | physicians-medical-facilities | 13 |
| Tue, 22 Dec 2026 21:48:59 GMT | physical-disability-participation-facility-count | 10 |
| Tue, 22 Dec 2026 21:48:59 GMT | private-employees-company | 10 |
| Tue, 22 Dec 2026 21:48:59 GMT | private-employees-size-30-49 | 10 |
| Tue, 22 Dec 2026 21:48:58 GMT | ordinary-construction-expense-municipal | 50 |
| Tue, 22 Dec 2026 21:48:58 GMT | owner-and-for-sale-housing-starts | 23 |
| Tue, 22 Dec 2026 21:48:58 GMT | owner-occupied-dwellings | 23 |
| Tue, 22 Dec 2026 21:48:58 GMT | paid-nursing-home-count | 17 |
| Tue, 22 Dec 2026 21:48:58 GMT | occupied-dwellings | 15 |
| Tue, 22 Dec 2026 21:48:58 GMT | other-services-private-sales | 15 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 551 | single-mother-households | stale-year | 🟠手動是正候補 | - |
| 469 | fishery-species-catch-snow-crab | blocker | 🟠手動是正候補 | internal-wording |
| 429 | real-disposable-income | stale-year | 🟠手動是正候補 | - |
| 239 | waste-treated-total | missing | 🟠手動是正候補 | - |
| 174 | single-mother-households-1-child | stale-year | 🟠手動是正候補 | - |
| 163 | real-public-debt-service-ratio | stale-year | 🟠手動是正候補 | - |
| 144 | voter-turnout-mayor | blocker | 🟠手動是正候補 | internal-wording |
| 128 | fishery-species-catch-pollock | blocker | 🟠手動是正候補 | internal-wording |
| 100 | urbanization-area | missing | 🟠手動是正候補 | - |
| 94 | factory-industrial-park-rate | blocker | 🟠手動是正候補 | internal-wording |
| 77 | property-income-municipal | missing | 🟠手動是正候補 | - |
| 71 | total-revenue-municipal | missing | 🟠手動是正候補 | - |
| 68 | avg-savings-rate-worker-households | stale-year | 🟠手動是正候補 | - |
| 65 | total-fertility-rate | stale-year | 🟠手動是正候補 | - |
| 63 | regular-employees | missing | 🟠手動是正候補 | - |
| 60 | japanese-population-female | missing | 🟠手動是正候補 | - |
| 57 | single-mother-households-3plus-children | missing | 🟠手動是正候補 | - |
| 56 | resident-registry-households-japanese | missing | 🟠手動是正候補 | - |
| 55 | self-employed-and-family-workers | missing | 🟠手動是正候補 | - |
| 54 | fishery-species-catch-kelp | blocker | 🟠手動是正候補 | internal-wording |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
