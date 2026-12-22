# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-22T22:02:59.529Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5725 件)

- ✅ done: 2812 件 (49.1% / impressions 計 196336)
- ⏳ needs-regen: 2913 件 (impressions 計 2213)
  - 内訳: blocker 7 / stale-year 13 / missing 2893
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **18.0 件/日** (2026-07-30 からの平均)
- 残り 2913 件 → **完了見込み 約 162 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 22 Dec 2026 21:59:54 GMT | waste-treated-total | 239 |
| Tue, 22 Dec 2026 21:59:54 GMT | workers-in-other-prefecture | 38 |
| Tue, 22 Dec 2026 21:59:54 GMT | workers-in-own-municipality-male | 18 |
| Tue, 22 Dec 2026 21:59:54 GMT | workers-living-in-other-prefecture | 15 |
| Tue, 22 Dec 2026 21:59:54 GMT | workers-in-other-prefecture-male | 12 |
| Tue, 22 Dec 2026 21:59:54 GMT | wholesale-retail-private-net-value-added | 10 |
| Tue, 22 Dec 2026 21:59:54 GMT | waste-recycled-after-processing | 9 |
| Tue, 22 Dec 2026 21:59:53 GMT | urbanization-area | 100 |
| Tue, 22 Dec 2026 21:59:53 GMT | waste-generated-planned-collection | 50 |
| Tue, 22 Dec 2026 21:59:53 GMT | unemployed-persons | 42 |
| Tue, 22 Dec 2026 21:59:53 GMT | waste-direct-recycling | 39 |
| Tue, 22 Dec 2026 21:59:53 GMT | waste-generated-group-collection | 30 |
| Tue, 22 Dec 2026 21:59:53 GMT | waste-generated-direct-delivery | 26 |
| Tue, 22 Dec 2026 21:59:53 GMT | use-district-area | 19 |
| Tue, 22 Dec 2026 21:59:53 GMT | unemployed-persons-male | 12 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 469 | fishery-species-catch-snow-crab | blocker | 🟠手動是正候補 | internal-wording |
| 144 | voter-turnout-mayor | blocker | 🟠手動是正候補 | internal-wording |
| 128 | fishery-species-catch-pollock | blocker | 🟠手動是正候補 | internal-wording |
| 94 | factory-industrial-park-rate | blocker | 🟠手動是正候補 | internal-wording |
| 68 | avg-savings-rate-worker-households | stale-year | 🟠手動是正候補 | - |
| 60 | japanese-population-female | missing | 🟠手動是正候補 | - |
| 54 | fishery-species-catch-kelp | blocker | 🟠手動是正候補 | internal-wording |
| 43 | gender-wage-gap | stale-year | 🟠手動是正候補 | - |
| 37 | population-aged-80-plus | missing | 🟠手動是正候補 | - |
| 32 | elderly-single-households | missing | 🟠手動是正候補 | - |
| 30 | population-aged-70-plus | missing | 🟠手動是正候補 | - |
| 30 | urbanization-control-area-city | missing | 🟠手動是正候補 | - |
| 28 | japanese-population-male | missing | 🟠手動是正候補 | - |
| 24 | cook-licensees-by-prefecture | blocker | 🟠手動是正候補 | internal-wording |
| 24 | median-age | missing | 🟠手動是正候補 | - |
| 19 | minicar-count | missing | 🟠手動是正候補 | - |
| 19 | part-time-workers | missing | 🟠手動是正候補 | - |
| 18 | population-aged-14-19 | missing | 🟠手動是正候補 | - |
| 18 | population-aged-40-plus | missing | 🟠手動是正候補 | - |
| 18 | population-aged-60-plus | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
