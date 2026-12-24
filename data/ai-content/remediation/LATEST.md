# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T05:51:26.542Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 731 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 2951 件 (50.6% / impressions 計 198251)
- ⏳ needs-regen: 2842 件 (impressions 計 298)
  - 内訳: missing 2827 / stale-year 15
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

- 消化ペース: **18.7 件/日** (2026-07-30 からの平均)
- 残り 2842 件 → **完了見込み 約 152 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 05:49:07 GMT | population-aged-60-plus-male | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | population-aged-85-plus-male | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | private-employees-size-1-4 | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | rented-dwellings | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | row-houses | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | sanitation-total-population | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | solar-water-heater-dwellings | 5 |
| Thu, 24 Dec 2026 05:49:07 GMT | wholesale-retail-private-establishments | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | occupation-writer-artist-entertainer-workers | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | other-retail-store-count | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | population-aged-15-17 | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | population-aged-4 | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | population-aged-40-plus-male | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | population-aged-5 | 5 |
| Thu, 24 Dec 2026 05:49:06 GMT | other-building-type-dwellings | 4 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 18 | population-aged-14-19 | missing | 🟠手動是正候補 | - |
| 8 | population-aged-14-19-male | missing | 🟠手動是正候補 | - |
| 8 | population-not-working-or-studying | missing | 🟠手動是正候補 | - |
| 6 | food-expenditure-ratio-multi-person-households | stale-year | 🟠手動是正候補 | - |
| 4 | population-aged-15-17-female | missing | 🟠手動是正候補 | - |
| 4 | population-aged-15-64-female | missing | 🟠手動是正候補 | - |
| 4 | private-employees-size-50-99 | missing | 🟠手動是正候補 | - |
| 4 | public-nursery-enrolled-children | missing | 🟠手動是正候補 | - |
| 4 | resident-registry-population-japanese-female | missing | 🟠手動是正候補 | - |
| 4 | retail-private-employees | missing | 🟠手動是正候補 | - |
| 4 | steel-frame-dwellings | missing | 🟠手動是正候補 | - |
| 4 | unmarried-ratio-male-40-44 | stale-year | 🟠手動是正候補 | - |
| 4 | workers-in-other-municipality-same-prefecture-male | missing | 🟠手動是正候補 | - |
| 3 | care-home-yogo-capacity | missing | 🟠手動是正候補 | - |
| 3 | commuters-by-company-school-bus | missing | 🟠手動是正候補 | - |
| 3 | commuters-to-other-municipality-same-prefecture | missing | 🟠手動是正候補 | - |
| 3 | cpi-change-rate-total | stale-year | 🟠手動是正候補 | - |
| 3 | dwellings-built-2006-2010 | missing | 🟠手動是正候補 | - |
| 3 | dwellings-built-2021-2023-sep | missing | 🟠手動是正候補 | - |
| 3 | dwellings-tatami-12-18 | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
