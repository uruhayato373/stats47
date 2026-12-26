---
title: 成長施策14工程のうち、既に終わった範囲と残る対象はどれか
date: 2026-12-26
domain: site
author: Claude
tasks: [GROWTH-QUEUE-01, BLOG-GROWTH-2026-01, PV-100K-LEVERS-01, DATA-PACK-ROLLOUT-01, INDICATOR-CANDIDATES-01]
---

# 成長施策14工程のうち、既に終わった範囲と残る対象はどれか

12-25 までの施策で記事の全件点検と孤立ページの解消は済んでいる。同じ点検を繰り返さず、残った対象と、点検の後に増えた検索語から着手する。起点は `3df7e1f038`。共有版 `714fedb8af` との差は `git show` で読み、取り込んでいない。

## 工程ごとの残り

|工程|済んだ範囲と根拠|残る対象|
|---|---|---|
|A1|共働き・米ほか優先10例は[12-25の記録](2026-12-25-search-loss-urls.md)で処置済み|28日の表示100以上・平均順位15位以内で、順位帯の平均CTRとの差が大きい100 URL|
|A3|268 URL のうち更新・差し替え・役割分け・照合は公開か維持の判断まで終了|順位の再判定まで本文を維持した28件と、題の観測中4件|
|A2|38本のうち3本は共通の最新年を使用済みで対象外。12-23 と 12-25 に差し替えを公開|12-25 生成の `stale-data-years.json` 187本を表示数で絞り直した分|
|A4|公開1,045本を機械で照合し、33本を差し替え済み|検索語と冒頭の答えの照合。機械検査で要修正なしの677本は意味を読んでいない|
|A5|122組を読み、統合候補9組と製造業3本を特定|本文の比較、差別化、相互リンク。転送は案まで|
|B1|リンクの無い3,067 URL を0、部品の転送リンクを0|公開後に増えたページ、次の比較への候補選び、回帰検査|
|B2|関連記事の並び替えは判定不能で観測終了|関連性の低い候補。URL・端末別の表示とクリック|
|B3・B4|戻る操作、表のキーボード操作、図のずれを修正済み|表のページ送りと地図・表切替の計測、地図の県タイル5個の高さ20px、テーマ・県・市の往復|
|C1|全国745・県内32,787ページを公開済み|100企画の採否。既存の指標と需要から選ぶ|
|C2|24企画は12-25に処置済み。問い57件のうち23件は未執筆|50企画の採否|
|C3|社会・人口統計体系の23項目を公開済み|`INDICATOR-CANDIDATES-01` の未処理候補|
|C4|新商品 DC-03〜06 の登録は12-22に保留、価格は判定まで固定|既存商品との重複を除いた20企画の採否|
|C5|`data/open-data/catalog` に登録済み|未登録の源。特定の市・県だけの源は対象外|

作成中の500本は別の作業場所が持つ。重複の確認だけに `codex/blog500-1225` の骨子一覧 (`batch-01.md`〜`batch-10.md`) を読む。

## 検索語の変化

確定7日の表示は W50 の100,598から W51 の138,335へ増えた。12-12 の1日だけで49,887表示、CTR 1.18%。「地方交付税を最も受け取っている都道府県は？」とその言い換えが、`/ranking/local-allocation-tax-ratio-pref-finance` に23,268表示・103クリックで集まった (88表示から)。同じ話題で `/ranking/local-allocation-tax-prefecture` は11,141表示・53クリック、`/blog/allocation-tax-area` は5,120表示・25クリック。 サイト全体の表示は 12-11 が12,580、12-12 が49,887、12-13 が17,238で、増えたのは1日だけだった。割合のページは A1 で「金額の順位とは異なる」という案内を入れてあり。金額のページと記事は、題か冒頭で首位の道と金額を答えているので変えない。金額の指標の説明を変えると、定義を検査記録に固定している商品 P-04 の作り直しが要る。1日だけの増加なので、続く需要とはみなさない。A5 には、A2 の途中で見つけた `tuna-medical-expense` と `tuna-consumption-quantity-vs-national-medical-expense-per`、`inflation-rate-prefecture-gap` と `cpi-change-regional-pattern` の2組を加える。

