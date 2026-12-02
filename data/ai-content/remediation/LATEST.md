# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-02T22:00:00.977Z
- GSC snapshot: 2026-W47 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2624 件)

- ✅ done: 1395 件 (53.2% / impressions 計 167197)
- ⏳ needs-regen: 1229 件 (impressions 計 60507)
  - 内訳: stale-year 787 / missing 442
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 🚧 quarantine — critic 常習不合格で自動生成を停止中 (2 件)

`--next` から除外している。生成しても critic を通らないため。手動 agent での再是正か、
プロンプト/データ側の是正が要る (直って PASS すれば自動で解除)。

| key | 連続失敗 | 直近理由 | 最終失敗日 |
|---|---|---|---|
| natto-consumption-expenditure | 4 | gemini-daily | 2026-12-02 |
| gasoline-consumption-quantity | 4 | gemini-daily | 2026-12-02 |

## 進捗 (progress-history.csv より)

- 消化ペース: **9.6 件/日** (2026-07-30 からの平均)
- 残り 1229 件 → **完了見込み 約 129 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Wed, 02 Dec 2026 21:59:02 GMT | total-population | 4065 |
| Wed, 02 Dec 2026 21:59:01 GMT | raw-milk-production | 1895 |
| Wed, 02 Dec 2026 21:59:01 GMT | food-manufacturing-establishments | 953 |
| Wed, 02 Dec 2026 21:59:01 GMT | mayonnaise-consumption-quantity | 31 |
| Wed, 02 Dec 2026 21:59:00 GMT | manufacturing-shipment-amount | 5514 |
| Wed, 02 Dec 2026 21:59:00 GMT | inbound-visitors-by-destination | 3320 |
| Wed, 02 Dec 2026 21:59:00 GMT | manufacturing-establishments | 1663 |
| Wed, 02 Dec 2026 21:59:00 GMT | icecream-consumption-expenditure | 1432 |
| Wed, 02 Dec 2026 21:59:00 GMT | rice-consumption-quantity | 1349 |
| Wed, 02 Dec 2026 21:52:45 GMT | food-manufacturing-shipment-amount | 523 |
| Wed, 02 Dec 2026 21:23:06 GMT | forestry-mushroom-output-value | 583 |
| Wed, 02 Dec 2026 21:23:06 GMT | fresh-seafood-consumption-quantity | 562 |
| Wed, 02 Dec 2026 21:23:06 GMT | pm25-general-station-compliance-rate | 433 |
| Wed, 02 Dec 2026 21:23:06 GMT | confectionery-consumption-expenditure | 336 |
| Wed, 02 Dec 2026 21:23:06 GMT | deaths-cerebral-infarction-per-100k | 329 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 1795 | natto-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 689 | gasoline-consumption-quantity | stale-year | 🟠手動是正候補 | - |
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

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
