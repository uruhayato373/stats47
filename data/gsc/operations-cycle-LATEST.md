# GSC Operations Cycle — 2026-W48

**Status**: FAIL / **Stage**: monitor / **Generated**: 2026-12-06T19:28:18.068Z

計測週: 2026-W48 / 次週計画: 2026-W50 / 月次: 2026-12

| Check | Result | Evidence |
|---|---|---|
| snapshot-period | PASS | 2026-W48 finalized7d coverage complete |
| snapshot-freshness | FAIL | latest=2026-W48, expected>=2026-W49 |
| effect-verdict | PASS | 2026-W48 verdict 2件 / data/effect-verdict/verdicts-2026-W48.json / decidedAt=2026-12-05T00:05:09.248Z |
| effect-target-ratchet | PASS | 想定効果値欠落0 |
| baseline-observation | PASS | ADSENSE-PLACEMENT-01: 4/4週 / missing=none / review=2026-11-13 |
| effect-backlog-reconciliation | PASS | 確定 verdict と active 一覧の不整合0 |
| search-growth-freshness | PASS | week=2026-W49, age=2d |
| search-growth-sources | FAIL | stale/missing: coverage, inspection |
| search-growth-decision | PASS | 証拠不足または候補0のため判断を強制しない |
| url-inspection-freshness | FAIL | latest=2026-11-21, age=16d |
| submitted-view-freshness | PASS | latest captured=2026-12-02, age=5d |
| weekly-review | PASS | 2026-W48 review の search-growth 節=あり |
| weekly-plan | PASS | plan=2026-W50, expected=2026-W50 |
| monthly-plan | PASS | month=2026-12, GSC運用サイクル節=あり |
| monthly-review-coverage | PASS | 直近4週レビュー 4/4（必要 3以上） |

## 次のアクション

- **snapshot-freshness**: npm run fetch-gsc-snapshot -- 2026-W49
- **search-growth-sources**: npm run search-growth:collect && npm run search-growth:all
- **url-inspection-freshness**: fetch-metrics-weekly の url-inspection job を確認

_SSOT: `.claude/config/gsc-operations-cycle.json`_
