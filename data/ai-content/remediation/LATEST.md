# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-30T23:23:25.521Z
- GSC snapshot: 2026-W51 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 755 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 7005 件)

- ✅ done: 5990 件 (85.5% / impressions 計 252943)
- ⏳ needs-regen: 1015 件 (impressions 計 228)
  - 内訳: stale-year 3 / missing 1012
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **37.9 件/日** (2026-07-30 からの平均)
- 残り 1015 件 → **完了見込み 約 27 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Wed, 30 Dec 2026 23:20:40 GMT | caregiver-employee-short-hours-use-rate | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | carpet-price | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | carport-price | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | carton-milk-price | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | castella-price | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | central-nervous-system-cancer-death-count | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | ceramic-stone-clay-manufacturing-employee-count | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | ceramic-stone-clay-manufacturing-establishment-count | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | ceramic-stone-clay-manufacturing-shipment-amount | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | ceramic-stone-product-worker-annual-income | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | cerebrovascular-disease-average-length-of-stay | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | charnel-house-count | 0 |
| Wed, 30 Dec 2026 23:20:40 GMT | cheeseburger-eating-out-price | 0 |
| Wed, 30 Dec 2026 23:20:39 GMT | car-tire-price | 0 |
| Wed, 30 Dec 2026 23:20:39 GMT | carrot-price | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 181 | gini-coefficient-disposable-income | stale-year | 🟠手動是正候補 | - |
| 32 | satellite-broadcast-reception-contracts | missing | 🟠手動是正候補 | - |
| 13 | gini-coefficient-financial-assets | stale-year | 🟠手動是正候補 | - |
| 2 | housing-land-debt-per-household | stale-year | 🟠手動是正候補 | - |
| 0 | chemical-engineer-annual-income | missing | 🟠手動是正候補 | - |
| 0 | chemical-manufacturing-employee-count | missing | 🟠手動是正候補 | - |
| 0 | chemical-manufacturing-establishment-count | missing | 🟠手動是正候補 | - |
| 0 | chemical-manufacturing-shipment-amount | missing | 🟠手動是正候補 | - |
| 0 | chemical-manufacturing-value-added | missing | 🟠手動是正候補 | - |
| 0 | chemical-product-worker-annual-income | missing | 🟠手動是正候補 | - |
| 0 | cherry-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | cherry-price | missing | 🟠手動是正候補 | - |
| 0 | chewing-gum-price | missing | 🟠手動是正候補 | - |
| 0 | chicken-thigh-price | missing | 🟠手動是正候補 | - |
| 0 | chikuwa-price | missing | 🟠手動是正候補 | - |
| 0 | child-chronic-blood-disease-recipient-count | missing | 🟠手動是正候補 | - |
| 0 | child-chronic-cancer-recipient-count | missing | 🟠手動是正候補 | - |
| 0 | child-chronic-chromosomal-genetic-syndrome-recipient-count | missing | 🟠手動是正候補 | - |
| 0 | child-chronic-collagen-disease-recipient-count | missing | 🟠手動是正候補 | - |
| 0 | child-chronic-diabetes-recipient-count | missing | 🟠手動是正候補 | - |

> 作り直しは `bash .claude/scripts/ai-content/run-claude-batch.sh` (Claude の author → 決定的監査 → 別プロセスの critic) で、
> データ更新とランキング公開のあとに対象だけを回し、outbox 経由で R2 へ公開する。定期実行は無い。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
