# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-02T21:54:42.653Z
- GSC snapshot: 2026-W47 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2624 件)

- ✅ done: 1386 件 (52.8% / impressions 計 146975)
- ⏳ needs-regen: 1238 件 (impressions 計 80729)
  - 内訳: stale-year 793 / missing 445
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 🚧 quarantine — critic 常習不合格で自動生成を停止中 (11 件)

`--next` から除外している。生成しても critic を通らないため。手動 agent での再是正か、
プロンプト/データ側の是正が要る (直って PASS すれば自動で解除)。

| key | 連続失敗 | 直近理由 | 最終失敗日 |
|---|---|---|---|
| mayonnaise-consumption-quantity | 3 | claude-local | 2026-09-05 |
| natto-consumption-expenditure | 3 | gemini-daily | 2026-11-11 |
| manufacturing-shipment-amount | 3 | gemini-daily | 2026-11-11 |
| inbound-visitors-by-destination | 3 | gemini-daily | 2026-11-12 |
| raw-milk-production | 3 | gemini-daily | 2026-11-14 |
| rice-consumption-quantity | 3 | gemini-daily | 2026-11-15 |
| total-population | 3 | gemini-daily | 2026-11-16 |
| manufacturing-establishments | 3 | gemini-daily | 2026-11-18 |
| food-manufacturing-establishments | 3 | gemini-daily | 2026-11-18 |
| icecream-consumption-expenditure | 3 | gemini-daily | 2026-11-22 |
| gasoline-consumption-quantity | 3 | gemini-daily | 2026-12-01 |

## 進捗 (progress-history.csv より)

- 消化ペース: **9.5 件/日** (2026-07-30 からの平均)
- 残り 1238 件 → **完了見込み 約 131 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Wed, 02 Dec 2026 21:52:45 GMT | food-manufacturing-shipment-amount | 523 |
| Wed, 02 Dec 2026 21:23:06 GMT | forestry-mushroom-output-value | 583 |
| Wed, 02 Dec 2026 21:23:06 GMT | fresh-seafood-consumption-quantity | 562 |
| Wed, 02 Dec 2026 21:23:06 GMT | pm25-general-station-compliance-rate | 433 |
| Wed, 02 Dec 2026 21:23:06 GMT | confectionery-consumption-expenditure | 336 |
| Wed, 02 Dec 2026 21:23:06 GMT | deaths-cerebral-infarction-per-100k | 329 |
| Wed, 02 Dec 2026 21:23:06 GMT | public-school-closures-cumulative | 315 |
| Wed, 02 Dec 2026 21:23:06 GMT | long-term-care-certified-persons | 297 |
| Wed, 02 Dec 2026 17:31:33 GMT | regional-co2-emissions-estimate | 578 |
| Wed, 02 Dec 2026 17:31:32 GMT | food-self-sufficiency-rate-calorie | 1353 |
| Tue, 01 Dec 2026 10:57:13 GMT | tuna-consumption-quantity | 592 |
| Tue, 01 Dec 2026 10:57:12 GMT | miso-consumption-quantity | 598 |
| Mon, 30 Nov 2026 22:13:16 GMT | fiscal-strength-index-prefecture | 31 |
| Mon, 30 Nov 2026 10:53:00 GMT | treatment-rate-mental-disorder-inpatient | 229 |
| Mon, 30 Nov 2026 10:53:00 GMT | treatment-rate-schizophrenia-inpatient | 200 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 5514 | manufacturing-shipment-amount | stale-year | 🟠手動是正候補 | - |
| 4065 | total-population | stale-year | 🟠手動是正候補 | - |
| 3320 | inbound-visitors-by-destination | missing | 🟠手動是正候補 | - |
| 1895 | raw-milk-production | missing | 🟠手動是正候補 | - |
| 1795 | natto-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 1663 | manufacturing-establishments | stale-year | 🟠手動是正候補 | - |
| 1432 | icecream-consumption-expenditure | stale-year | 🟠手動是正候補 | - |
| 1349 | rice-consumption-quantity | stale-year | 🟠手動是正候補 | - |
| 953 | food-manufacturing-establishments | missing | 🟠手動是正候補 | - |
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

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
