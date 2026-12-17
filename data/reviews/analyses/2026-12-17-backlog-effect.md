---
title: バックログ改善施策の効果と 30 日超の未着手 63 枚の処置
date: 2026-12-17
domain: ops
author: Claude Code
tasks: [BACKLOG-LOOP-WEEKLY-ENABLE-01, CYCLE-HEALTH-01, CONTENT-FOLLOWUP-01, CI-TOOLING-FOLLOWUP-03]
---

# バックログ改善施策の効果と 30 日超の未着手 63 枚の処置

前の記録は `2026-12-16-backlog.md` (Codex 作成。この記録の時点では未コミット)。状態・期日・優先順位の正本はカードで、ここには写さない。

## 問い

12 月 15 日から 16 日に入れた起票ゲート、長期滞留の表示、無人処理の並べ替え、Slack 通知は、枚数を減らし重要な作業を早めたか。減らしていないなら何が止めているか。

## 結論

- **枚数は減っているが、施策の効果とは言えない。** 導入から 2 日しか経たず、同じ長さの前後比較ができない。閉じる数が増えたのは W46 と W48 以降の一括処理からで、施策より前である。
- **30 日超の未着手の減少は、大半が置き場の変更だった。** 12 月 15 日 (`5a217f8a2`) の 88 枚を同じ ID で追うと、60 枚は未着手のまま、12 枚は候補 (🟢)、7 枚は年間計画、6 枚は承認待ち、1 枚は整理で、実装完了は 2 枚だった。
- **無人処理は動いていたが、何も解消していなかった。** 11 月の再開後の 3 回は正常終了で、解消は 0 枚。
- **Slack 通知は一度も送られていない。** 送る処理を呼ぶ workflow もスクリプトも無い。

## 観測 (2026-12-17)

### 枚数の収支

再現: `npm run backlog:waits -- status` の「枚数の収支」。git の履歴を ID で追い、期首に増を足し減を引くと期末に一致する。

| 期間 | 時点 | 期首 | 新規 | 戻り | 実装完了 | 整理 | 統合 | 年間計画へ | 証拠不足 | 記録なし | 期末 | 新規÷実装 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 7 日 | 作業前 | 222 | 24 | 2 | 35 | 15 | 3 | 10 | 0 | 1 | 184 | 0.69 |
| 7 日 | 作業後 | 222 | 24 | 2 | 41 | 15 | 7 | 12 | 0 | 1 | 172 | 0.59 |
| 14 日 | 作業後 | 206 | 55 | 14 | 43 | 17 | 7 | 14 | 0 | 22 | 172 | 1.28 |
| 28 日 | 作業後 | 377 | 104 | 2 | 121 | 70 | 7 | 55 | 0 | 58 | 172 | 0.86 |
| 90 日 | 作業後 | 83 | 830 | 1 | 269 | 107 | 7 | 73 | 5 | 281 | 172 | 3.09 |

「記録なし」は閉じ方の記録が無い削除で、実装完了に数えない。90 日の 281 枚の内訳は復元できない。起票から完了までの日数 (直近 28 日・121 枚) は平均 21.6、中央 14、9 割が 50 日以内。

### 施策ごとの状態

| 施策 | 実装 | 自動で動くか | 解消した実績 | 判定 |
|---|---|---|---|---|
| 起票ゲート | あり | 起票のたび | 重複 0・再発 0 (記録は 12 月 15 日から) | 期間が短く保留 |
| 無人処理 (日曜 01:30) | あり | 3 回連続で正常終了 | 0 枚 (費用 $0.87・$0.38・$0.40) | 効いていない |
| 優先順位の並べ替え | あり | `backlog:next` | 上位 20 枚に緊急度の逆転は見つからない | 変更しない |
| 30 日超の表示 | あり | 管理画面 `/plan/status` | 表示だけ | 処置は人か対話が行う |
| 収支と完了までの日数 | 今回追加 | `status` と管理画面 | — | 次の週次レビューから読む |
| Slack 通知 | あり | 呼ぶ処理が無い | 送信 0 | 動いていない |

