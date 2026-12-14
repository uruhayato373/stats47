# GSC Operations Cycle — 2026-W49

**Status**: FAIL / **Stage**: monitor / **Generated**: 2026-12-14T02:37:13.262Z

計測週: 2026-W49 / 次週計画: 2026-W51 / 月次: 2026-12

| Check | Result | Evidence |
|---|---|---|
| snapshot-period | PASS | 2026-W49 finalized7d coverage complete |
| snapshot-freshness | FAIL | latest=2026-W49, expected>=2026-W50 |
| effect-verdict | PASS | 2026-W49 verdict 1件 / data/effect-verdict/verdicts-2026-W49.json / decidedAt=2026-12-12T09:09:28.948Z |
| effect-target-ratchet | PASS | 想定効果値欠落0 |
| baseline-observation | PASS | ADSENSE-PLACEMENT-01: 4/4週 / missing=none / review=2026-11-13 |
| effect-backlog-reconciliation | PASS | 確定 verdict と active 一覧の不整合0 |
| search-growth-freshness | PASS | week=2026-W50, age=2d |
| search-growth-sources | FAIL | stale/missing: coverage |
| search-growth-decision | PASS | 証拠不足または候補0のため判断を強制しない |
| url-inspection-freshness | PASS | latest=2026-12-12, age=2d |
| submitted-view-freshness | FAIL | latest captured=2026-12-02, age=12d > 8d |
| weekly-review | PASS | 2026-W49 review の search-growth 節=あり |
| weekly-plan | PASS | plan=2026-W51, expected=2026-W51 |
| monthly-plan | PASS | month=2026-12, GSC運用サイクル節=あり |
| monthly-review-coverage | PASS | 直近4週レビュー 4/4（必要 3以上） |

## 次のアクション

- **snapshot-freshness**: npm run fetch-gsc-snapshot -- 2026-W50
- **search-growth-sources**: npm run search-growth:collect && npm run search-growth:all
- **submitted-view-freshness**: npm run weekly:collect を再実行し、送信済みビューの概要 zip を取り込む

_SSOT: `.claude/config/gsc-operations-cycle.json`_
