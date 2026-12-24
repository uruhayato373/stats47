# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T12:41:20.881Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 745 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 5553 件 (95.2% / impressions 計 198505)
- ⏳ needs-regen: 278 件 (impressions 計 44)
  - 内訳: missing 275 / stale-year 3
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **36.4 件/日** (2026-07-30 からの平均)
- 残り 278 件 → **完了見込み 約 8 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-benefit-case-count-treatment-dependents | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-benefit-case-count-treatment-insured | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-benefit-case-count-treatment | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-dependents-count | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-insured-count | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-visit-amount-per-insured | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-visit-rate-dependents | 0 |
| Thu, 24 Dec 2026 12:39:11 GMT | union-health-insurance-visit-rate-insured | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-amount-dependents | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-amount-insured | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-amount-treatment-dependents | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-amount-treatment-insured | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-amount-treatment | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-case-count-dependents | 0 |
| Thu, 24 Dec 2026 12:39:10 GMT | union-health-insurance-benefit-case-count-insured | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 18 | population-aged-14-19 | missing | 🟠手動是正候補 | - |
| 8 | population-aged-14-19-male | missing | 🟠手動是正候補 | - |
| 8 | population-not-working-or-studying | missing | 🟠手動是正候補 | - |
| 6 | food-expenditure-ratio-multi-person-households | stale-year | 🟠手動是正候補 | - |
| 2 | single-father-households-2-children | missing | 🟠手動是正候補 | - |
| 2 | three-wheeled-light-vehicle-count | missing | 🟠手動是正候補 | - |
| 0 | apple-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | asparagus-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | balanced-diet-rate-20plus | missing | 🟠手動是正候補 | - |
| 0 | bamboo-shoot-production | missing | 🟠手動是正候補 | - |
| 0 | bell-pepper-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | bicycle-involved-traffic-accident-share | missing | 🟠手動是正候補 | - |
| 0 | broccoli-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | burdock-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | cabbage-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | carrot-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | cauliflower-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | chestnut-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | child-asthma-rate-age-11 | missing | 🟠手動是正候補 | - |
| 0 | child-atopic-dermatitis-rate-age-11 | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