根拠: run 46197275589・47578726994・49077367675 (`gh run view`)、`.claude/state/backlog-loop/ledger.json`、`git grep notify-slack -- .github .claude/scripts packages`。

### 起票の発生源

多いのはセッションからの起票 (開いているもの 259・完了 314) である。記事の審査の 6,011 検出は台帳に集約され、1 件 1 枚にはなっていない。週ごとの新規は W44 の 103 枚から W51 の 13 枚へ減った。

## 原因 (コードと記録で確かめたもの)

1. **無人処理の空回り**: 対象と宣言された 4 枚はどれも無人では閉じられず、見送ったカードを次の回にまた選ぶ作りだった。成功と表示されるので気付けなかった。
2. **完了と整理の区別が無かった**: 閉じた枚数だけを数え、置き場の変更と実装完了を分けていなかった。
3. **30 日超の主因は粒度**: 63 枚の主因は、粒度が大きい 20、認証・外部待ち 6、初手が無い 5、判断待ち 5、解決済み 5、観測待ち 4、方針と不一致 4、完了条件が曖昧 3、自動処理の対象から漏れ 3、後回し 2、放置 2、重複 2、依存 1、費用対効果 1。単純な放置は 2 枚だけだった。
4. **コミットの混入 (`6711746ab`)**: 共有の作業ツリーで、対象を書かない `git commit` が別の作業者の 9 ファイルを取り込んだ。16 秒後に直し、develop の履歴には残っていない。

## 採用したこと

- 見送ったカードは、その後に日付つきの追記があるまで選ばない。解消 0 枚の回は実行の要約に警告を出す。
- 収支、完了までの日数、無人処理の解消数、Slack の最終送信を `status` と管理画面に出す。
- 自分が名指ししていないファイルが索引にあるとき、対象を書かない `git commit` を hook で止める。Claude だけに効き、Codex には効かない。
- 63 枚を 1 枚ずつ原票と実物で分類し、下の表のとおり処置した。

## 採用しなかったこと

- **優先順位の式の変更**: 逆転の実例が無く、点数を足す根拠も無い。
- **カードの分割**: 粒度が大きい 20 枚を分けると枚数が増えるだけなので、最初の区切りと確かめ方を同じカードに書いた。
- **枚数を減らすための見送り**: 0 枚。
- **起票数の上限**: 重大な不具合を隠すため設けない。
- **無人処理の対象を増やすこと**: どのカードを任せるかはオーナーが決める。

## 前の記録への補足

- 前の記録が「提案段階」と書くのは Slack への全面移行で、通知とは別である。通知のコードは 12 月 15 日 (`bd16d8314`) に入っているが、動いていない。
- 94 枚は、確かめられたどのコミットの集計とも一致しなかった。同じ ID で追える起点は 88 枚である。

## 分かっていないこと

- 施策そのものの効果。
- 判断待ちに変わった日。記録が無く、待ち日数は起票からの日数 (中央値 46 日) で代用している。
- オーナーの作業時間。記録が無い。
- 「14 日以内に追記がある」長期滞留の枚数は、今回の棚卸しの追記で増えた。着手が進んだことを意味しない。

## 再検証の条件

| 見る時 | 指標 | 分かれ目 |
|---|---|---|
| 修正が develop に入った後の最初の無人処理 | 解消した枚数 | 0 が続くなら、対象の宣言を足すか定期実行を止めるかを決める |
| 2027-01-14 | 28 日の新規 ÷ 実装完了、30 日超の枚数 | 1 を超えるか、49 枚から減らなければ、実装の時間配分を見直す |
| 2027-01-14 | 同じ原因の重複と再発 | 1 件でも出たらゲートの照合キーを直す |

## 30 日超の未着手 63 枚 (作業前の集合・全件)

初手・依存先・完了条件は各カードにある (`npm run backlog -- show <ID>`)。経過日数は起票から 2026-12-17 まで。処置の内訳は、完了 5、統合 4、年間計画 2、待ちの明記 3、担当変更 2、初手の明記 39、据え置き 8。

