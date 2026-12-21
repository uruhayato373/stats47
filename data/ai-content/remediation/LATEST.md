# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-21T04:41:05.153Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5070 件)

- ✅ done: 2624 件 (51.8% / impressions 計 190124)
- ⏳ needs-regen: 2446 件 (impressions 計 7934)
  - 内訳: stale-year 43 / missing 2403
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **16.9 件/日** (2026-07-30 からの平均)
- 残り 2446 件 → **完了見込み 約 146 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 15 Dec 2026 22:42:25 GMT | flood-damage-road | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-annual-overnight-guest-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-flow-rate | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-source-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-spring-area-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | registered-tangible-cultural-property-building-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | shrine-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | temple-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | traditional-building-preservation-district-count | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | labor-force-population-city | 189 |
| Tue, 15 Dec 2026 22:24:49 GMT | fixed-asset-tax-municipal | 185 |
| Tue, 15 Dec 2026 22:24:49 GMT | church-count | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | flood-casualties-total | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | flood-damage-bridge | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | historic-site-scenic-natural-monument-count | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 551 | single-mother-households | stale-year | 🟠手動是正候補 | - |
| 429 | real-disposable-income | stale-year | 🟠手動是正候補 | - |
| 239 | waste-treated-total | missing | 🟠手動是正候補 | - |
| 227 | resident-registry-population-total | missing | 🟠手動是正候補 | - |
| 174 | single-mother-households-1-child | stale-year | 🟠手動是正候補 | - |
| 164 | employed-persons-mainly-working | missing | 🟠手動是正候補 | - |
| 163 | real-public-debt-service-ratio | stale-year | 🟠手動是正候補 | - |
| 141 | divorces | stale-year | 🟠手動是正候補 | - |
| 137 | marriages | stale-year | 🟠手動是正候補 | - |
| 134 | large-retail-store-count | missing | 🟠手動是正候補 | - |
| 121 | fiscal-strength-index-prefecture | stale-year | 🟠手動是正候補 | - |
| 105 | employed-persons | missing | 🟠手動是正候補 | - |
| 104 | nhi-insured-persons | missing | 🟠手動是正候補 | - |
| 100 | golf-course-tax-grant-municipal | missing | 🟠手動是正候補 | - |
| 100 | urbanization-area | missing | 🟠手動是正候補 | - |
| 77 | property-income-municipal | missing | 🟠手動是正候補 | - |
| 75 | consumption-expenditure-multi-person-households-per-month | stale-year | 🟠手動是正候補 | - |
| 74 | national-treasury-disbursements-municipal | missing | 🟠手動是正候補 | - |
| 72 | culture-recreation-expenditure-ratio-multi-person-households | stale-year | 🟠手動是正候補 | - |
| 71 | total-revenue-municipal | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
