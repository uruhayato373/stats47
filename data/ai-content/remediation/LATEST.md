# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T05:38:24.311Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 731 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 2872 件 (49.3% / impressions 計 197812)
- ⏳ needs-regen: 2914 件 (impressions 計 737)
  - 内訳: missing 2896 / stale-year 18
- 🚫 not-eligible: 45 件 — 観測値が順位として成立しないので生成しない
  - 内訳: no-values 45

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
| tomato-harvest-volume | - | values.json が R2 に無い |
| tropical-night-days-normal | - | values.json が R2 に無い |
| turnip-harvest-volume | - | values.json が R2 に無い |
| ume-harvest-volume | - | values.json が R2 に無い |
| us-forces-exclusive-facility-area | - | values.json が R2 に無い |
| watermelon-harvest-volume | - | values.json が R2 に無い |
| wheat-harvest-volume | - | values.json が R2 に無い |
| worker-health-checkup-findings-rate | - | values.json が R2 に無い |
| worry-consult-family-rate-12plus | - | values.json が R2 に無い |
| yam-harvest-volume | - | values.json が R2 に無い |

## 進捗 (progress-history.csv より)

- 消化ペース: **18.2 件/日** (2026-07-30 からの平均)
- 残り 2914 件 → **完了見込み 約 161 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 05:35:56 GMT | unmarried-ratio-female-25-29 | 27 |
| Thu, 24 Dec 2026 05:35:56 GMT | unmarried-ratio-female-40-44 | 20 |
| Thu, 24 Dec 2026 05:35:55 GMT | voter-turnout-mayor | 144 |
| Thu, 24 Dec 2026 05:35:55 GMT | population-aged-80-plus | 37 |
| Thu, 24 Dec 2026 05:35:55 GMT | population-aged-70-plus | 30 |
| Thu, 24 Dec 2026 05:35:55 GMT | urbanization-control-area-city | 30 |
| Thu, 24 Dec 2026 05:35:55 GMT | population-aged-60-plus | 18 |
| Thu, 24 Dec 2026 05:35:55 GMT | single-mother-households-2-children | 18 |
| Thu, 24 Dec 2026 05:35:55 GMT | population-aged-6-11 | 10 |
| Thu, 24 Dec 2026 05:35:55 GMT | unmarried-ratio-female-30-34 | 10 |
| Thu, 24 Dec 2026 05:35:55 GMT | population-aged-40-plus-female | 9 |
| Thu, 24 Dec 2026 05:35:55 GMT | population-aged-75-plus | 9 |
| Thu, 24 Dec 2026 05:35:55 GMT | private-employees | 8 |
| Thu, 24 Dec 2026 05:35:54 GMT | japanese-population-female | 60 |
| Thu, 24 Dec 2026 05:35:54 GMT | gender-wage-gap | 43 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 18 | population-aged-14-19 | missing | 🟠手動是正候補 | - |
| 8 | population-aged-14-19-male | missing | 🟠手動是正候補 | - |
| 8 | population-not-working-or-studying | missing | 🟠手動是正候補 | - |
| 8 | shop-combined-dwellings | missing | 🟠手動是正候補 | - |
| 8 | single-father-households-1-child | missing | 🟠手動是正候補 | - |
| 8 | workers-in-own-municipality-female | missing | 🟠手動是正候補 | - |
| 7 | agriculture-forestry-fisheries-expense-municipal | missing | 🟠手動是正候補 | - |
| 7 | commerce-industry-expense-municipal | missing | 🟠手動是正候補 | - |
| 7 | disaster-relief-expense-municipal | missing | 🟠手動是正候補 | - |
| 7 | education-attainment-elementary-junior-high | missing | 🟠手動是正候補 | - |
| 7 | exclusive-residential-dwellings | missing | 🟠手動是正候補 | - |
| 7 | kindergarten-expense-municipal | missing | 🟠手動是正候補 | - |
| 7 | low-cost-care-home-capacity | missing | 🟠手動是正候補 | - |
| 7 | maintenance-repair-expense-municipal | missing | 🟠手動是正候補 | - |
| 7 | moped-count-50cc-or-less | missing | 🟠手動是正候補 | - |
| 7 | non-labor-force-population | missing | 🟠手動是正候補 | - |
| 7 | occupation-service-business-owner-workers | missing | 🟠手動是正候補 | - |
| 7 | population-aged-0-3 | missing | 🟠手動是正候補 | - |
| 7 | population-aged-under-15-female | missing | 🟠手動是正候補 | - |
| 7 | population-working-studying-in-own-municipality | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
