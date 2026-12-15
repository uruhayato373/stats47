# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-15T22:26:01.506Z
- GSC snapshot: 2026-W49 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 727 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 2667 件)

- ✅ done: 2666 件 (100.0% / impressions 計 206358)
- ⏳ needs-regen: 1 件 (impressions 計 0)
  - 内訳: stale-year 1
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **17.9 件/日** (2026-07-30 からの平均)
- 残り 1 件 → **完了見込み 約 1 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-annual-overnight-guest-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-flow-rate | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-source-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | onsen-spring-area-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | registered-tangible-cultural-property-building-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | shrine-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | temple-count | 0 |
| Tue, 15 Dec 2026 22:24:50 GMT | traditional-building-preservation-district-count | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | fixed-asset-tax-municipal | 144 |
| Tue, 15 Dec 2026 22:24:49 GMT | labor-force-population-city | 143 |
| Tue, 15 Dec 2026 22:24:49 GMT | church-count | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | flood-casualties-total | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | flood-damage-bridge | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | historic-site-scenic-natural-monument-count | 0 |
| Tue, 15 Dec 2026 22:24:49 GMT | important-cultural-property-count | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 0 | flood-damage-road | stale-year | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位1件。自動失敗が続いた場合だけ agent で是正する。
