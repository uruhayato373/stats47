---
title: 今月の重点
type: monthly-plan
month: 2026-12
date: 2026-11-30
updated: 2026-12-04
status: active
focus_themes:
  - 検索流入と回遊の落ち込みを切り分け、見えているのに取れていないクリックを動かす
  - 商品の売上の記録を戻し、期日が来る商品の実験を判定できる状態にする
focus_domains:
  - サイト
  - 商品
tags: []
---

# 2026-12 今月の重点

2026-12-03 のオーナー決定（AdSense を収益の主、データ商品を付加とし、KDP を外す。事業戦略 §3・§4.4）をこの計画に反映した。
2026-12-04 のオーナー決定（ノウハウ商品を e-Stat × Claude Code キット 1 本にし、有料マガジン 3 つを止める。売れていない有料記事 79 本と未公開の有料の下書き 54 本を削除。事業戦略 §3・§4.4）も反映した。重点は 2 つのままで、キットは重点2の構成タスクに入れる。

## 月

- **対象月**: 2026-12（2026-12-01 〜 2026-12-31）
- **含む ISO 週**: 2026-W49 〜 2026-W53 (11-30〜01-03。木曜が 12 月の週)

## 予算前提（Pro 使用量）

- 想定稼働: 11 月の週次の Must は W45 2/3・W46 2/3・W47 3/3。重い実装は週 1 テーマに収める。
- 方針: 重点 2 つは、新しい制作ではなく「測れる状態にして判定する」と「既にある面の改善」に寄せる。

## 前月の月次レビュー

- レビュー: `data/reviews/monthly/2026-11.md`
- 前月の重点: 家計調査 = **一部** / 製造品出荷額の商品 = **達成** (販売数は判定不能)

| 来月への申し送り (月次レビュー) | 行き先 | 今月の扱い |
|---|---|---|
| note・KDP・GSC 画面の入り直し | `AUTH-CREDENTIAL-REGISTER-01` | 重点2 (W49。オーナー作業)。KDP は EXP-013 の注文 (K-S1-02) を読むときだけ要る |
| KDP セレクトの判定 (12-05) | EXP-011 | 判定しない。12-03 に KDP を外し、セレクト登録を広げる判断が無くなった。打ち手の台帳の終了の記録は W49 の週次レビュー (12-05) |
| 商品の判定 (12-16) と案内の判定 (12-26) | EXP-007 / EXP-013 | 重点2 (W51・W52) |
| 子育て市区町村ランキングの再判定 | EXP-008 | 見送り (計測が戻るまで新しい打ち手を開始しない) |
| 検索クリックの低下の確認 (12-05) | 定常 | 重点1 (W49) |
| 回遊率の低下と PV の打ち手 | `PV-100K-LEVERS-01` | 重点1 |
| AdSense の配置の判定 (12-05) | `ADSENSE-PLACEMENT-01` | 週配分 (W49) |
| 家計調査の効果観測 (12-20) と制作の残り | `KAKEI-REFLECT-EFFECT-01` / `KAKEI-PRODUCTION-REMAINS-01` | 観測は W51。制作の残りは見送り |
| 製造品出荷額の 2 指標の重複 | `MUNI-DATA-DEDUP-01` | オーナー判断 |
| 想定効果値の欠落 (GSC ゲート) | `CONTENT-FOLLOWUP-01` | 週配分 (W49) |
| search-growth の承認か却下 | 定常 | 毎週のオーナー判断 |
| backlog の削減 | `BACKLOG-GROWTH-WATCH-01` | 週配分 (毎週) |
| R2 保存量の保持方針 | `R2-STORAGE-01` | オーナー判断 |

## 現状サマリー

| 指標 | 現在値 | 先月比 | 備考 |
|---|---|---|---|
| 週次収益 (NSM・11 月内合計) | 判定不能 (W45〜W47) | — | 判定できた AdSense は 11-01〜11-21 で ¥2,103 (推定) |
| 楽天アフィリエイト (前月確定) | 判定不能 | — | 11-27 の観測で 11 月は 0 件。10 月は 0 件 ¥0 |
| ★ 検索クリック (`search-clicks`) | 19,196 (W47) | W43 14,733 から +30% | 確定 7 日は 3,401 (-35%) |
| ★ ページビュー (`site-pageviews`) | 60,437 | W43 48,338 から +25% | W52 目標 79,000 |
| ★ サイト内回遊率 (`site-circulation-rate`) | 7.8% | W43 9.7% | 3 週続けて低下 |
| ★ 業務文脈の着地 (`work-context-sessions`) | 5,229 | W43 4,555 | |
| ★ 有料購入 (`paid-purchases`) | 判定不能 | — | KDP・note が欠測 |
| ガードレール: 計測の鮮度 | 8/11 | 10/11 | degraded |
| active 施策 / 上限 | 3 / 5 | 5 | `[target:]` なし 10 件 (観測を含む) |
| バックログ 🔴 / 上限 | 付け替え前 0 → 後 0 / 10 | 8 | 今回は付け替えていない |
| backlog の総枚数 | 265 / 目安 200 | — | 重点にはせず、毎週の定常で減らす |
| 公開記事数 | 判定不能 | — | 記事台帳の月次集計はしていない |

