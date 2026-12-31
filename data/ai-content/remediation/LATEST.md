# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-31T01:10:16.120Z
- GSC snapshot: 2026-W51 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 755 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 5883 件)

- ✅ done: 5883 件 (100.0% / impressions 計 253171)
- ⏳ needs-regen: 0 件 (impressions 計 0)
  - 内訳: —
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **36.9 件/日** (2026-07-30 からの平均)
- 残り 0 件 → **完了見込み 約 0 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Thu, 31 Dec 2026 01:07:50 GMT | rice-cultivated-area | 29 |
| Thu, 31 Dec 2026 01:07:50 GMT | rice-yield-per-10a | 20 |
| Thu, 31 Dec 2026 01:07:50 GMT | rice-harvest-volume | 19 |
| Wed, 30 Dec 2026 23:33:10 GMT | standing-long-jump-junior-high2-female | 0 |
| Wed, 30 Dec 2026 23:33:10 GMT | standing-long-jump-junior-high2-male | 0 |
| Wed, 30 Dec 2026 23:33:10 GMT | u-turn-rate-by-birth-prefecture | 0 |
| Wed, 30 Dec 2026 23:27:13 GMT | special-needs-school-over-10km-child-share | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | satellite-broadcast-reception-contracts | 32 |
| Wed, 30 Dec 2026 23:27:12 GMT | public-nursery-capacity | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | public-nursery-teacher-count | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | railway-station-group-count | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | railway-station-over-5km-population-share | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | railway-station-population-halving-share | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | residential-land-price-index-since-1991 | 0 |
| Wed, 30 Dec 2026 23:27:12 GMT | rising-residential-land-point-share | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|

> 作り直しは `bash .claude/scripts/ai-content/run-claude-batch.sh` (Claude の author → 決定的監査 → 別プロセスの critic) で、
> データ更新とランキング公開のあとに対象だけを回し、outbox 経由で R2 へ公開する。定期実行は無い。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位0件。自動失敗が続いた場合だけ agent で是正する。
