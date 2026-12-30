# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-30T23:05:20.890Z
- GSC snapshot: 2026-W51 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 755 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 7005 件)

- ✅ done: 5870 件 (83.8% / impressions 計 252929)
- ⏳ needs-regen: 1135 件 (impressions 計 242)
  - 内訳: stale-year 4 / missing 1131
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **37.1 件/日** (2026-07-30 からの平均)
- 残り 1135 件 → **完了見込み 約 31 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Wed, 30 Dec 2026 23:01:02 GMT | sloping-land-population-share | 0 |
| Wed, 30 Dec 2026 23:01:01 GMT | core-farm-worker-aged-65-plus-rate | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | caregiver-employee-care-day-off-use-rate | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | ceramic-stone-clay-manufacturing-value-added | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | elementary-school-population-halving-share | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | farm-successor-secured-rate | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | large-hospital-over-10km-population-share | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | nursery-teacher-count | 0 |
| Wed, 30 Dec 2026 23:01:00 GMT | uninhabited-land-share | 0 |
| Wed, 30 Dec 2026 23:00:59 GMT | canned-sweet-corn-price | 0 |
| Wed, 30 Dec 2026 23:00:59 GMT | cap-price | 0 |
| Wed, 30 Dec 2026 23:00:59 GMT | car-periodic-inspection-fee | 0 |
| Wed, 30 Dec 2026 23:00:59 GMT | carpenter-daily-wage-fee | 0 |
| Wed, 30 Dec 2026 23:00:59 GMT | casting-forging-worker-annual-income | 0 |
| Wed, 30 Dec 2026 23:00:59 GMT | cattle-slaughter-count | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 181 | gini-coefficient-disposable-income | stale-year | 🟠手動是正候補 | - |
| 32 | satellite-broadcast-reception-contracts | missing | 🟠手動是正候補 | - |
| 14 | broadcast-reception-contracts | missing | 🟠手動是正候補 | - |
| 13 | gini-coefficient-financial-assets | stale-year | 🟠手動是正候補 | - |
| 2 | housing-land-debt-per-household | stale-year | 🟠手動是正候補 | - |
| 0 | aa-alkaline-battery-price | missing | 🟠手動是正候補 | - |
| 0 | aburaage-price | missing | 🟠手動是正候補 | - |
| 0 | accommodation-food-service-industry-sales | missing | 🟠手動是正候補 | - |
| 0 | accounting-clerk-annual-income | missing | 🟠手動是正候補 | - |
| 0 | acute-kidney-failure-death-count | missing | 🟠手動是正候補 | - |
| 0 | adult-diaper-price | missing | 🟠手動是正候補 | - |
| 0 | adult-pneumococcal-vaccination-count | missing | 🟠手動是正候補 | - |
| 0 | adzuki-bean-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | agricultural-management-entity-count | stale-year | 🟠手動是正候補 | - |
| 0 | agriculture-forestry-corporate-sales | missing | 🟠手動是正候補 | - |
| 0 | agriculture-forestry-fishery-building-floor-area-starts | missing | 🟠手動是正候補 | - |
| 0 | agriculture-forestry-fishery-employee-annual-income | missing | 🟠手動是正候補 | - |
| 0 | air-freshener-price | missing | 🟠手動是正候補 | - |
| 0 | airport-over-50km-population-share | missing | 🟠手動是正候補 | - |
| 0 | almond-price | missing | 🟠手動是正候補 | - |

> 作り直しは `bash .claude/scripts/ai-content/run-claude-batch.sh` (Claude の author → 決定的監査 → 別プロセスの critic) で、
> データ更新とランキング公開のあとに対象だけを回し、outbox 経由で R2 へ公開する。定期実行は無い。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
