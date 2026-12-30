# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-30T23:17:42.377Z
- GSC snapshot: 2026-W51 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 755 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 7005 件)

- ✅ done: 5950 件 (84.9% / impressions 計 252943)
- ⏳ needs-regen: 1055 件 (impressions 計 228)
  - 内訳: stale-year 3 / missing 1052
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **37.6 件/日** (2026-07-30 からの平均)
- 残り 1055 件 → **完了見込み 約 29 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Wed, 30 Dec 2026 23:14:49 GMT | broadcast-reception-contracts | 14 |
| Wed, 30 Dec 2026 23:14:49 GMT | broccoli-price | 0 |
| Wed, 30 Dec 2026 23:14:49 GMT | broiler-count | 0 |
| Wed, 30 Dec 2026 23:14:49 GMT | broiler-holdings | 0 |
| Wed, 30 Dec 2026 23:14:49 GMT | broiler-shipment-count | 0 |
| Wed, 30 Dec 2026 23:14:49 GMT | building-blocks-toy-price | 0 |
| Wed, 30 Dec 2026 23:14:49 GMT | building-frame-construction-worker-annual-income | 0 |
| Wed, 30 Dec 2026 23:14:49 GMT | burdock-root-price | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | bottled-green-tea-price | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | bowling-game-fee | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | boys-fall-winter-trousers-price | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | boys-spring-summer-shorts-price | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | boys-t-shirt-short-sleeve-price | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | boys-underwear-price | 0 |
| Wed, 30 Dec 2026 23:14:48 GMT | breast-cancer-death-count | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 181 | gini-coefficient-disposable-income | stale-year | 🟠手動是正候補 | - |
| 32 | satellite-broadcast-reception-contracts | missing | 🟠手動是正候補 | - |
| 13 | gini-coefficient-financial-assets | stale-year | 🟠手動是正候補 | - |
| 2 | housing-land-debt-per-household | stale-year | 🟠手動是正候補 | - |
| 0 | business-machinery-manufacturing-employee-count | missing | 🟠手動是正候補 | - |
| 0 | business-machinery-manufacturing-establishment-count | missing | 🟠手動是正候補 | - |
| 0 | business-machinery-manufacturing-shipment-amount | missing | 🟠手動是正候補 | - |
| 0 | business-machinery-manufacturing-value-added | missing | 🟠手動是正候補 | - |
| 0 | butter-peanuts-price | missing | 🟠手動是正候補 | - |
| 0 | butter-price | missing | 🟠手動是正候補 | - |
| 0 | cabbage-price | missing | 🟠手動是正候補 | - |
| 0 | cable-tv-subscription-fee | missing | 🟠手動是正候補 | - |
| 0 | calf-slaughter-count | missing | 🟠手動是正候補 | - |
| 0 | calligraphy-lesson-fee | missing | 🟠手動是正候補 | - |
| 0 | camembert-cheese-imported-price | missing | 🟠手動是正候補 | - |
| 0 | cancer-average-length-of-stay | missing | 🟠手動是正候補 | - |
| 0 | canned-tuna-price | missing | 🟠手動是正候補 | - |
| 0 | canola-oil-price | missing | 🟠手動是正候補 | - |
| 0 | car-battery-price | missing | 🟠手動是正候補 | - |
| 0 | car-navigation-system-price | missing | 🟠手動是正候補 | - |

> 作り直しは `bash .claude/scripts/ai-content/run-claude-batch.sh` (Claude の author → 決定的監査 → 別プロセスの critic) で、
> データ更新とランキング公開のあとに対象だけを回し、outbox 経由で R2 へ公開する。定期実行は無い。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
