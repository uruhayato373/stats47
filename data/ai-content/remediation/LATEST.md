# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-07T12:01:18.224Z
- GSC snapshot: 2026-W48 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2624 件)

- ✅ done: 1477 件 (56.3% / impressions 計 173402)
- ⏳ needs-regen: 1147 件 (impressions 計 43240)
  - 内訳: stale-year 785 / missing 362
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 🚧 quarantine — critic 常習不合格で自動生成を停止中 (1 件)

`--next` から除外している。生成しても critic を通らないため。手動 agent での再是正か、
プロンプト/データ側の是正が要る (直って PASS すれば自動で解除)。

| key | 連続失敗 | 直近理由 | 最終失敗日 |
|---|---|---|---|
| census-population-change-5y | 3 | gemini-daily | 2026-12-07 |

## 進捗 (progress-history.csv より)

- 消化ペース: **9.9 件/日** (2026-07-30 からの平均)
- 残り 1147 件 → **完了見込み 約 117 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Mon, 07 Dec 2026 00:14:07 GMT | vacant-housing-for-rent | 64 |
| Mon, 07 Dec 2026 00:14:07 GMT | internet-usage-rate-10plus | 58 |
| Mon, 07 Dec 2026 00:14:07 GMT | national-assessment-elementary-reading-like-rate | 57 |
| Mon, 07 Dec 2026 00:14:07 GMT | natural-disaster-deaths | 56 |
| Mon, 07 Dec 2026 00:14:07 GMT | vacant-housing-excluding-rental-sale-secondary | 49 |
| Mon, 07 Dec 2026 00:14:07 GMT | single-mother-public-assistance-households | 48 |
| Mon, 07 Dec 2026 00:14:07 GMT | tsunami-evacuation-building-count | 47 |
| Mon, 07 Dec 2026 00:14:06 GMT | regional-waste-co2-emissions-estimate | 63 |
| Mon, 07 Dec 2026 00:14:06 GMT | alcohol-sales-per-adult-total | 61 |
| Mon, 07 Dec 2026 00:14:06 GMT | ambulance-transported-severe | 61 |
| Mon, 07 Dec 2026 00:14:06 GMT | construction-employed-residents | 60 |
| Mon, 07 Dec 2026 00:14:06 GMT | prefectural-eltax-online-application-rate | 55 |
| Mon, 07 Dec 2026 00:14:06 GMT | births-second-child | 52 |
| Mon, 07 Dec 2026 00:14:06 GMT | heatstroke-emergency-transports | 52 |
| Mon, 07 Dec 2026 00:14:06 GMT | fresh-vegetables-group-consumption-quantity | 51 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 784 | psychiatric-bed-count | stale-year | 🟠手動是正候補 | - |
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
| 339 | mayonnaise-consumption-expenditure | stale-year | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