主イシューと仮説: 戦略の文書 (`docs/00_プロジェクト管理/02_事業戦略.md` §2) は書き換えていない。

## 仮の目標: AdSense (12 週間・2027-02-23 まで)

2026-12-01 のオーナー判断で仮置きする。重点テーマには足さない。数字は NotebookLM との壁打ちで出た案で、実測の根拠はまだ無い。

| 指標 | 起点 (確定 7 日・2026-W47) | 仮の目標 |
|---|---|---|
| 週の広告収益 | ¥784 | ¥1,500〜1,600 |
| 週の PV (AdSense) | 10,551 | 13,000〜14,000 |
| 1,000 PV あたりの収益 | ¥74 | ¥110〜115 |

- 打ち手の起点は `ADSENSE-DESKTOP-YIELD-01` (パソコンの内訳を出して実験 1 件を決める)。実測が出たら目標値を置き直す。

## GSC運用サイクル

| 項目 | 最新 | 月内評価 | 次アクション |
|---|---|---|---|
| 計測→週次review | 2026-W47 / あり (11-28) | 直近 4 週 4/4 | W48 を 12-05 に書く |
| search-growth判断 | W47 は承認/却下 0 件 | FAIL | 上位 3 件を審査し最低 1 件記録 |
| effect判定 | pending のみ | target 欠落 1 件が FAIL | `CONTENT-FOLLOWUP-01` |
| index coverage | URL Inspection 11-21 | stale (FAIL) | 12-05 の取得で戻ったか確かめる |
| 送信済み登録率 | 84.6% (11-21) | 前月の値は未取得 | 毎週読む |
| 検証の状態 | 11-11 開始の 5 理由 | 結果未取得 | `GSC-MESSAGE-TRIAGE-01` で読む。失敗なら重点1に加える |

## 今月の重点テーマ（2 個）

### 重点1: 検索流入と回遊の落ち込みを切り分け、取れていないクリックを動かす (領域: サイト)

- **読者の課題・HARM**: 気になった品目・県の順位をすぐ確かめ、次に比べたいページへ進みたい。多くは HARM 対象外の知的関心で、家計の話題だけ M。購入需要の証拠ではない。
- **なぜ今月これか**: 確定 7 日のクリックが W47 に 35% 落ち、ブログ→ランキングの回遊率が 3 週続けて下がった。サイト領域は 12-31 の `PV-100K-LEVERS-01` の判定で構えが決まる。
- **今月のゴール（月末に検証可能）**: ① クリック低下が一時的か恒常的かを 6 週の推移とページ別の差で結論づけ、記録する。② 取りこぼしの大きい 7 ページ (`SEO-CTR-CANDIDATES-01`) を処置して本番に出し、観測を improvements に置く。③ `PV-100K-LEVERS-01` の判定を書く。
- **判定に使う KPI**: `search-clicks` 19,196 (4 週前比 +30%)、`site-pageviews` 60,437 (+25%)、`site-circulation-rate` 7.8% (-1.9pt)
- **構成タスク**:
  - クリック低下の切り分け [S] — W48 の週次レビュー (→ W49)
  - `SEO-CTR-CANDIDATES-01` の対象と食い合いの確認、改稿 [M] (→ W49〜W50)
  - 回遊の低下をページ別に分け、導線を直す (`NAV-CLICK-COVERAGE-01`、`RELATED-ARTICLES-EFFECT-01` は 12-08) [M] (→ W50〜W51)
  - `PV-100K-LEVERS-01` の判定 [S] (→ W53)
- **依存・ブロッカー**: 本番反映と公開はオーナーの承認。
- **真実源リンク**: `annual.md#PV-100K-LEVERS-01`、`backlog.md#SEO-CTR-CANDIDATES-01`

### 重点2: 商品の売上の記録を戻し、期日の来る実験を判定する (領域: 商品)

