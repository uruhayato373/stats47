# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-04T00:06:41.786Z
- GSC snapshot: 2026-W47 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2624 件)

- ✅ done: 1407 件 (53.6% / impressions 計 172307)
- ⏳ needs-regen: 1217 件 (impressions 計 55397)
  - 内訳: stale-year 785 / missing 432
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **9.5 件/日** (2026-07-30 からの平均)
- 残り 1217 件 → **完了見込み 約 128 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 03 Dec 2026 00:10:43 GMT | beef-cattle-count | 302 |
| Thu, 03 Dec 2026 00:10:43 GMT | roundwood-production-volume | 295 |
| Thu, 03 Dec 2026 00:10:43 GMT | tsunami-evacuation-tower-count | 221 |
| Thu, 03 Dec 2026 00:10:42 GMT | milk-consumption-quantity | 296 |
| Thu, 03 Dec 2026 00:10:42 GMT | regional-industry-co2-emissions-estimate | 292 |
| Thu, 03 Dec 2026 00:10:42 GMT | inbound-travel-consumption-by-destination | 263 |
| Thu, 03 Dec 2026 00:10:42 GMT | road-tunnel-diagnosed-count | 253 |
| Thu, 03 Dec 2026 00:10:42 GMT | fresh-fruit-consumption-quantity | 247 |
| Thu, 03 Dec 2026 00:10:42 GMT | registered-museum-visitors | 233 |
| Thu, 03 Dec 2026 00:10:42 GMT | fresh-vegetables-consumption-quantity | 224 |
| Wed, 02 Dec 2026 22:23:24 GMT | gasoline-consumption-quantity | 689 |
| Wed, 02 Dec 2026 22:02:25 GMT | natto-consumption-expenditure | 1795 |
| Wed, 02 Dec 2026 21:59:02 GMT | total-population | 4065 |
| Wed, 02 Dec 2026 21:59:01 GMT | raw-milk-production | 1895 |
| Wed, 02 Dec 2026 21:59:01 GMT | food-manufacturing-establishments | 953 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 572 | tissue-paper-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 534 | dining-out-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 533 | psychiatric-bed-count | stale-year | 🟠手動是正候補 | - |
| 520 | cup-noodles-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 505 | fishery-species-catch-tuna | stale-year | 🟠手動是正候補 | - |
| 502 | coffee-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 498 | wedding-expense-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 494 | green-tea-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 471 | population-density-per-km2-inhabitable-area | stale-year | 🟠手動是正候補 | - |
| 468 | fishery-species-catch-snow-crab | stale-year | 🟠手動是正候補 | - |
| 455 | pasta-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 433 | grilled-eel-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 406 | banana-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 401 | apple-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 397 | cheese-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 388 | toilet-paper-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 385 | bread-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 382 | kerosene-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 380 | fish-paste-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 366 | salmon-consumption-quantity | stale-year | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
