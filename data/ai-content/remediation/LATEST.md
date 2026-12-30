# ranking ai-content 是正キュー (LATEST)

- 生成: 2026-12-30T23:11:52.234Z
- GSC snapshot: 2026-W51 / スコープ: R2 の active ranking 全件 (量産フェーズ用・GSC流入なしは impressions 0)
- done 判定: R2 の ai-content が auditRow を通り (blocker 0)、解説の年が values.json の最新年と同じ
- スコープ境界: このキューは**都道府県ランキング (app/ranking) 専用**。市区町村 (公開 755 key・app/municipalities) と全国 (/japan) は対象外 — 別契約 (backlog MUNI-AI-CONTENT-01 / JAPAN-COMMENTARY-01、正典 ranking-content-standards.md §スコープ境界)

## サマリ (active ranking 全件 7005 件)

- ✅ done: 5910 件 (84.4% / impressions 計 252929)
- ⏳ needs-regen: 1095 件 (impressions 計 242)
  - 内訳: stale-year 3 / missing 1092
- 🚫 not-eligible: 0 件 — 観測値が順位として成立しないので生成しない

## 進捗 (progress-history.csv より)

- 消化ペース: **37.3 件/日** (2026-07-30 からの平均)
- 残り 1095 件 → **完了見込み 約 30 日**

## いつ修正したか (done を R2 last-modified 降順・上位15)

| R2 last-modified | key | impressions |
|---|---|---|
| Wed, 30 Dec 2026 23:08:51 GMT | baseball-glove-price | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | bath-additive-price | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | bath-mat-price | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | bathing-facility-admission-fee | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | bean-sprouts-price | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | bed-price | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | bed-sheet-price | 0 |
| Wed, 30 Dec 2026 23:08:51 GMT | beef-cattle-holdings | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | asparagus-price | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | aspiration-pneumonia-death-count | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | asthma-death-count | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | automobile-assembler-annual-income | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | avocado-price | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | baby-diaper-price | 0 |
| Wed, 30 Dec 2026 23:08:50 GMT | bacon-price | 0 |

## 次にやるべき上位20 (impressions 降順)

| impressions | key | reason | review | blockers |
|---|---|---|---|---|
| 181 | gini-coefficient-disposable-income | stale-year | 🟠手動是正候補 | - |
| 32 | satellite-broadcast-reception-contracts | missing | 🟠手動是正候補 | - |
| 14 | broadcast-reception-contracts | missing | 🟠手動是正候補 | - |
| 13 | gini-coefficient-financial-assets | stale-year | 🟠手動是正候補 | - |
| 2 | housing-land-debt-per-household | stale-year | 🟠手動是正候補 | - |
| 0 | beef-crossbred-cattle-count | missing | 🟠手動是正候補 | - |
| 0 | beef-holstein-cattle-count | missing | 🟠手動是正候補 | - |
| 0 | beef-imported-price | missing | 🟠手動是正候補 | - |
| 0 | beer-flavored-alcoholic-beverage-price | missing | 🟠手動是正候補 | - |
| 0 | beer-six-pack-price | missing | 🟠手動是正候補 | - |
| 0 | behcet-disease-recipient-count | missing | 🟠手動是正候補 | - |
| 0 | beverage-tobacco-feed-manufacturing-establishment-count | missing | 🟠手動是正候補 | - |
| 0 | beverage-tobacco-feed-manufacturing-value-added | missing | 🟠手動是正候補 | - |
| 0 | bicycle-helmet-price | missing | 🟠手動是正候補 | - |
| 0 | biliary-tract-cancer-death-count | missing | 🟠手動是正候補 | - |
| 0 | birth-rate-japanese-father-foreign-mother | missing | 🟠手動是正候補 | - |
| 0 | birth-rate-japanese-mother-foreign-father | missing | 🟠手動是正候補 | - |
| 0 | birth-rate-one-foreign-parent | missing | 🟠手動是正候補 | - |
| 0 | birthday-portrait-photo-fee | missing | 🟠手動是正候補 | - |
| 0 | biscuit-price | missing | 🟠手動是正候補 | - |

> 作り直しは `bash .claude/scripts/ai-content/run-claude-batch.sh` (Claude の author → 決定的監査 → 別プロセスの critic) で、
> データ更新とランキング公開のあとに対象だけを回し、outbox 経由で R2 へ公開する。定期実行は無い。Agent tool 経路の Claude は例外是正のみ。
> 🟠手動是正候補は GSC 流入上位30件。自動失敗が続いた場合だけ agent で是正する。
