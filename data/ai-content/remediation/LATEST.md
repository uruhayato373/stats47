# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-05T00:06:30.132Z
- GSC snapshot: 2026-W48 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2624 件)

- ✅ done: 1421 件 (54.2% / impressions 計 167869)
- ⏳ needs-regen: 1203 件 (impressions 計 48773)
  - 内訳: stale-year 785 / missing 418
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **9.6 件/日** (2026-07-30 からの平均)
- 残り 1203 件 → **完了見込み 約 126 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Fri, 04 Dec 2026 00:13:22 GMT | pm25-compliant-general-station-count | 122 |
| Fri, 04 Dec 2026 00:13:21 GMT | individual-evacuation-plan-coverage-rate | 214 |
| Fri, 04 Dec 2026 00:13:21 GMT | prefectural-manager-female-share | 143 |
| Fri, 04 Dec 2026 00:13:21 GMT | road-bridge-diagnosed-count | 139 |
| Fri, 04 Dec 2026 00:13:21 GMT | patent-application-count | 126 |
| Fri, 04 Dec 2026 00:13:21 GMT | specific-health-guidance-completion-rate | 106 |
| Fri, 04 Dec 2026 00:13:21 GMT | prefecture-designated-cultural-property-count | 83 |
| Fri, 04 Dec 2026 00:13:20 GMT | metabolic-syndrome-prevalence-among-checkup-recipients | 235 |
| Fri, 04 Dec 2026 00:13:20 GMT | other-vegetables-group-consumption-quantity | 213 |
| Fri, 04 Dec 2026 00:13:20 GMT | mothers-age-at-first-birth | 176 |
| Fri, 04 Dec 2026 00:13:20 GMT | delivery-hospital-count | 145 |
| Fri, 04 Dec 2026 00:13:20 GMT | high-school-club-per100-rugby-male | 135 |
| Fri, 04 Dec 2026 00:13:20 GMT | business-opening-rate | 118 |
| Fri, 04 Dec 2026 00:13:20 GMT | natural-disaster-missing-persons | 108 |
| Thu, 03 Dec 2026 00:10:43 GMT | roundwood-production-volume | 266 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 784 | psychiatric-bed-count | stale-year | 🟠手動是正候補 | - |
| 776 | roundwood-sugi-production-volume | missing | 🟠手動是正候補 | - |
| 635 | fishery-species-catch-tuna | stale-year | 🟠手動是正候補 | - |
| 582 | katsuobushi-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 539 | cup-noodles-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 533 | fishery-species-catch-snow-crab | stale-year | 🟠手動是正候補 | - |
| 533 | tissue-paper-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 499 | population-density-per-km2-inhabitable-area | stale-year | 🟠手動是正候補 | - |
| 490 | pasta-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 473 | dining-out-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 443 | green-tea-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 430 | apple-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 411 | fishery-species-catch-yellowtail | stale-year | 🟠手動是正候補 | - |
| 402 | fish-paste-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 389 | bread-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 386 | kerosene-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 381 | banana-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 376 | coffee-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 348 | sweet-potato-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 342 | grilled-eel-consumption-expenditure | stale-year | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
