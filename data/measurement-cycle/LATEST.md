# 計測→記録→改善サイクル — 2026-W51

計測週 **2026-W51**（GA4 rolling28d 2026-11-22〜2026-12-19、Japan-only）。前週との差は重複期間なので WoW ではない。

| 入力 | 状態 |
|---|---|
| ga4 | ok（transitions=ok landing=ok events=ok pages-clean=ok） |
| customDimensions | ok（登録済み 36 件） |
| ga4Settings | ok（keyEvents=affiliate_click|contact_click|cta_click|file_download|product_click|purchase bigQueryLinks=1 warnings=none） |
| improvements | ok（active 15 件） |
| effectVerdicts | ok（verdicts-2026-W51.json） |

**KPI ツリー**（正典: 事業計画 catalog → `data/business-plan/kpi-tree.json`。比較は直前の同じ長さの期間 (28 日の値は 4 週前 2026-W47、1 週間の値は前の週)。★ = 今月の重点レーンの KPI）

| 階層 | KPI | 今週 | 比較 | 目標 | 状態 | 施策 |
|---|---|---|---|---|---|---|
| NSM | 週次収益 | 1257 | — | — | ok（Kindle 判定不能 (日別の観測 1/7 日) / 楽天 判定不能 (最終記録 2026-12-02 が 18 日前 (上限 10 日)。週次レビューで記録する)） | — |
| 駆動 | ★ 有料購入 | — | — | — | unmeasurable（KDP 判定不能（日別の観測 1/7 日） / note ¥0（販売額・手数料控除前 2026-12-02→2026-12-19）） | `PRODUCT-REFERRAL-OBS-01` |
| 駆動 | ★ 検索クリック | 13145 | 19196 | 20,000（2026-W52） | ok | `KAKEI-REFLECT-EFFECT-01`, `MUNI-AI-CONTENT-OBS-01`, `MUNI-AI-CONTENT-OBS-02`, `MUNI-AI-CONTENT-OBS-03`, `AREA-THEME-COMMENTARY-OBS-01`, `AREA-THEME-COMMENTARY-OBS-02`, `MUNI-CITY-PAGE-SNIPPET-OBS-01`, `CULTURE-RANKINGS-EFFECT-01`, `AREA-FOLKTALES-OBS-01`, `BLOG-GROWTH-OBS-NEW-01`, `BLOG-GROWTH-OBS-UPD-01`, `BLOG-GROWTH-OBS-AI-01` |
| 駆動 | ★ ページビュー | 43959 | 60437 | 79,000（2026-W52） | ok | — |
| 駆動 | 広告収益効率 | 104.3 | 40 | — | ok（28 日の AdSense 収益 ¥4,587） | `ADSENSE-DESKTOP-AUTOADS-01` |
| 駆動 | ★ ブログからランキングへの遷移率 | 8.1% | 8.1% | — | ok | `RELATED-ARTICLES-EFFECT-01` |
| 駆動 | ★ 業務文脈セッション | 2880 | 5229 | — | ok | — |
| 守り | データ品質ゲート通過率 | 100.0% (2655/2655) | 100.0% | — | stale（監査 2026-12-11） | — |
| 守り | サイト健全性 | PSI モバイル中央値 90・Workers error 0.0% | — | — | partial | — |
| 守り | 運用コスト | 閾値違反 0 件・R2 保存 85.328 GB | — | — | stale | — |
| 守り | インデックス登録率 | 88.4% | 86.8% | — | ok（2026-W51・登録済み 8,447・未登録 1,105） | — |
| 守り | 計測の鮮度 | 8/11 | — | — | degraded（欠測・古い・認証切れ: affiliate, cloudflare, sns） | — |

**施策の配線**: active 1 件（上限 5 件）・KPI 未接続 0 件・`[target:]` なし 15 件

重点レーンの KPI なのに施策が 0 件: `site-pageviews`, `work-context-sessions`（今月の重点を動かす施策が台帳に無い）