- **読者の課題・HARM**: 仕事で市区町村・都道府県のデータをすぐ使いたい (A)。支払う理由は整形済みで出典がそろった表と地図。需要は未検証。
- **なぜ今月これか**: EXP-007 (12-16)・EXP-013 (12-26)・`PRICE-DATA-PACK-REVIEW-01` (12-30) が今月に集中し、note の欠測のままではすべて判定不能になる。データ商品は収益の付加なので、新作より判定を先に済ませる。
- **今月のゴール（月末に検証可能）**: note の週次の記録が 2 週続けて取れ、3 件それぞれに継続・終了・延長 (理由と次の期日) が記録されている。
- **判定に使う KPI**: `paid-purchases` (判定不能)、`work-context-sessions` 5,229 (4 週前比 +15%)
- **構成タスク**:
  - note の入り直し [S・オーナー] — `AUTH-CREDENTIAL-REGISTER-01` (→ W49)。KDP の入り直しは EXP-013 の注文を読むときだけ
  - EXP-007 の判定と、その結果で `MUNI-PEER-DATASET-01` を決める [S] (→ W51)
  - 商品案内の観測 `PRODUCT-REFERRAL-MEASURE-01` と EXP-013、価格の判定 [S] (→ W52〜W53)
  - キット v1 の公開 [M] — Windows での確認 (オーナー) → ZIP → 無料の入口記事 → オーナーの承認で公開 → 同じ日にマガジン 3 つの新規購入を止める。読者の課題は AI と公的統計を仕事に使うこと (HARM: A)、支払う理由は調べて試す時間の短縮、需要の証拠は note の実売 ¥300×3 だけでキット自体は未検証。判定は公開から 4 週 (EXP-015・`KNOWHOW-PRODUCT-PILOT-01`)
- **依存・ブロッカー**: ログインはオーナーだけができる。戻らない場合は「判定不能」で延長を記録し、新しい商品は作らない。
- **真実源リンク**: `data/business/experiments.json`、`data/products/PRODUCT-LEDGER.md`

## 今月の期日もの

出所: `npm run backlog:waits -- due --month 2026-12` (11-30。今月 46 枚と期日超過 31 枚)。重点に入るもの以外は週次計画が拾い、実行できなければ理由を書いて引き直す。

- **期日超過 31 枚 (W49〜W50 で処置を決める)**: `ADSENSE-OVERLAY-AB-01` `GSC-INTERNAL-DISCOVERY-01` `GSC-MESSAGE-TRIAGE-01` `MUNI-RANKING-EXPANSION-01` `MUNI-CITY-PAGE-SNIPPET-01` `MUNI-TITLE-MAGNITUDE-01` `PRODUCT-FUNNEL-DEPLOY-01` `NAV-CLICK-COVERAGE-01` `GSC-SOURCE-FRESHNESS-01` `MEASUREMENT-MAC-DIRECT-01` `UI-FOLLOWUP-01` `AFF-A8-EXPANSION-2026-10` `R2-AUTHORITATIVE-GUARD-ENFORCE-01` `BACKLOG-LOOP-WEEKLY-ENABLE-01` `SEO-KEYWORD-EDITABLE-PATH-01` `CONVENIENCE-STORE-SALES-SCALE-CHECK-01` `GSC-DATASET-NESTED-SCHEMA-01` `GSC-ROBOTS-INDEXED-01` `GSC-COVERAGE-DEPLOY-01` `MUNI-PREF-RANKING-EXPAND-01` `RELEASE-1122-CHECK-01` `GSC-DEMAND-REPORT-01` `SIMPLIFY-REVIEW-LOOP-EXECUTION-01` `AFF-GA4-WEEKLY-GATE-01` `PAGE-UI-REVIEW-COVERAGE-01` `PACKAGES-DEPS-FOLLOWUP-01` `CI-SPEED-STATIC-GATES-HEAVY-STEPS-01` `QUALITY-SUITE-WEEKLY-RED-01` `AD-LAYOUT-WEEKLY-CAPTURE-01` `UI-CHART-TEXT-LOOP-01` `DATA-QUALITY-LOOP-01`
- **W49 (12-01〜12-05)**: `DEPS-DEPENDABOT-GROUP-01` `MINIMUM-WAGE-2026-01` `CORRELATION-SNAPSHOT-YEAR-ALIGN-01` `SIMPLIFY-FAILING-AUTOMATION-01` `SYNC-SNAPSHOTS-DRYRUN-DESC-01` `BLOG-AUTO-PUBLISH-DETECT-01` `BLOG-LEDGER-PUBLISH-SYNC-01` `GSC-MOBILE-PERF-PLAN-01` `GSC-PARAM-URL-POLICY-01` `BLOG-NOTEBOOKLM-RESEARCH-01` `SSDS-DEMAND-BATCH-01` `GEMINI-DAILY-EVAL-01` `CI-NPM-CACHE-01` `CI-LEAD-TIME-01` `GSC-USER-ACTIONS-01` `SEO-CTR-CANDIDATES-01` `AMAZON-ASSOCIATE-PILOT-01` `STATE-R2-LIFECYCLE-01` `CONFIG-SECRET-CLAUDE-JSON-01` `MAC-FIRST-RUN-01` `THEME-CPI-503-01`
- **W50 (12-06〜12-12)**: `BACKLOG-GROWTH-WATCH-01` `CI-CRON-TIMING-01` `CI-PR-WAIT-01` `THEME-PAGE-REVIEW-HELD-01` `THEME-PAGE-REVIEW-01` `GSC-SITEMAP-LASTMOD-01` `STATE-R2-MIGRATION-01` `GSC-CANONICAL-REDIRECT-01` `GSC-404-VALUE-TRIAGE-01`
- **W51 (12-13〜12-19)**: `RANKING-MAKING-OF-LINK-01` `RELATED-ARTICLES-BASELINE-01` `KNOWHOW-QA-BOARD-01` `E2E-FAILURE-EVIDENCE-01` `FISHERY-2024-DB-01` `REPO-PRIVATE-DECISION-01` `OPENDATA-DEMAND-WAVE-01` `GEO-SOURCE-PUBLISH-PERF-01` `MUNI-DATA-PRODUCT-PILOT-01` `MUNI-PEER-DATASET-01` `SNS-REFERRAL-MEASURE-01` `CYCLE-HEALTH-01`
- **W52〜W53**: `PRICE-DATA-PACK-REVIEW-01` `MONETIZE-BROAD-ROLLOUT-01` `PV-100K-LEVERS-01`