- 1日の急増なので、表示の増加を施策の成果にも、続く需要にも数えない。
- 問いは総額の1位を聞いている。最も多く表示されたのは歳入に占める割合のページで、問いと指標が違う。
- 急増のきっかけは確かめていない。

元の数字は `data/gsc/snapshots/2026-W50/`・`2026-W51/` の `daily.csv`、`pages-finalized7d.csv`、`page-queries.csv`。

## 変えないもの

公開・R2 書込み・価格・URL の転送は行わない。観測中のページも直すが、変更前の数値と重なる施策を記録し、単独の効果とは扱わない。

## 統合の結果

A〜Cの14施策はすべて専用の枝 `codex/growth-queue-1226` に入り、公開はしていない。工程ごとの成果SHAと件数は `npm run growth:queue -- status`、詳しい採否は同じ日付の `2026-12-26-growth-*.md` にある。効果はまだ測っていない。

記事の原稿は312本を変えた (すべて `published: false`)。今の本文に対する審査は306本が合格で、うち300本は品質検査も通り公開できる。残る12本は公開しない。

- 分析の裏付けが足りない6本: agriculture-output-climate-or-land、foreign-residents-increase-crime-change、foreign-residents-vacant-housing-municipalities、nursery-waiting-children-fertility-rate、public-assistance-rate-household-types、taxable-income-crime-rate-prefectures
- 審査は合格だが字数の下限に届かない6本: ambulance-calls-increase-aging、births-decline-women-or-rate、income-quintile-savings-and-debt、population-decline-natural-or-migration、prefecture-welfare-expense-growth-by-field、tokyo-area-net-inflow-by-age

審査で繰り返し見つかった「同じ値なのに違う順位」と「図は上位5なのに代替テキストは上位10」は、`figure-count-lint.mjs` として品質検査に入れた。図のデータの順位も86本で同じ値を同じ順位にそろえた。

## 8項目の自動化

|項目|動かすもの|今回足したもの|読む場面|
|---|---|---|---|
|SEOの改善候補|`growth-levers.mjs`、`extract-low-ctr-ranking-pages.mjs`、`npm run growth:queue -- review <週か月>`|未判断のCTR候補など6種類の残り件数を1画面に出す|週次・月次|
|内部リンク|`weekly:audits` の internal-links|公開URL全体の切れ・転送・重複・比較の連なり (`npm run audit:public-urls`) と、関連記事の内訳 (`audit-ranking-related-articles.ts`)|週次|
|データ更新|`weekly:audits` の blog-remediation と estat-year-coverage|公表済みの新しい年がある記事の抽出、図を最新年で取り直す `refresh-chart-year.mjs`|週次|
|記事・図表の監査|`quality-gate.mjs` と blog-remediation|図の年と出典の照合、家計調査と県の会計の対象の断り、図の定義をそろえる `align-figure-definition.mjs`、順位と図の件数の照合 `figure-count-lint.mjs`|記事ごとと週次|
|重複の検出|`npm run gsc:query-overlap`|同じ検索語で重なるページの組|週次|
|新しい指標の発掘|`npm run gsc:unanswered`|検索されているのにページの無い語の一覧|週次|
|効果の測定|`npm run growth:pages` と `npm run effect-verdict`|公開日の翌日から28日を、直していない同じ種類のページと比べる|週次|
|モデル消費の分析|`npm run model-usage:collect`、`model-usage:report`|変更なし。既存のものが動くことを確認した|週次|

2026-12-26 に8項目を実行し、すべて終了コード0だった。定期的な外部実行は足していない。

## 効果の測り方

- 対象のURL、変更前の期間 (2026-11-20〜12-17) と数字は `data/gsc/growth-pages.json` にある。
- 記事の公開日は原稿が git から消えた日を自動で使う。ランキングの題は、本番へ出した日を `rankingReleasedAt` に人が書く。
- 判定は公開日の翌日から28日の数字がそろった週の週次レビューで、`npm run growth:pages` を使う。担当は strategy-advisor、効果のラベルは improvement-triage。
- ランキングの題、関連記事、内部リンク、本文の更新が同じページに重なる。このため施策ごとの単独の効果は分けられない。
