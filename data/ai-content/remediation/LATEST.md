# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-24T15:06:05.895Z
- GSC snapshot: 2026-W50 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 745 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5831 件)

- ✅ done: 5733 件 (98.3% / impressions 計 198549)
- ⏳ needs-regen: 98 件 (impressions 計 0)
  - 内訳: missing 98
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **37.7 件/日** (2026-07-30 からの平均)
- 残り 98 件 → **完了見込み 約 3 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 24 Dec 2026 15:03:38 GMT | per-capita-inhabitant-tax-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | per-capita-sanitation-expenditure-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | per-capita-social-education-expenditure-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | per-capita-social-welfare-expenditure-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | per-capita-total-expenditure-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | per-capita-welfare-expenditure-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | per-child-student-special-support-school-expenditure-pref-municipal | 0 |
| Thu, 24 Dec 2026 15:03:38 GMT | personnel-expenses-prefecture | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | new-graduate-starting-salary-university-male | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | new-owner-occupied-housing-ratio | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | new-rented-housing-ratio | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | non-agricultural-income-ratio | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | ordinary-construction-expenditure-ratio-pref-finance | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | part-time-employment-rate-regular | 0 |
| Thu, 24 Dec 2026 15:03:37 GMT | per-capita-child-welfare-expenditure-under17-pref-municipal | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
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
| 0 | child-decayed-teeth-count-age-12 | missing | 🟠手動是正候補 | - |
| 0 | child-dental-caries-rate-age-11 | missing | 🟠手動是正候補 | - |
| 0 | child-dental-caries-rate-age-14 | missing | 🟠手動是正候補 | - |
| 0 | child-obesity-rate-age-11 | missing | 🟠手動是正候補 | - |
| 0 | child-obesity-rate-age-14 | missing | 🟠手動是正候補 | - |
| 0 | child-poor-eyesight-rate-age-11 | missing | 🟠手動是正候補 | - |

> 日次は **Gemini API** が author 生成 → 決定的監査 → 別リクエストの Gemini critic を通し、
> 既定 3件を outbox 経由で R2 へ公開する。個別の独自考察改善はローカルの headless author+critic、
> 生成は Gemini の日次 run (author + critic + 監査) が回す。定型文の経路は 2026-12-03 に削除した。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
