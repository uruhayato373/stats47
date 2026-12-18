# 計測→記録→改善サイクル — 2026-W50

計測週 **2026-W50**（GA4 rolling28d 2026-11-15〜2026-12-12、Japan-only）。前週との差は重複期間なので WoW ではない。

| 入力 | 状態 |
|---|---|
| ga4 | ok（transitions=ok landing=ok events=ok pages-clean=ok） |
| customDimensions | ok（登録済み 36 件） |
| ga4Settings | ok（keyEvents=affiliate_click|contact_click|cta_click|file_download|product_click|purchase bigQueryLinks=1 warnings=none） |
| improvements | ok（active 16 件） |
| effectVerdicts | ok（verdicts-2026-W50.json） |

**KPI ツリー**（正典: 事業計画 catalog → `data/business-plan/kpi-tree.json`。比較は直前の同じ長さの期間 (28 日の値は 4 週前 2026-W46、1 週間の値は前の週)。★ = 今月の重点レーンの KPI）

| 階層 | KPI | 今週 | 比較 | 目標 | 状態 | 施策 |
|---|---|---|---|---|---|---|
| NSM | 週次収益 | 1101 | — | — | ok（Kindle 判定不能 (日別の観測 1/7 日) / 楽天 判定不能 (最終記録 2026-12-02 が 11 日前 (上限 10 日)。週次レビューで記録する)） | — |
| 駆動 | ★ 有料購入 | — | — | — | unmeasurable（KDP 判定不能（日別の観測 1/7 日） / note ¥0・0 件（日別の明細 7 日分）） | `MUNI-PRODUCT-CARD-EFFECT-01`, `PRODUCT-REFERRAL-OBS-01` |
| 駆動 | ★ 検索クリック | 13228 | 19931 | 20,000（2026-W52） | ok | `OPENDATA-RANKING-EFFECT-01`, `OPENDATA-NDB-EFFECT-01`, `KAKEI-REFLECT-EFFECT-01`, `MUNI-AI-CONTENT-OBS-01`, `MUNI-AI-CONTENT-OBS-02`, `MUNI-AI-CONTENT-OBS-03`, `AREA-THEME-COMMENTARY-OBS-01`, `AREA-THEME-COMMENTARY-OBS-02`, `MUNI-CITY-PAGE-SNIPPET-OBS-01`, `CULTURE-RANKINGS-EFFECT-01` |
| 駆動 | ★ ページビュー | 46155 | 60944 | 79,000（2026-W52） | ok | — |
| 駆動 | 広告収益効率 | 89.1 | 30.2 | — | ok（28 日の AdSense 収益 ¥4,114） | `ADSENSE-PLACEMENT-01`, `ADSENSE-DESKTOP-AUTOADS-01` |
| 駆動 | ★ サイト内回遊率 | 8.1% | 7.3% | — | ok | `RELATED-ARTICLES-EFFECT-01` |
| 駆動 | ★ 業務文脈セッション | 3305 | 5872 | — | ok | — |
| 守り | データ品質ゲート通過率 | 100.0% (2655/2655) | 100.0% | — | ok（監査 2026-12-11） | — |
| 守り | サイト健全性 | PSI モバイル中央値 66.5・Workers error 0.0% | — | — | ok | — |
| 守り | 運用コスト | 閾値違反 0 件・R2 保存 66.57 GB | — | — | ok | `CF-CPU-URL-01` |
| 守り | インデックス登録率 | 86.8% | 84.6% | — | stale（2026-W49・登録済み 8,189・未登録 1,249・最終取得 2026-12-02） | — |
| 守り | 計測の鮮度 | 8/11 | — | — | degraded（欠測・古い・認証切れ: affiliate, sns, note(report_incomplete)） | — |

**施策の配線**: active 4 件（上限 5 件）・KPI 未接続 0 件・`[target:]` なし 15 件

