# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-22T21:46:04.122Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5725 件)

- ✅ done: 2723 件 (47.6% / impressions 計 192540)
- ⏳ needs-regen: 3002 件 (impressions 計 6009)
  - 内訳: stale-year 23 / blocker 7 / missing 2972
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **17.4 件/日** (2026-07-30 からの平均)
- 残り 3002 件 → **完了見込み 約 173 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 22 Dec 2026 21:44:05 GMT | local-special-grant-municipal | 25 |
| Tue, 22 Dec 2026 21:44:04 GMT | kindergarten-enrollment-city | 64 |
| Tue, 22 Dec 2026 21:44:04 GMT | local-consumption-tax-grant-municipal | 43 |
| Tue, 22 Dec 2026 21:44:04 GMT | kindergarten-count-city | 40 |
| Tue, 22 Dec 2026 21:44:04 GMT | light-and-small-special-vehicle-count | 29 |
| Tue, 22 Dec 2026 21:44:04 GMT | life-expectancy-at-birth-male | 26 |
| Tue, 22 Dec 2026 21:44:04 GMT | interest-tax-grant-municipal | 12 |
| Tue, 22 Dec 2026 21:44:04 GMT | labor-force-population-male | 9 |
| Tue, 22 Dec 2026 21:44:04 GMT | loans-expense-municipal | 8 |
| Tue, 22 Dec 2026 21:44:03 GMT | fiscal-strength-index-prefecture | 121 |
| Tue, 22 Dec 2026 21:44:03 GMT | golf-course-tax-grant-municipal | 100 |
| Tue, 22 Dec 2026 21:44:03 GMT | foreign-resident-count | 60 |
| Tue, 22 Dec 2026 21:44:03 GMT | food-store-count | 34 |
| Tue, 22 Dec 2026 21:44:03 GMT | general-revenue-municipal | 34 |
| Tue, 22 Dec 2026 21:44:03 GMT | households | 26 |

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
| 137 | marriages | stale-year | 🟠手動是正候補 | - |
| 128 | fishery-species-catch-pollock | blocker | 🟠手動是正候補 | internal-wording |
| 100 | urbanization-area | missing | 🟠手動是正候補 | - |
| 94 | factory-industrial-park-rate | blocker | 🟠手動是正候補 | internal-wording |
| 77 | property-income-municipal | missing | 🟠手動是正候補 | - |
| 74 | national-treasury-disbursements-municipal | missing | 🟠手動是正候補 | - |
| 71 | total-revenue-municipal | missing | 🟠手動是正候補 | - |
| 68 | avg-savings-rate-worker-households | stale-year | 🟠手動是正候補 | - |
| 65 | total-fertility-rate | stale-year | 🟠手動是正候補 | - |
| 63 | regular-employees | missing | 🟠手動是正候補 | - |
| 60 | japanese-population-female | missing | 🟠手動是正候補 | - |
| 57 | single-mother-households-3plus-children | missing | 🟠手動是正候補 | - |
| 56 | non-flush-toilet-population-city | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
