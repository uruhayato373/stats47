# 計測→記録→改善サイクル — 2026-W49

計測週 **2026-W49**（GA4 rolling28d 2026-11-08〜2026-12-05、Japan-only）。前週との差は重複期間なので WoW ではない。

| 入力 | 状態 |
|---|---|
| ga4 | ok（transitions=ok landing=ok events=ok pages-clean=ok） |
| customDimensions | ok（登録済み 36 件） |
| ga4Settings | ok（keyEvents=affiliate_click|contact_click|cta_click|file_download|product_click|purchase bigQueryLinks=1 warnings=none） |
| improvements | ok（active 15 件） |
| effectVerdicts | ok（verdicts-2026-W49.json） |

**KPI ツリー**（正典: 事業計画 catalog → `data/business-plan/kpi-tree.json`。比較は直前の同じ長さの期間 (28 日の値は 4 週前 2026-W45、1 週間の値は前の週)。★ = 今月の重点レーンの KPI）

| 階層 | KPI | 今週 | 比較 | 目標 | 状態 | 施策 |
|---|---|---|---|---|---|---|
| NSM | 週次収益 | — | — | — | partial（判定できた分 ¥1,197。note 判定不能 (2026-10 の締め額が読めない) / A8 判定不能 (認証切れ。再ログインが必要)） | — |
| 駆動 | ★ 有料購入 | — | — | — | unmeasurable（KDP 見積り ¥0・0 件（日別の明細 7 日分・ロイヤリティ見積り・合計に含めない） / note 判定不能（2026-10 の締め額が読めない）） | `MUNI-PRODUCT-CARD-EFFECT-01`, `PRODUCT-REFERRAL-OBS-01` |
| 駆動 | ★ 検索クリック | 15344 | 18592 | 20,000（2026-W52） | ok | `OPENDATA-RANKING-EFFECT-01`, `OPENDATA-NDB-EFFECT-01`, `KAKEI-REFLECT-EFFECT-01`, `MUNI-AI-CONTENT-OBS-01`, `MUNI-AI-CONTENT-OBS-02`, `MUNI-AI-CONTENT-OBS-03`, `AREA-THEME-COMMENTARY-OBS-01`, `AREA-THEME-COMMENTARY-OBS-02`, `MUNI-CITY-PAGE-SNIPPET-OBS-01` |
| 駆動 | ★ ページビュー | 51947 | 56533 | 79,000（2026-W52） | ok | — |
| 駆動 | 広告収益効率 | 74.5 | 20 | — | ok（28 日の AdSense 収益 ¥3,871） | `ADSENSE-PLACEMENT-01`, `ADSENSE-DESKTOP-AUTOADS-01` |
| 駆動 | ★ サイト内回遊率 | 7.3% | 7.2% | — | ok | `RELATED-ARTICLES-EFFECT-01` |
| 駆動 | アフィリエイト収益効率 | GA4 7日 imp 48・click 0 | — | — | stale（最終観測 2026-11-28。収益効率 (確定収益/1,000 imp) は ASP 成果と合わせて NSM 節で判定する） | — |
| 駆動 | ★ 業務文脈セッション | 4052 | 4717 | — | ok | — |
| 守り | データ品質ゲート通過率 | 100.0% (2655/2655) | 87.4% | — | ok（監査 2026-12-11） | — |
| 守り | サイト健全性 | PSI モバイル中央値 61・Workers error 0.0% | — | — | ok | — |
| 守り | 運用コスト | 閾値違反 15 件・R2 保存 86.312 GB | — | — | ok | `CF-CPU-URL-01` |
| 守り | インデックス登録率 | 86.8% | 84.6% | — | ok（2026-W49・登録済み 8,189・未登録 1,249） | — |
| 守り | 計測の鮮度 | 7/11 | — | — | degraded（欠測・古い・認証切れ: affiliate, sns, a8(auth_required), gsc(auth_required)） | — |

**施策の配線**: active 3 件（上限 5 件）・KPI 未接続 0 件・`[target:]` なし 14 件

