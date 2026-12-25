# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-25T07:12:46.280Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 745 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 5831 件 (100.0% / impressions 計 198549)
- ⏳ needs-regen: 0 件 (impressions 計 0)
  - 内訳: —
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **38.1 件/日** (2026-07-30 からの平均)
- 残り 0 件 → **完了見込み 約 0 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Fri, 25 Dec 2026 07:10:40 GMT | soba-udon-dining-consumption-expenditure | 601 |
| Fri, 25 Dec 2026 07:10:40 GMT | tsunami-evacuation-tower-count | 175 |
| Fri, 25 Dec 2026 07:10:40 GMT | wind-power-capacity | 116 |
| Fri, 25 Dec 2026 07:10:40 GMT | sashimi-platter-consumption-quantity | 84 |
| Fri, 25 Dec 2026 07:10:40 GMT | tomato-consumption-quantity | 67 |
| Fri, 25 Dec 2026 07:10:40 GMT | utilities-expenditure-total | 65 |
| Fri, 25 Dec 2026 07:10:40 GMT | shellfish-group-consumption-quantity | 41 |
| Fri, 25 Dec 2026 07:10:40 GMT | water-supply-population-ratio-2012on | 0 |
| Fri, 25 Dec 2026 07:10:39 GMT | pm25-general-station-compliance-rate | 157 |
| Fri, 25 Dec 2026 07:10:39 GMT | landslide-special-warning-zone-count | 45 |
| Fri, 25 Dec 2026 07:10:39 GMT | prefectural-public-building-floor-area | 42 |
| Fri, 25 Dec 2026 07:10:39 GMT | lowest-temperature | 39 |
| Fri, 25 Dec 2026 07:10:39 GMT | regional-business-co2-emissions-estimate | 27 |
| Fri, 25 Dec 2026 07:10:39 GMT | individual-evacuation-plan-covered-persons | 18 |
| Fri, 25 Dec 2026 07:10:39 GMT | opendata-adoption-rate-municipalities | 7 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位0件。自動失敗が続いた場合だけ agent で是正する。
