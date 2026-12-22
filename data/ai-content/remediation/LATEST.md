# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-22T21:56:41.972Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5725 件)

- ✅ done: 2789 件 (48.7% / impressions 計 195457)
- ⏳ needs-regen: 2936 件 (impressions 計 3092)
  - 内訳: blocker 7 / missing 2914 / stale-year 15
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **17.9 件/日** (2026-07-30 からの平均)
- 残り 2936 件 → **完了見込み 約 165 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 22 Dec 2026 21:54:14 GMT | subsistence-farm-households | 46 |
| Tue, 22 Dec 2026 21:54:14 GMT | social-welfare-expense-municipal | 44 |
| Tue, 22 Dec 2026 21:54:14 GMT | single-father-households-3plus-children | 18 |
| Tue, 22 Dec 2026 21:54:13 GMT | single-mother-households | 551 |
| Tue, 22 Dec 2026 21:54:13 GMT | single-mother-households-1-child | 174 |
| Tue, 22 Dec 2026 21:54:13 GMT | single-mother-households-3plus-children | 57 |
| Tue, 22 Dec 2026 21:54:13 GMT | self-employed-and-family-workers | 55 |
| Tue, 22 Dec 2026 21:54:13 GMT | secondary-industry-workers | 41 |
| Tue, 22 Dec 2026 21:54:13 GMT | retail-floor-space | 26 |
| Tue, 22 Dec 2026 21:54:13 GMT | road-bridge-expense-municipal | 19 |
| Tue, 22 Dec 2026 21:54:13 GMT | senior-welfare-center-count | 18 |
| Tue, 22 Dec 2026 21:54:13 GMT | septic-tank-flush-rate | 13 |
| Tue, 22 Dec 2026 21:54:13 GMT | subsidies-expense-municipal | 13 |
| Tue, 22 Dec 2026 21:54:13 GMT | single-person-household-old-population-ratio | 12 |
| Tue, 22 Dec 2026 21:54:13 GMT | retail-private-establishments | 10 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 469 | fishery-species-catch-snow-crab | blocker | 🟠手動是正候補 | internal-wording |
| 239 | waste-treated-total | missing | 🟠手動是正候補 | - |
| 144 | voter-turnout-mayor | blocker | 🟠手動是正候補 | internal-wording |
| 128 | fishery-species-catch-pollock | blocker | 🟠手動是正候補 | internal-wording |
| 100 | urbanization-area | missing | 🟠手動是正候補 | - |
| 94 | factory-industrial-park-rate | blocker | 🟠手動是正候補 | internal-wording |
| 71 | total-revenue-municipal | missing | 🟠手動是正候補 | - |
| 68 | avg-savings-rate-worker-households | stale-year | 🟠手動是正候補 | - |
| 65 | total-fertility-rate | stale-year | 🟠手動是正候補 | - |
| 60 | japanese-population-female | missing | 🟠手動是正候補 | - |
| 54 | fishery-species-catch-kelp | blocker | 🟠手動是正候補 | internal-wording |
| 50 | waste-generated-planned-collection | missing | 🟠手動是正候補 | - |
| 43 | gender-wage-gap | stale-year | 🟠手動是正候補 | - |
| 42 | unemployed-persons | missing | 🟠手動是正候補 | - |
| 39 | waste-direct-recycling | missing | 🟠手動是正候補 | - |
| 38 | workers-in-other-prefecture | missing | 🟠手動是正候補 | - |
| 37 | population-aged-80-plus | missing | 🟠手動是正候補 | - |
| 32 | elderly-single-households | missing | 🟠手動是正候補 | - |
| 30 | population-aged-70-plus | missing | 🟠手動是正候補 | - |
| 30 | urbanization-control-area-city | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