原因の記号: A 解決済み / B 重複 / C 統合できる / D 粒度が大きい / E 完了条件が曖昧 / F 初手が無い / G 判断待ち / H 認証・外部待ち / I データ・観測待ち / J 依存先が未完了 / K 難しく後回し / L 自動処理の対象から漏れ / M 自動処理の失敗の反復 / N 順位で後回し / O 方針と不一致 / P 費用対効果が低い / Q 放置。

| ID | 経過日数 | 作業前の最終更新 | 主因／副因 | 根拠 | 処置 |
|---|---:|---|---|---|---|
| INDICATOR-CANDIDATES-01 | 212 | 2026-12-15 | E／D | 表の high 3 件は data/metrics に ambulance-dispatch-count・average-household-members・average-job-tenure が無く、https:/… | 初手と確かめ方を明記 |
| CHART-LINEAGE-RESIDUAL-01 | 127 | 2026-12-16 | L／K | ledger.json の試行は 2026-08-29 の 1 回 (skipped: class-needs-pr)。12-16 時点で値の data JSON が無い図は 54 枚 (40 記事)、うち 51 枚は… | 分けて進める最初の区切りを明記 |
| THEME-EXPANSION-IMPLEMENT-01 | 99 | 2026-11-25 | K／H | J-SHIS の個別 API 13 件に住宅項目は無いと 11-25 に記録済みで、オーナー決定 (11-24) は住宅部分を未充足のまま維持。残りは e-Stat 統計 GIS の画面確認と、許可が要る外部照会。 | 初手と確かめ方を明記 |
| LOCAL-RESOURCE-BUDGET-01 | 98 | 2026-11-30 | H／I | カード自体が Codex 再起動後の local:health 計測と Windows への Drive 復元経路待ちを書く。git log --grep に本 ID の実装コミットが無く、wt に .local/re… | 担当を 別環境 へ |
| STATE-R2-MIGRATION-01 | 94 | 2026-12-15 | D／F | psi は済み (https://storage.stats47.jp/state/psi/index.json が 200)。cloudflare/index.json と gsc/url-inspection/in… | 分けて進める最初の区切りを明記 |
| METRIC-SUBTITLE-KAKEI-NOTE-01 | 92 | 2026-11-30 | F／L | data/metrics/engel-coefficient.ts と information-communication-coefficient.ts の subtitle に『都道府県庁所在市の二人以上世帯…』が残… | 待ち: 承認 を明記 |
| AREA-SPECIALTY-IMAGES-01 | 85 | 2026-11-30 | L／K | 本番の 47 県ページから特産品の画像 URL を集めた 375 件のうち、storage.stats47.jp で 354 件が 200・21 件が 404 (curl)。ui-findings-queue の de… | 初手と確かめ方を明記 |
| RANKING-FIRST-VIEW-RELEASE-01 | 83 | 2026-11-30 | D／E | 要約 UI は 10-10 に本番、地図と表の 1 枚化は 530499482・45060a7f4 を含む 11-26 のリリース (837623d9c) で入った。ページ構成と出典 3 か所の整理、測定は未確認で、本… | 分けて進める最初の区切りを明記 |
| UNIT-NOTATION-FORMAT-01 | 83 | 2026-12-13 | D／H・I | 本番 /ranking/population-density-per-km2-total-area の題は『総面積1km²当たり』に直っている。一方 ui-findings-queue.json で unit_symb… | 分けて進める最初の区切りを明記 |
| AREA-PAGE-LAYOUT-01 | 83 | 2026-11-30 | E／F | 本番 /areas/13000 の HTML に grid-cols-2 が 56 件あり ① (スマホ 2 列) は実装済みの可能性が高いが、本文は残りに残している。完了条件の『390px のページ高の目標値』が未決… | 初手と確かめ方を明記 |
| GA4-FULL-MEASUREMENT-01 | 82 | 2026-11-30 | H／I | Phase 6 の fetch-ga4-bigquery.mjs はリポジトリに存在せず、前提の BigQuery 課金と analytics_463218070.events_* の有無は GCP 管理画面でしか確か… | 待ち: ログイン を明記 |
| CONTENT-FOOD-TRIVIA-01 | 71 | 2026-11-30 | F／G | 表の『足りないリンク』は blog の書き換えと公開 (オーナー承認) が要る。ranking の title・description の調整 (④) とぎょうざ品目 (⑤) は済み。事業戦略は雑学を食の物販・広告の入… | 初手と確かめ方を明記 |
| BLOG-BG-PIPELINE-CONSOLIDATE-01 | 71 | 2026-11-30 | L／J | npm run blog-images:codex -- queue は targets 0 (totalPublished 977)。唯一の Gemini 背景だった international-cooperatio… | 完了 |
| SEO-CTR-CANDIDATES-01 | 71 | 2026-12-15 | I／H | 旧 ID ctr-opportunity::/blog/public-phone-count は data/search-growth/candidates.json に無く measurement-gap と str… | 据え置き |
| YEARS-DOWNSTREAM-FOLLOW-01 | 71 | 2026-12-16 | G／D | 12-16 に chicken・food-trio・automotive・manufacturing-aichi・pharma・per-capita-income-gap を書き直して送り箱に置いた (17ec2e92… | 据え置き |
| GEO-LOW-ELEV-MANIFEST-SHA-01 | 70 | 2026-11-30 | H／I | npm run -s geo:audit-low-elevation を wt で実行すると artifact欠落: app/geo/population-low-elevation/manifest.json で止ま… | 据え置き |
| REFERENCE-METRIC-FOLLOWUP-01 | 70 | 2026-11-30 | I | ① は済み: heatstroke-deaths-per-100k.ts は isActive: true で https://stats47.jp/ranking/heatstroke-deaths-per-100k… | 年間計画へ (待ち: 時期) |
| CI-SKIPCI-HEAD-BLOCKS-PR-01 | 69 | 2026-11-30 | F／J | オーナー決定 (同じ head で必須検査を再起動) の実装手段だった pull_request_target の job は 12-03 に外れた (branch-workflow.md L92)。PR #1332 … | 初手と確かめ方を明記 |
| REFERENCE-EXPANSION-BLOG-01 | 65 | 2026-11-30 | D／I | npm run reference:expansion -- status --channel blog: 済み 75・見送り 2・未着手 138 (215 から減少、kakei-marketing は 74 件全て済… | 分けて進める最初の区切りを明記 |
| NOTE-COVER-DELIVERY-VERIFY-01 | 64 | 2026-11-30 | H／I | 5da2df2e7・a88fb8791 で BLOCK_MAE_LIMIT と実データ 439 組の検証は済み。残りは過去に目視した 6 件の束縛記録で、cover-assets.mjs archive は priva… | 据え置き |
| NOTE-HOWTO-SERIES-01 | 61 | 2026-11-30 | H／F | data/note/articles.json で h-howto-qgis-choropleth は status draft・cover-records の revisions は空。残りは表紙・note-crit… | 初手と確かめ方を明記 |
| BLOG-MUNI-SERIES-01 | 57 | 2026-11-30 | A／Q | blog:municipality-population-change-census-2025 (datePublished 2026-10-23・rankingKeys に census-population-cha… | 完了 |
| SSDS-YEARFORMAT-SOURCE-01 | 57 | 2026-12-16 | D／K | decisions.json の undetermined は 18 件で、12-16 のコミット 9c18a437f が 53→18 に減らした。natural-increase-rate.ts の displayN… | 据え置き |
| YEARFORMAT-REFLECT-01 | 57 | 2026-11-30 | D／H | R2 は済み: 公開 R2 の annual-income-per-household=2019年・penal-code-offenses-recognized-per-1000=2023年・certified-chi… | 分けて進める最初の区切りを明記 |
| DATA-FLOOD-STATS-FILES-01 | 57 | 2026-12-16 | A | https://stats47.jp/ranking/flood-damage-total の title は「2023年」で本文に「2023年度」は 0 件。https://storage.stats47.jp/ap… | 完了 |
| DATA-ROAD-LENGTH-SOURCE-01 | 57 | 2026-12-13 | G／I | 12-13 のオーナー決定は社会・人口統計体系の更新待ちで年報は混ぜない。本番の title は今も「2023年度」、road-total-length-with-expressway.ts は yearFormat=… | 年間計画へ (待ち: 時期) |
| MUNI-AI-CONTENT-EXPAND-01 | 56 | 2026-11-30 | A／E | data/municipalities/ai-content は 718 件で、12-08 の release (#1334) が『718 指標の解説』を出している。①の上位 10 指標と②の監査は済み。③の配信値に無… | 完了 |
| BLOG-OUTBOX-PASS-PUBLISH-01 | 50 | 2026-12-16 | A／D | 審査 PASS の 7 本 (elderly-welfare…・nursery-shortage…・population-decline-land-price-divergence ほか) は contents/blo… | 初手と確かめ方を明記 |
| BLOG-QUESTION-ANSWER-01 | 50 | 2026-11-30 | I／F | 12-15 の確認でカード自身が『病院数が最も少ない都道府県はどこ』は W45 1,873 表示から W49 2 表示へ減ったと記録 (2026-12-19 に類似語を再確認する予定)。contents/blog に原… | 据え置き |
| MUNI-STATIC-MAP-PILOT-01 | 50 | 2026-11-30 | Q／I | 本文の ①②③ はいずれも未着手で、svg-builder の静的化を市区町村ページへ入れた記録は git log に無い。代表 3 URL の PSI の記録も data/psi に無い。 | 据え置き |
| MUNI-KOSODATE-RANKING-01 | 50 | 2026-12-08 | B／C | 子カード MUNI-PREF-RANKING-ROUTE-01・MUNI-KOSODATE-METRICS-01 は backlog から消え、県名×市区町村ページは 12-08 に wave-1 で本番に出ている (… | MUNI-PREF-RANKING-WAVES-01 へ統合 |
| GEO-QUESTION-DESIGN-01 | 49 | 2026-11-30 | D／F | /geo/ic-population・/geo/ic-manufacturing は本番 200 だが robots noindex, follow。data/geo/ に subjects.json はあるが分析の型… | 分けて進める最初の区切りを明記 |
| INFRA-TIMELINE-01 | 49 | 2026-12-13 | D／H・G | 本番 /geo/history/expressway は 200・adsbygoogle 0 件で R2 の manifest も 200。④の注記は 12-13 オーナー決定で確定済み。残る R2 の SHA 照合は… | 分けて進める最初の区切りを明記 |
| GIS-ATTRIBUTE-LEDGER-01 | 49 | 2026-11-30 | D／H | data/geo/attributes は 4 ファイルのみで attribute-inventory.json は datasets が空 ({'datasets': {}})。公開 50 件の初回記録は R2 認証… | 分けて進める最初の区切りを明記 |
| BUZZ-MAP-CONTENT-ROLLOUT-01 | 45 | 2026-11-30 | O／F | catalog は 2026-11-02 生成のまま (counts curated 160)。children-more-than-elderly-muni の slug は本番 410 (記事なし)。完了条件の『S… | 初手と確かめ方を明記 |
| IMAGE-PUBLISHER-REMOVAL-01 | 45 | 2026-12-14 | O／F | grep で SITE.domain/SITE.name を描く tsx が area-profile-instagram・compare-instagram・site-intro・CTASlide・ReelLastP… | 初手と確かめ方を明記 |
| BLOG-FIGURE-REDRAW-REGRESSION-01 | 44 | 2026-12-16 | D／H | 12-14 の regenerate-blog-svgs 実行 (run 49279579400) で図を描き直し済み。figure-corrections.json には校訂 18 組が残り、12-16 の観測は「外… | 分けて進める最初の区切りを明記 |
| KINDLE-K-S1-02-RESEARCH-CYCLE-01 | 43 | 2026-12-04 | O／C | 事業戦略 02_事業戦略.md §商品は 2026-12-03 に KDP を外すと決定。カード自身も 12-04 に本の改訂と note 展開を進めないとした。残る『移した残り』(分母・範囲の取り違え 03〜12 章… | CONTENT-FOLLOWUP-01 へ統合 |
| CHART-TYPE-ROLLOUT-01 | 43 | 2026-12-13 | D／G | 12-13 に家計調査の図を共通の型へ移すと決定済み (見本をオーナーに見せてから)。残りは Instagram 系・箱ひげ見本・svg-builder 関数の削除・検査の全媒体拡大・動画ほか 8 つ以上で、gener… | 分けて進める最初の区切りを明記 |
| ISSUE-LEDGER-TOP10-01 | 42 | 2026-11-30 | F／O | issues:check は問い 302 件で error 0 (カード作成時 169)。上位 10 本の選定も dataNote の統計の実在確認も記録が無い。オーナーは 11-30 に「進める」と決定済み。 | 初手と確かめ方を明記 |
| ISSUE-COVERAGE-GROW-01 | 42 | 2026-11-30 | E／I | npm run issues:coverage (W46〜W49): 紐づかないが読まれている ranking 974・blog 638。③は 11-30 に「当面そのまま」と決定済み。完了条件が無く、①は繰り返し作業。 | 初手と確かめ方を明記 |
| BLOG-SCATTER-LABEL-SIDE-01 | 42 | 2026-11-30 | A／Q | regenerate-blog-svgs が 12-14 に成功 (run 49279579400)、公開 SVG university-advancement-capacity の capacity-vs-advan… | CONTENT-FOLLOWUP-01 へ統合 |
| STRATEGY-SSOT-ALIGN-4X3-01 | 42 | 2026-12-01 | G／D | domain-stances.json と 02_事業戦略.md に「再開手続き」の語は無く、11-30 の (a) は反映済み。MUNI-DATA-PRODUCT-PILOT-01 は 12-05 に終了し、群 J … | 初手と確かめ方を明記 |
| CONTENT-TYPE-FIT-01 | 41 | 2026-11-30 | G／D | 撤去 3 本は本番 410 で実行済み。content-types:check は宛先なし 0 件。type-fit-review.json は提案 43 件 (rewrite 29・merge 7・retire 7)… | 初手と確かめ方を明記 |
| ANALYSIS-CYCLE-01 | 41 | 2026-11-30 | D／K | analyses.json は M01・H01 とも stage published (b9ee46324)。FIG-SINGLE-VALUE の検査は packages/ops/src/analysis/analys… | 分けて進める最初の区切りを明記 |
| H01-VACANT-ARTICLE-PUBLISH-01 | 41 | 2026-12-09 | O／F | 2 記事は本番 200。npm run issues:figures はずれ 2 件を出す (posts 1195・1196 は台帳 draft に対し実際 deleted)、H01-vacancy-rate-tren… | 完了 |
| BLOG-PHOTO-ROLLOUT-01 | 40 | 2026-11-30 | D／F | 旧来の絵の 3 本 (abortion-rate-prefecture-gap ほか) は本番 200 で OGP が ?v=20261026-pop のまま。別件のテストは git log で packages/op… | 分けて進める最初の区切りを明記 |
| BLOG-KAKEI-PUBLISHED-FACT-FIX-01 | 38 | 2026-12-16 | D／G | 12-16 に 9 本公開済み (git: 5ae1ec468・fe37a6931)。残るのは contents/blog の per-capita-income-gap (published:false・review… | 待ち: 承認 を明記 |
| MUNI-THEME-INDEX-STAGING-01 | 38 | 2026-12-15 | J／G | [cityCode]/[themeSlug]/page.tsx は robots 'noindex, follow' のままで、本番の /areas/14000/cities/14100/population-dyna… | 初手と確かめ方を明記 |
| ISSUE-AXES-01 | 37 | 2026-11-30 | F／K | issues:check -- --axes: 未検証 105・別粒度 33 (11-25 から 105 のまま)。次の 1 段 (30 件ずつ検証) が実行されていない。label-issue-axes.ts --f… | 初手と確かめ方を明記 |
| WINDOWS-LOCAL-GATES-01 | 37 | 2026-11-30 | H／I | gone-blog-publication.test.ts はもう存在せず、region-page-no-comparison.test.ts は Mac で通る。unit-semantics.mjs は i/lf w… | 担当を windows へ |
| ADSENSE-FORMAT-EXPERIMENT-01 | 36 | 2026-11-30 | D／I・J | 本文の手順 1 の ADSENSE-PLACEMENT-01 は backlog に無く、改善ログは W49 で baseline-observation 4/4 週 (effect/pending)。手順 5 の台帳… | 分けて進める最初の区切りを明記 |
| R2-VALUES-REUPLOAD-01 | 36 | 2026-11-30 | I／H | 修正 (run.sh の correlation に --skip-if-unchanged, 2809b20d2) は main に入っている。12-13 の run 49072976152 は送信 33 件だが c… | 据え置き |
| PRODUCT-ANALYSIS-WIRING-01 | 35 | 2026-11-30 | P／K・E | data/products/landings の p-09 (4 件)・p-10 (1 件)・muni-manufacturing (3 件) に decision=investigate が残る。事業戦略 §3 はデ… | 初手と確かめ方を明記 |
| THEME-SINGLE-CARD-BUNDLE-01 | 34 | 2026-11-30 | B／C | 12-12 の f5ed69f6e でページ契約 (groupsPerSection 最大 2・tilesPerSection 最大 4) が全テーマに ratchet で入り、validate-theme-catal… | THEME-PAGE-REVIEW-01 へ統合 |
| DIR-PLACEMENT-CLEANUP-01 | 34 | 2026-11-30 | D／L | data/ads/placements.json・data/ai-content-staging/・.claude/config/auth-credentials.json は wt にまだ旧パスで存在し、新置き場 (… | 分けて進める最初の区切りを明記 |
| BLOG-RELEASE-CALENDAR-FOLLOWUP-01 | 33 | 2026-11-30 | K／I | 2 は ca5f712ea で済み。stale-data-years.json の releaseDue は 11-30 時点で全指標が config の years.to まで取り込み済みと確認 (e-Stat の表… | 初手と確かめ方を明記 |
| CONTENT-FOLLOWUP-01 | 33 | 2026-12-16 | D／G | 12-16 だけで 8 件の観測が追記され、population-decline の再審査不要・内部リンク 410 の検査・VALUE_MISMATCH の誤検知是正が済み。残りは ⑪ 旧形式図 230 枚・⑫ テスト… | 分けて進める最初の区切りを明記 |
| THEME-PAGE-REVIEW-01 | 33 | 2026-12-15 | D／I・J | 段 1・2・3・4 は本文に済みと実験登録が書かれ、残る段 5 は反映 28・56 日後の観測 (d56 = 2027-01-07)。ページ契約 data/themes/viewpoints/page-contract… | 分けて進める最初の区切りを明記 |
| THEME-PAGE-REVIEW-HELD-01 | 33 | 2026-12-17 | G／J | 漁業は 30c7e68be で実装済みでオーナーが 5 章を採用 (12-17)。残る 3 テーマ (医療・労働移動・住まい) は採用決定待ち、13 テーマは題の変更の 56 日判定 2027-01-07 まで動かさな… | 初手と確かめ方を明記 |
| THEME-DETAIL-CLIENT-PRELOAD-01 | 33 | 2026-11-30 | Q／D | performance-improvement/improvement-log.md L658 に『全テーマの Client 部品の先読みは別途』とあるだけで、dynamic import 化の commit は無い。… | 初手と確かめ方を明記 |
| CI-TOOLING-FOLLOWUP-03 | 33 | 2026-12-14 | D／Q | カードは約 15 件の無関係な追補 (Node26 の Cookie テスト・Worker サイズ計測・preflight 契約・.json 出力のバナー等) を持つ。.claude/config/dependency… | 分けて進める最初の区切りを明記 |
| ESTAT-TABLE-SNAPSHOTS-01 | 32 | 2026-12-15 | D／Q | data/estat/table-snapshots.json は 166 表すべて verified で、カードの「pushed の表を解く」(②) は実質済み。最後の関連コミットは 12-01 のリリースのみ。残り… | 初手と確かめ方を明記 |
