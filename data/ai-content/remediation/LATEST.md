# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T16:21:48.475Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 745 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 5776 件 (99.1% / impressions 計 198549)
- ⏳ needs-regen: 55 件 (impressions 計 0)
  - 内訳: missing 55
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **38.0 件/日** (2026-07-30 からの平均)
- 残り 55 件 → **完了見込み 約 2 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 16:19:31 GMT | employees-pension-average-monthly-amount | 0 |
| Thu, 24 Dec 2026 16:19:31 GMT | extremely-hot-days-normal | 0 |
| Thu, 24 Dec 2026 16:19:31 GMT | farmers-market-sales-amount | 0 |
| Thu, 24 Dec 2026 16:19:31 GMT | food-self-sufficiency-rate-production | 0 |
| Thu, 24 Dec 2026 16:19:31 GMT | fresh-shiitake-production | 0 |
| Thu, 24 Dec 2026 16:19:31 GMT | garlic-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:19:31 GMT | general-clinic-sunday-hours-registered-per-100k | 0 |
| Thu, 24 Dec 2026 16:19:30 GMT | elementary-school-pupils-consult-adults-rate | 0 |
| Thu, 24 Dec 2026 16:19:30 GMT | generic-drug-dispensing-share | 0 |
| Thu, 24 Dec 2026 16:19:29 GMT | child-dental-caries-rate-age-14 | 0 |
| Thu, 24 Dec 2026 16:19:29 GMT | child-obesity-rate-age-11 | 0 |
| Thu, 24 Dec 2026 16:19:29 GMT | child-obesity-rate-age-14 | 0 |
| Thu, 24 Dec 2026 16:19:29 GMT | child-poor-eyesight-rate-age-11 | 0 |
| Thu, 24 Dec 2026 16:19:29 GMT | commute-60min-plus-main-household-ratio | 0 |
| Thu, 24 Dec 2026 16:19:29 GMT | cucumber-harvest-volume | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 0 | grape-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | green-onion-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | health-checkup-heart-disease-history-rate | missing | 🟠手動是正候補 | - |
| 0 | health-checkup-kidney-disease-history-rate | missing | 🟠手動是正候補 | - |
| 0 | health-checkup-stroke-history-rate | missing | 🟠手動是正候補 | - |
| 0 | high-school-graduate-job-placement-rate | missing | 🟠手動是正候補 | - |
| 0 | japanese-pear-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | junior-high-school-students-bullying-disapproval-rate | missing | 🟠手動是正候補 | - |
| 0 | junior-high-school-students-consult-adults-rate | missing | 🟠手動是正候補 | - |
| 0 | kiwifruit-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | komatsuna-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | late-elderly-insurance-premium-per-person | missing | 🟠手動是正候補 | - |
| 0 | lettuce-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | long-term-care-certification-rate | missing | 🟠手動是正候補 | - |
| 0 | mandarin-orange-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | melon-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | moved-in-from-other-municipality-5y-ratio | missing | 🟠手動是正候補 | - |
| 0 | napa-cabbage-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | national-pension-average-monthly-amount | missing | 🟠手動是正候補 | - |
| 0 | night-traffic-accident-share | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