重点レーンの KPI なのに施策が 0 件: `site-pageviews`, `work-context-sessions`（今月の重点を動かす施策が台帳に無い）

**回遊（referrer 集計）**

| 遷移 | page_view | 遷移元 PV | 率 |
|---|---:|---:|---:|
| blog → ranking | 674 | 9195 | 7.3% |
| themes → ranking | 198 | 1290 | 15.3% |
| themes → blog | 43 | 1290 | 3.3% |

**サイト内クリックの計測**: 導線名付きクリック 11398 ÷ サイト内の移動 20118 = 被覆率 56.7%。nav_click 16286 件のうち導線名なし 30.0%

導線名なしの行き先 (上位。次に導線名を付ける候補):
- ranking — 1800 クリック
- municipalities — 761 クリック
- geo — 582 クリック
- areas — 490 クリック
- themes — 427 クリック
- home — 261 クリック
- blog — 219 クリック
- api — 151 クリック

**業務文脈の着地**（平均: PC 54.7%・平日 9–18 時 50.0%。両方が平均超かつ 25 セッション以上。行政実務者である証明ではない）

- `/` — 497 セッション・PC 85.7%・平日業務時間 55.0%
- `/ranking/habitable-area-ratio` — 239 セッション・PC 83.3%・平日業務時間 98.3%
- `/ranking/inbound-visitors-by-destination` — 310 セッション・PC 73.5%・平日業務時間 62.6%
- `/blog/automotive-industry-transformation-map` — 227 セッション・PC 85.5%・平日業務時間 70.4%
- `/geo/datasets/A52` — 139 セッション・PC 98.6%・平日業務時間 81.5%
- `/ranking` — 112 セッション・PC 92.9%・平日業務時間 63.3%
- `/ranking/agricultural-output` — 107 セッション・PC 94.4%・平日業務時間 61.5%
- `/ranking/specific-health-checkup-participation-rate` — 138 セッション・PC 71.0%・平日業務時間 62.1%

**未登録の custom dimension**（0 パラメータ。登録はオーナー作業・遡及しない）


**GA4 の設定の変化**（比較元: 2026-W48。意図しない変化と問題はバックログへ起票する）

- custom dimension: 比べられない (どちらかの週の監査で読めていない)
- キーイベント: 比べられない (どちらかの週の監査で読めていない)
- 監査の問題: なし

**効果判定エンジン**（2026-W49）: adsense 1 件 {"effect/pending":1}

GSC 施策 0 件中、機械判定できるのは 0 件。目印の欠けた施策は無い (理由付きで対象外 9 件: `OPENDATA-RANKING-EFFECT-01`, `OPENDATA-NDB-EFFECT-01`, `KAKEI-REFLECT-EFFECT-01`, `MUNI-AI-CONTENT-OBS-01`, `MUNI-AI-CONTENT-OBS-02`, `MUNI-AI-CONTENT-OBS-03`, `AREA-THEME-COMMENTARY-OBS-01`, `AREA-THEME-COMMENTARY-OBS-02`, `MUNI-CITY-PAGE-SNIPPET-OBS-01`)。

**運用系の計測**（直近 7 日。閾値違反は日次 alert Issue と同じ判定。改善の判断は人）

| 計測 | 状態 | 要約 | 閾値違反 | active 施策 |
|---|---|---|---|---|
| PSI | ok（最新 2026-12-04） | モバイル中央値 61 点・最低 /ranking/total-population 17 / /ranking/future-population-change-rate-2050 38 / / 47 | 最新日 25/38 計測で error | なし |
| Cloudflare | ok（最新 2026-12-05） | Workers 382360 req・error 0.0%・CPU 1 日平均 1,949 万 ms (月換算 約 $16.09)・R2 A 70894 / B 3049211・保存 86.312 GB | info 15（R2 account storage > 18GB、stats47 bucket storage > 12.5GB、R2 egress > 5GB/日） | `CF-CPU-URL-01` |
| SNS | missing（最新 —） | — | —（閾値なし） | なし |

**期日超過の判定待ち**: active 15 件中 1 件

- `ADSENSE-PLACEMENT-01` pending（期日 2026-12-05・adsense）

