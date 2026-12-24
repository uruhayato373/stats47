# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T05:45:53.420Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 731 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 2911 件 (49.9% / impressions 計 198066)
- ⏳ needs-regen: 2882 件 (impressions 計 483)
  - 内訳: missing 2866 / stale-year 16
- 🚫 not-eligible: 38 件 — 観測値が順位として成立しないので生成しない
  - 内訳: no-values 38

## 生成しない (接地データが不成立)

`--next` から除外している。metric 側の是正 (軸の絞り込み) か isActive の見直しが要る。

| key | year | 理由 |
|---|---|---|
| bicycle-involved-traffic-accident-share | - | values.json が R2 に無い |
| child-asthma-rate-age-11 | - | values.json が R2 に無い |
| child-atopic-dermatitis-rate-age-11 | - | values.json が R2 に無い |
| child-decayed-teeth-count-age-12 | - | values.json が R2 に無い |
| child-dental-caries-rate-age-11 | - | values.json が R2 に無い |
| child-dental-caries-rate-age-14 | - | values.json が R2 に無い |
| child-obesity-rate-age-11 | - | values.json が R2 に無い |
| child-obesity-rate-age-14 | - | values.json が R2 に無い |
| child-poor-eyesight-rate-age-11 | - | values.json が R2 に無い |
| child-underweight-rate-age-14 | - | values.json が R2 に無い |
| dental-clinic-sunday-hours-registered-per-100k | - | values.json が R2 に無い |
| doctorless-district-count | - | values.json が R2 に無い |
| elementary-school-pupils-bullying-disapproval-rate | - | values.json が R2 に無い |
| elementary-school-pupils-consult-adults-rate | - | values.json が R2 に無い |
| employees-pension-average-monthly-amount | - | values.json が R2 に無い |
| extremely-hot-days-normal | - | values.json が R2 に無い |
| food-self-sufficiency-rate-production | - | values.json が R2 に無い |
| general-clinic-sunday-hours-registered-per-100k | - | values.json が R2 に無い |
| generic-drug-dispensing-share | - | values.json が R2 に無い |
| health-checkup-heart-disease-history-rate | - | values.json が R2 に無い |
| health-checkup-kidney-disease-history-rate | - | values.json が R2 に無い |
| health-checkup-stroke-history-rate | - | values.json が R2 に無い |
| high-school-graduate-job-placement-rate | - | values.json が R2 に無い |
| junior-high-school-students-bullying-disapproval-rate | - | values.json が R2 に無い |
| junior-high-school-students-consult-adults-rate | - | values.json が R2 に無い |
| long-term-care-certification-rate | - | values.json が R2 に無い |
| national-pension-average-monthly-amount | - | values.json が R2 に無い |
| night-traffic-accident-share | - | values.json が R2 に無い |
| pedestrian-vehicle-traffic-accident-share | - | values.json が R2 に無い |
| prefecture-tangible-fixed-asset-depreciation-ratio | - | values.json が R2 に無い |
| rice-crop-yield-index | - | values.json が R2 に無い |
| rice-staple-food-planted-area | - | values.json が R2 に無い |
| school-counselor-regular-placement-rate-elementary | - | values.json が R2 に無い |
| school-counselor-regular-placement-rate-junior-high | - | values.json が R2 に無い |
| students-requiring-japanese-instruction | - | values.json が R2 に無い |
| tropical-night-days-normal | - | values.json が R2 に無い |
| us-forces-exclusive-facility-area | - | values.json が R2 に無い |
| worker-health-checkup-findings-rate | - | values.json が R2 に無い |

## 進捗 (progress-history.csv より)

- 消化ペース: **18.5 件/日** (2026-07-30 からの平均)
- 残り 2882 件 → **完了見込み 約 157 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 05:43:19 GMT | shop-combined-dwellings | 8 |
| Thu, 24 Dec 2026 05:43:19 GMT | single-father-households-1-child | 8 |
| Thu, 24 Dec 2026 05:43:19 GMT | workers-in-own-municipality-female | 8 |
| Thu, 24 Dec 2026 05:43:19 GMT | unmarried-ratio-female-35-39 | 7 |
| Thu, 24 Dec 2026 05:43:19 GMT | utilities-private-establishments | 7 |
| Thu, 24 Dec 2026 05:43:19 GMT | real-estate-leasing-private-net-value-added | 6 |
| Thu, 24 Dec 2026 05:43:19 GMT | total-household-members-housing-survey | 6 |
| Thu, 24 Dec 2026 05:43:18 GMT | professional-services-private-employees | 7 |
| Thu, 24 Dec 2026 05:43:18 GMT | population-aged-70-plus-male | 6 |
| Thu, 24 Dec 2026 05:43:17 GMT | non-labor-force-population | 7 |
| Thu, 24 Dec 2026 05:43:17 GMT | population-aged-0-3 | 7 |
| Thu, 24 Dec 2026 05:43:17 GMT | population-aged-under-15-female | 7 |
| Thu, 24 Dec 2026 05:43:17 GMT | population-working-studying-in-own-municipality | 7 |
| Thu, 24 Dec 2026 05:43:17 GMT | private-rented-dwellings | 7 |
| Thu, 24 Dec 2026 05:43:17 GMT | other-services-private-net-value-added | 6 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 18 | population-aged-14-19 | missing | 🟠手動是正候補 | - |
| 8 | population-aged-14-19-male | missing | 🟠手動是正候補 | - |
| 8 | population-not-working-or-studying | missing | 🟠手動是正候補 | - |
| 6 | food-expenditure-ratio-multi-person-households | stale-year | 🟠手動是正候補 | - |
| 5 | employees-census | missing | 🟠手動是正候補 | - |
| 5 | general-household-members-in-dwellings | missing | 🟠手動是正候補 | - |
| 5 | household-head-income-worker-households-per-month | stale-year | 🟠手動是正候補 | - |
| 5 | investment-expenditure-municipal | missing | 🟠手動是正候補 | - |
| 5 | investments-and-capital-municipal | missing | 🟠手動是正候補 | - |
| 5 | manufacturing-private-employees | missing | 🟠手動是正候補 | - |
| 5 | medical-welfare-private-employees | missing | 🟠手動是正候補 | - |
| 5 | mining-private-employees | missing | 🟠手動是正候補 | - |
| 5 | neighborhood-commercial-district-area | missing | 🟠手動是正候補 | - |
| 5 | nursery-type-ece-center-enrolled-children | missing | 🟠手動是正候補 | - |
| 5 | occupation-teacher-clergy-workers | missing | 🟠手動是正候補 | - |
| 5 | occupation-writer-artist-entertainer-workers | missing | 🟠手動是正候補 | - |
| 5 | other-retail-store-count | missing | 🟠手動是正候補 | - |
| 5 | population-aged-15-17 | missing | 🟠手動是正候補 | - |
| 5 | population-aged-4 | missing | 🟠手動是正候補 | - |
| 5 | population-aged-40-plus-male | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
