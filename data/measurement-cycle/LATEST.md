# 計測→記録→改善サイクル — 2026-W48

計測週 **2026-W48**（GA4 rolling28d 2026-11-01〜2026-11-28、Japan-only）。前週との差は重複期間なので WoW ではない。

| 入力 | 状態 |
|---|---|
| ga4 | ok（transitions=ok landing=ok events=ok pages-clean=ok） |
| customDimensions | ok（登録済み 36 件） |
| ga4Settings | ok（keyEvents=affiliate_click|contact_click|cta_click|file_download|product_click|purchase bigQueryLinks=1 warnings=none） |
| improvements | ok（active 10 件） |
| effectVerdicts | ok（verdicts-2026-W48.json） |

**KPI ツリー**（正典: 事業計画 catalog → `data/business-plan/kpi-tree.json`。比較は直前の同じ長さの期間 (28 日の値は 4 週前 2026-W44、1 週間の値は前の週)。★ = 今月の重点レーンの KPI）

| 階層 | KPI | 今週 | 比較 | 目標 | 状態 | 施策 |
|---|---|---|---|---|---|---|
| NSM | 週次収益 | 1032 | — | — | ok（AdSense・note・A8・楽天 の週の合計。Kindle は合計に入れず別に並べる） | — |
| 駆動 | ★ 有料購入 | 0 件・¥0 | — | — | ok（KDP 見積り ¥0・0 件（日別の明細 7 日分・ロイヤリティ見積り・合計に含めない） / note ¥0・0 件（日別の明細 7 日分）） | `MUNI-PRODUCT-CARD-EFFECT-01`, `PRODUCT-REFERRAL-OBS-01` |
| 駆動 | ★ 検索クリック | 17634 | 16701 | 20,000（2026-W52） | ok | `MUNI-PREF-RANKING-OBS-01`, `OPENDATA-RANKING-EFFECT-01`, `OPENDATA-NDB-EFFECT-01`, `KAKEI-REFLECT-EFFECT-01` |
| 駆動 | ★ ページビュー | 56307 | 52955 | 79,000（2026-W52） | ok | — |
| 駆動 | 広告収益効率 | 55.7 | — | — | ok（28 日の AdSense 収益 ¥3,135） | `ADSENSE-PLACEMENT-01`, `ADSENSE-DESKTOP-AUTOADS-01` |
| 駆動 | ★ サイト内回遊率 | 7.2% | 7.8% | — | ok | `RELATED-ARTICLES-EFFECT-01` |
| 駆動 | アフィリエイト収益効率 | GA4 7日 imp 48・click 0 | — | — | partial（最終観測 2026-11-28。収益効率 (確定収益/1,000 imp) は ASP 成果と合わせて NSM 節で判定する） | — |
| 駆動 | ★ 業務文脈セッション | 4842 | 4800 | — | ok | — |
| 守り | データ品質ゲート通過率 | 87.4% (2292/2624) | 100.0% | — | ok（監査 2026-12-04・不合格 normalized.stale 359） | — |
| 守り | サイト健全性 | PSI モバイル中央値 66・Workers error 0.0% | — | — | ok | — |
| 守り | 運用コスト | 閾値違反 18 件・R2 保存 100.745 GB | — | — | ok | `CF-CPU-URL-01` |
| 守り | インデックス登録率 | 84.6% | — | — | stale（2026-W47・登録済み 7,967・未登録 1,448・最終取得 2026-11-21） | — |
| 守り | 計測の鮮度 | 10/11 | — | — | degraded（欠測・古い・認証切れ: gsc(auth_required)） | — |

**施策の配線**: active 3 件（上限 5 件）・KPI 未接続 0 件・`[target:]` なし 9 件

重点レーンの KPI なのに施策が 0 件: `site-pageviews`, `work-context-sessions`（今月の重点を動かす施策が台帳に無い）

**回遊（referrer 集計）**