重点レーンの KPI なのに施策が 0 件: `site-pageviews`, `work-context-sessions`（今月の重点を動かす施策が台帳に無い）

**回遊（referrer 集計）**

| 遷移 | page_view | 遷移元 PV | 率 |
|---|---:|---:|---:|
| blog → ranking | 632 | 7835 | 8.1% |
| themes → ranking | 169 | 1161 | 14.6% |
| themes → blog | 43 | 1161 | 3.7% |

**サイト内クリックの計測**: 導線名付きクリック 10719 ÷ サイト内の移動 17439 = 被覆率 61.5%。nav_click 13544 件のうち導線名なし 20.9%

導線名なしの行き先 (上位。次に導線名を付ける候補):
- ranking — 1478 クリック
- areas — 434 クリック
- themes — 300 クリック
- municipalities — 190 クリック
- home — 154 クリック
- blog — 131 クリック
- survey — 56 クリック
- category — 28 クリック

**業務文脈の着地**（平均: PC 53.9%・平日 9–18 時 49.4%。両方が平均超かつ 25 セッション以上。行政実務者である証明ではない）

- `/` — 399 セッション・PC 85.4%・平日業務時間 54.6%
- `/ranking/habitable-area-ratio` — 183 セッション・PC 82.5%・平日業務時間 98.9%
- `/ranking/inbound-visitors-by-destination` — 283 セッション・PC 76.3%・平日業務時間 58.7%
- `/geo/datasets/A52` — 120 セッション・PC 98.3%・平日業務時間 81.5%
- `/blog/automotive-industry-transformation-map` — 109 セッション・PC 84.4%・平日業務時間 67.8%
- `/ranking/agricultural-output` — 108 セッション・PC 94.4%・平日業務時間 58.5%
- `/ranking` — 93 セッション・PC 91.4%・平日業務時間 62.7%
- `/blog/rice-harvest-volume-prefecture-gap` — 78 セッション・PC 84.6%・平日業務時間 69.0%

**未登録の custom dimension**（0 パラメータ。登録はオーナー作業・遡及しない）


**GA4 の設定の変化**（比較元: 2026-W49。意図しない変化と問題はバックログへ起票する）

- custom dimension: 変化なし
- キーイベント: 変化なし
- 監査の問題: なし

**効果判定エンジン**（2026-W50）: adsense 1 件 {"effect/pending":1}

GSC 施策 1 件中、機械判定できるのは 0 件 (理由付きで対象外 9 件: `OPENDATA-RANKING-EFFECT-01`, `OPENDATA-NDB-EFFECT-01`, `KAKEI-REFLECT-EFFECT-01`, `MUNI-AI-CONTENT-OBS-01`, `MUNI-AI-CONTENT-OBS-02`, `MUNI-AI-CONTENT-OBS-03`, `AREA-THEME-COMMENTARY-OBS-01`, `AREA-THEME-COMMENTARY-OBS-02`, `MUNI-CITY-PAGE-SNIPPET-OBS-01`)。残りは目印が欠けている（目標値は根拠があるときだけ書く）:

- `CULTURE-RANKINGS-EFFECT-01`: [gsc-page: /path]・[target: +N clicks]

**運用系の計測**（直近 7 日。閾値違反は日次 alert Issue と同じ判定。改善の判断は人）

| 計測 | 状態 | 要約 | 閾値違反 | active 施策 |
|---|---|---|---|---|
| PSI | ok（最新 2026-12-12） | モバイル中央値 66.5 点・最低 /ranking/total-population 29 / /areas/47000 31 / /areas/27000 34 | 最新日 48/76 計測で error | なし |
| Cloudflare | ok（最新 2026-12-13） | Workers 856610 req・error 0.0%・CPU 取得不能・R2 A 88304 / B 5137679・保存 66.57 GB | なし | `CF-CPU-URL-01` |
| SNS | missing（最新 —） | — | —（閾値なし） | なし |

**期日超過の判定待ち**: active 16 件中 0 件


