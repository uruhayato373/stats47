# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T16:27:05.528Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 745 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 5816 件 (99.7% / impressions 計 198549)
- ⏳ needs-regen: 15 件 (impressions 計 0)
  - 内訳: missing 15
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **38.2 件/日** (2026-07-30 からの平均)
- 残り 15 件 → **完了見込み 約 1 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 16:24:53 GMT | snow-pea-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | rice-crop-yield-index | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | rice-staple-food-planted-area | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | school-counselor-regular-placement-rate-elementary | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | school-counselor-regular-placement-rate-junior-high | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | soba-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | soybean-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:51 GMT | spinach-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | plum-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | potato-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | prefecture-tangible-fixed-asset-depreciation-ratio | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | pumpkin-harvest-volume | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | regular-exercise-rate-20plus | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | residence-20-years-plus-ratio | 0 |
| Thu, 24 Dec 2026 16:24:50 GMT | residence-since-birth-ratio | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 0 | strawberry-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | students-requiring-japanese-instruction | missing | 🟠手動是正候補 | - |
| 0 | sweet-corn-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | sweet-potato-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | taro-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | tomato-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | tropical-night-days-normal | missing | 🟠手動是正候補 | - |
| 0 | turnip-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | ume-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | us-forces-exclusive-facility-area | missing | 🟠手動是正候補 | - |
| 0 | watermelon-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | wheat-harvest-volume | missing | 🟠手動是正候補 | - |
| 0 | worker-health-checkup-findings-rate | missing | 🟠手動是正候補 | - |
| 0 | worry-consult-family-rate-12plus | missing | 🟠手動是正候補 | - |
| 0 | yam-harvest-volume | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位15件。自動失敗が続いた場合だけ agent で是正する。