## 今月やらないこと（予算のため意図的に見送る）

- 新しい打ち手の開始 (EXP-008・009・010・012) — 売上と回遊を測れる状態が先。1 月に再判断する。キット (EXP-015) は 2026-12-04 のオーナー決定による既存マガジンの置き換えなので例外とし、範囲は公開と 4 週の観測までにする。使い道別の単品は判定が出るまで作らない。
- 家計調査の制作の残り (`KAKEI-PRODUCTION-REMAINS-01`) — 反映の効果 (12-20) を見てから。
- SNS の新しい投稿・媒体 — 領域は「維持」。
- AdSense の配置の変更の拡張 — 12-05 の判定まで。
- KDP の新しい本・改訂・表紙の作り直し — 2026-12-03 に KDP を外した (事業戦略 §4.4)。既刊は出品したまま置く。

## 週への配分（ガイド・週次計画が詳細化）

| 週 | 主に進める重点 | マイルストーン |
|---|---|---|
| W49 (11-30〜) | 重点1・2 の前提 | ログインの復旧、クリック低下の切り分け、AdSense の配置の判定 |
| W50 (12-07〜) | 重点1 | 7 ページの改稿、期日超過の処置 |
| W51 (12-14〜) | 重点1・2 | 回遊の導線、EXP-007 の判定、家計調査の効果観測 |
| W52 (12-21〜) | 重点2 | EXP-013 の判定、本番反映をまとめて 1 回 |
| W53 (12-28〜) | 判定 | 価格の判定、`PV-100K-LEVERS-01` の判定 |

## 批判的レビュー

> **重点が 3 つ以上になっていないか？** 2 つ。backlog の削減は重点にせず定常にした。

> **先月と同じテーマを置いて、また未達では？** 11 月の未達 (家計調査) は切り口に上限を置かず広げたこと。12 月の重点1は対象を 7 ページと判定 1 件に限る。

> **キットが重点1 (検索流入) を押しのけないか？** 設定フォルダと手順書は作成済みで、残りはオーナーの作業 (Windows での確認・公開の承認) が中心。制作は無料の入口記事 1 本に限る。

> **予算内で終わるか？** M が 2 件で L は無い。ただし期日ものが 77 枚あり、全部は実行できない。実行しないものは引き直しか削除にする。重点2はオーナーのログインが無いと進まない。

## 関連ドキュメント

- 事業戦略: `../../docs/00_プロジェクト管理/02_事業戦略.md`
- 前月の月次レビュー: `../../data/reviews/monthly/2026-11.md`
- 改善バックログ: `improvements.md`
- バックログ: `backlog.md`
- 打ち手の台帳: `../../data/business/experiments.json`
