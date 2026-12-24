# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T10:52:17.952Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 731 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 4879 件 (83.7% / impressions 計 198505)
- ⏳ needs-regen: 952 件 (impressions 計 44)
  - 内訳: missing 949 / stale-year 3
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **31.9 件/日** (2026-07-30 からの平均)
- 残り 952 件 → **完了見込み 約 30 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 10:50:37 GMT | persons-with-subjective-symptoms | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | pharmaceutical-company-pharmacist-count | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | pharmacy-free-municipality-count | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | pharmacy-sunday-opening-registered-per-100k | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physical-disability-certificates-hearing-balance | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physical-disability-certificates-internal | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physical-disability-certificates-limb | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physical-disability-certificates-speech-mastication | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physical-disability-certificates-visual | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physical-disability-teachers-public | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physically-disabled-children-care-facility-count | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physically-disabled-children-care-facility-residents | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physically-disabled-children-care-guidance-count-health-center | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physically-disabled-children-day-facility-capacity | 0 |
| Thu, 24 Dec 2026 10:50:37 GMT | physically-disabled-children-day-facility-count | 0 |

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
