# GSC Operations Cycle — 2026-W51

**Status**: FAIL / **Stage**: monitor / **Generated**: 2026-12-27T17:29:00.057Z

計測週: 2026-W51 / 次週計画: 2026-W53 / 月次: 2026-12

| Check | Result | Evidence |
|---|---|---|
| snapshot-period | PASS | 2026-W51 finalized7d coverage complete |
| snapshot-freshness | FAIL | latest=2026-W51, expected>=2026-W52 |
| effect-verdict | PASS | 2026-W51 verdict 1件 / data/effect-verdict/verdicts-2026-W51.json / decidedAt=2026-12-25T22:17:42.980Z |
| effect-target-ratchet | FAIL | 新規の想定効果値欠落: BLOG-WAVE-2026-12-22-year-refresh |
| effect-backlog-reconciliation | PASS | 確定 verdict と active 一覧の不整合0 |
| search-growth-freshness | PASS | week=2026-W52, age=3d |
| search-growth-sources | PASS | gsc/coverage/inspection は利用可能 |
| search-growth-decision | FAIL | 2026-W51 の承認/却下 0件（必要 1件以上） |
| url-inspection-freshness | PASS | latest=2026-12-26, age=2d |
| submitted-view-freshness | PASS | latest captured=2026-12-26, age=2d |
| weekly-review | FAIL | 2026-W51 review が無い |
| weekly-plan | FAIL | plan=2026-W52, expected=2026-W53 |
| monthly-plan | PASS | month=2026-12, GSC運用サイクル節=あり |
| monthly-review-coverage | PASS | 直近4週レビュー 3/4（必要 3以上） |

## 次のアクション

- **snapshot-freshness**: npm run fetch-gsc-snapshot -- 2026-W52
- **effect-target-ratchet**: デプロイ前の improvement-log に [target: ±N unit] を登録
- **search-growth-decision**: npm run search-growth:triage で最大3件を確認し、approve または dismiss を最低1件記録
- **weekly-review**: /weekly-review 2026-W51
- **weekly-plan**: /weekly-plan 2026-W53

_SSOT: `.claude/config/gsc-operations-cycle.json`_
