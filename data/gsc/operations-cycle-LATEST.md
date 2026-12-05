# GSC Operations Cycle — 2026-W48

**Status**: FAIL / **Stage**: review / **Generated**: 2026-12-05T00:15:52.474Z

計測週: 2026-W48 / 次週計画: 2026-W50 / 月次: 2026-12

| Check | Result | Evidence |
|---|---|---|
| snapshot-period | PASS | 2026-W48 finalized7d coverage complete |
| snapshot-freshness | PASS | latest=2026-W48, expected>=2026-W48 |
| effect-verdict | PASS | 2026-W48 verdict 2件 / data/effect-verdict/verdicts-2026-W48.json / decidedAt=2026-12-05T00:05:09.248Z |
| effect-target-ratchet | FAIL | 新規の想定効果値欠落: BLOG-WAVE-2026-11-16-manual |
| baseline-observation | PASS | ADSENSE-PLACEMENT-01: 4/4週 / missing=none / review=2026-11-13 |
| effect-backlog-reconciliation | PASS | 確定 verdict と active 一覧の不整合0 |
| search-growth-freshness | PASS | week=2026-W48, age=7d |
| search-growth-sources | PASS | gsc/coverage/inspection は利用可能 |
| search-growth-decision | PASS | 2026-W48 の承認/却下 2件（必要 1件以上） |
| url-inspection-freshness | FAIL | latest=2026-11-21, age=14d |
| submitted-view-freshness | PASS | latest captured=2026-12-02, age=3d |
| weekly-review | PASS | 2026-W48 review の search-growth 節=あり |

## 次のアクション

- **effect-target-ratchet**: デプロイ前の improvement-log に [target: ±N unit] を登録
- **url-inspection-freshness**: fetch-metrics-weekly の url-inspection job を確認

_SSOT: `.claude/config/gsc-operations-cycle.json`_
