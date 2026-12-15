# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-15T22:11:07.055Z
- GSC snapshot: 2026-W49 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2667 件)

- ✅ done: 2650 件 (99.4% / impressions 計 206071)
- ⏳ needs-regen: 17 件 (impressions 計 287)
  - 内訳: missing 14 / stale-year 3
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **17.8 件/日** (2026-07-30 からの平均)
- 残り 17 件 → **完了見込み 約 1 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 15 Dec 2026 22:09:33 GMT | workers-by-place-of-work | 145 |
| Tue, 15 Dec 2026 22:09:32 GMT | workers-in-own-municipality | 128 |
| Tue, 15 Dec 2026 22:09:32 GMT | wholesale-retail-private-sales | 111 |
| Tue, 15 Dec 2026 22:09:32 GMT | waste-per-capita-per-day | 102 |
| Tue, 15 Dec 2026 22:09:32 GMT | special-nursing-home-count | 83 |
| Tue, 15 Dec 2026 22:09:32 GMT | tertiary-industry-workers | 71 |
| Tue, 15 Dec 2026 22:09:32 GMT | wooden-dwellings | 65 |
| Tue, 15 Dec 2026 22:09:31 GMT | public-assistance-purpose-expense-municipal | 615 |
| Tue, 15 Dec 2026 22:09:31 GMT | restaurant-count | 448 |
| Tue, 15 Dec 2026 22:09:31 GMT | own-source-revenue-municipal | 191 |
| Tue, 15 Dec 2026 22:09:31 GMT | local-bond-balance-municipal | 188 |
| Tue, 15 Dec 2026 22:09:31 GMT | single-mother-households-1-child | 140 |
| Tue, 15 Dec 2026 22:09:31 GMT | local-tax-revenue-municipal | 136 |
| Tue, 15 Dec 2026 22:09:31 GMT | retail-annual-sales | 133 |
| Tue, 15 Dec 2026 22:09:31 GMT | total-expenditure-municipal | 121 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 144 | fixed-asset-tax-municipal | missing | 🟠手動是正候補 | - |
| 143 | labor-force-population-city | missing | 🟠手動是正候補 | - |
| 0 | church-count | missing | 🟠手動是正候補 | - |
| 0 | flood-casualties-total | stale-year | 🟠手動是正候補 | - |
| 0 | flood-damage-bridge | stale-year | 🟠手動是正候補 | - |
| 0 | flood-damage-road | stale-year | 🟠手動是正候補 | - |
| 0 | historic-site-scenic-natural-monument-count | missing | 🟠手動是正候補 | - |
| 0 | important-cultural-property-count | missing | 🟠手動是正候補 | - |
| 0 | national-treasure-count | missing | 🟠手動是正候補 | - |
| 0 | onsen-annual-overnight-guest-count | missing | 🟠手動是正候補 | - |
| 0 | onsen-flow-rate | missing | 🟠手動是正候補 | - |
| 0 | onsen-source-count | missing | 🟠手動是正候補 | - |
| 0 | onsen-spring-area-count | missing | 🟠手動是正候補 | - |
| 0 | registered-tangible-cultural-property-building-count | missing | 🟠手動是正候補 | - |
| 0 | shrine-count | missing | 🟠手動是正候補 | - |
| 0 | temple-count | missing | 🟠手動是正候補 | - |
| 0 | traditional-building-preservation-district-count | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位17件。自動失敗が続いた場合だけ agent で是正する。