**回遊（referrer 集計）**

| 遷移 | page_view | 遷移元 PV | 率 |
|---|---:|---:|---:|
| blog → ranking | 608 | 7488 | 8.1% |
| themes → ranking | 127 | 931 | 13.6% |
| themes → blog | 32 | 931 | 3.4% |

**サイト内クリックの計測**: 導線名付きクリック 10313 ÷ サイト内の移動 15781 = 被覆率 65.3%。nav_click 12569 件のうち導線名なし 17.9%

導線名なしの行き先 (上位。次に導線名を付ける候補):
- ranking — 1213 クリック
- areas — 417 クリック
- themes — 192 クリック
- municipalities — 167 クリック
- blog — 114 クリック
- survey — 64 クリック
- home — 28 クリック
- category — 26 クリック

**業務文脈の着地**（平均: PC 49.9%・平日 9–18 時 46.0%。両方が平均超かつ 25 セッション以上。行政実務者である証明ではない）

- `/` — 365 セッション・PC 83.5%・平日業務時間 54.7%
- `/ranking/inbound-visitors-by-destination` — 252 セッション・PC 75.4%・平日業務時間 54.9%
- `/geo/datasets/A52` — 101 セッション・PC 98.0%・平日業務時間 78.5%
- `/ranking/agricultural-output` — 93 セッション・PC 95.7%・平日業務時間 59.8%
- `/ranking` — 74 セッション・PC 90.5%・平日業務時間 61.9%
- `/blog/rice-harvest-volume-prefecture-gap` — 66 セッション・PC 84.8%・平日業務時間 70.8%
- `/blog/automotive-industry-transformation-map` — 67 セッション・PC 83.6%・平日業務時間 65.3%
- `/ranking/bread-consumption-quantity` — 105 セッション・PC 63.8%・平日業務時間 49.5%

**未登録の custom dimension**（0 パラメータ。登録はオーナー作業・遡及しない）


**GA4 の設定の変化**（比較元: 2026-W50。意図しない変化と問題はバックログへ起票する）

- custom dimension: 変化なし
- キーイベント: 変化なし
- 監査の問題: なし

**効果判定エンジン**（2026-W51）: gsc-blog-wave 1 件 {"effect/pending":1}

GSC 施策 1 件中、機械判定できるのは 0 件 (理由付きで対象外 11 件: `KAKEI-REFLECT-EFFECT-01`, `MUNI-AI-CONTENT-OBS-01`, `MUNI-AI-CONTENT-OBS-02`, `MUNI-AI-CONTENT-OBS-03`, `AREA-THEME-COMMENTARY-OBS-01`, `AREA-THEME-COMMENTARY-OBS-02`, `MUNI-CITY-PAGE-SNIPPET-OBS-01`, `CULTURE-RANKINGS-EFFECT-01`, `BLOG-GROWTH-OBS-NEW-01`, `BLOG-GROWTH-OBS-UPD-01`, `BLOG-GROWTH-OBS-AI-01`)。残りは目印が欠けている（目標値は根拠があるときだけ書く）:

- `AREA-FOLKTALES-OBS-01`: [gsc-page: /path]・[target: +N clicks]

**運用系の計測**（直近 7 日。閾値違反は日次 alert Issue と同じ判定。改善の判断は人）

| 計測 | 状態 | 要約 | 閾値違反 | active 施策 |
|---|---|---|---|---|
| PSI | ok（最新 2026-12-18） | モバイル中央値 90 点・最低 /areas/01000 48 / /areas/47000 51 / /areas/13000 53 | 最新日 15/38 計測で error | なし |
| Cloudflare | stale（最新 2026-12-17） | Workers 414685 req・error 0.0%・CPU 取得不能・R2 A 51510 / B 2791714・保存 85.328 GB | なし | なし |
| SNS | missing（最新 —） | — | —（閾値なし） | なし |

**期日超過の判定待ち**: active 15 件中 0 件