| 遷移 | page_view | 遷移元 PV | 率 |
|---|---:|---:|---:|
| blog → ranking | 741 | 10341 | 7.2% |
| themes → ranking | 179 | 1320 | 13.6% |
| themes → blog | 43 | 1320 | 3.3% |

**サイト内クリックの計測**: 導線名付きクリック 11246 ÷ サイト内の移動 21988 = 被覆率 51.1%。nav_click 17957 件のうち導線名なし 37.4%

導線名なしの行き先 (上位。次に導線名を付ける候補):
- ranking — 1852 クリック
- municipalities — 1671 クリック
- geo — 1062 クリック
- areas — 540 クリック
- themes — 446 クリック
- home — 344 クリック
- api — 290 クリック
- blog — 250 クリック

**業務文脈の着地**（平均: PC 53.3%・平日 9–18 時 49.4%。両方が平均超かつ 25 セッション以上。行政実務者である証明ではない）

- `/` — 523 セッション・PC 83.0%・平日業務時間 52.7%
- `/ranking/habitable-area-ratio` — 252 セッション・PC 83.7%・平日業務時間 97.6%
- `/blog/automotive-industry-transformation-map` — 318 セッション・PC 82.4%・平日業務時間 72.7%
- `/ranking/inbound-visitors-by-destination` — 354 セッション・PC 67.2%・平日業務時間 59.8%
- `/geo/datasets/A52` — 153 セッション・PC 98.7%・平日業務時間 82.4%
- `/ranking/specific-health-checkup-participation-rate` — 145 セッション・PC 71.7%・平日業務時間 66.2%
- `/blog/rice-harvest-volume-prefecture-gap` — 117 セッション・PC 82.9%・平日業務時間 70.6%
- `/ranking/agricultural-output` — 111 セッション・PC 93.7%・平日業務時間 64.7%

**未登録の custom dimension**（0 パラメータ。登録はオーナー作業・遡及しない）


**GA4 の設定の変化**（比較元: 2026-W47。意図しない変化と問題はバックログへ起票する）

- custom dimension: 比べられない (どちらかの週の監査で読めていない)
- キーイベント: 比べられない (どちらかの週の監査で読めていない)
- 監査の問題: なし

**効果判定エンジン**（2026-W48）: gsc-blog-wave 1 件 {"effect/pending":1} / adsense 1 件 {"effect/pending":1}

GSC 施策 0 件中、機械判定できるのは 0 件。目印の欠けた施策は無い (理由付きで対象外 4 件: `MUNI-PREF-RANKING-OBS-01`, `OPENDATA-RANKING-EFFECT-01`, `OPENDATA-NDB-EFFECT-01`, `KAKEI-REFLECT-EFFECT-01`)。

**運用系の計測**（直近 7 日。閾値違反は日次 alert Issue と同じ判定。改善の判断は人）

| 計測 | 状態 | 要約 | 閾値違反 | active 施策 |
|---|---|---|---|---|
| PSI | ok（最新 2026-11-28） | モバイル中央値 66 点・最低 /areas 35 / /ranking/annual-sunshine-duration 36 / /ranking/total-population 37 | 最新日 25/38 計測で error | なし |
| Cloudflare | ok（最新 2026-11-28） | Workers 543027 req・error 0.0%・CPU 1 日平均 2,341 万 ms (月換算 約 $18.45)・R2 A 89810 / B 3735619・保存 100.745 GB | info 18（R2 account storage > 18GB、stats47 bucket storage > 12.5GB、R2 egress > 5GB/日） | `CF-CPU-URL-01` |
| SNS | ok（最新 2026-11-27） | instagram 245 投稿・reach 23325・views 27524・eng 106 | —（閾値なし） | なし |

**期日超過の判定待ち**: active 10 件中 2 件

- `MUNI-PREF-RANKING-OBS-01` effect/pending（期日 2026-11-26・gsc）
- `CF-CPU-URL-01` pending（期日 2026-11-27・cloudflare）

