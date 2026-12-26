---
title: バックログ (タスクマスタ)
type: backlog
status: active
updated: 2026-12-15
---

# バックログ (タスクマスタ)

> 分割したカードの旧番号と再現例は `git show 3528bab26:.claude/todo/backlog.md` の同じIDで追跡できる。
> **役割**: 優先度・時期を問わず「未完了タスクの全量」を保持するマスタ。カード構文・タグ語彙の
> 正典は `.claude/rules/todo-standards.md` (doboku-note と統一の v3-unified スキーマ)。
> **完了したカードはセクションごと削除する** (記録は git 履歴。完了サマリを本ファイルに書かない)。
> stats47 では backlog-loop (CI 週次・手動) が処理するため **ID (`### [ID] タイトル`) を必ず付ける**。
> 行削除は gate 証拠が ledger に要る (`.claude/rules/backlog-loop.md`)。

各カードは `### [ID] タスク名` の直下に `タグ:` 行を置く (機械読取り):

```
タグ: [カテゴリ] [種類:X] [実行:X] [検証:cmd] [起票:YYYY-MM-DD] [期日:YYYY-MM-DD] [進行中]
```

## 🔴 高 — 今月中に着手したい

### [QUALITY-BASELINE-EXPIRY-01] 品質検査の例外37件が12月31日で期限切れになり、1月1日から全PRが落ちる
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-25] [期日:2026-12-31] [領域:サイト]

品質検査の例外と猶予が 2026-12-31 で一斉に期限切れになり、2027-01-01 から全ての PR の検査が落ちる。

- **対象** `.claude/config/quality-exceptions.json` 26 件、`.claude/config/quality-warning-baseline.json` 9 件、`.claude/config/money-unit-audit-baseline.json` 2 件。
- **根拠** 3 つの検査 (`check-quality-exceptions.cjs`・`check-quality-warning-ratchet.cjs`・`check-money-unit-audit.cjs`) は、`expiresAt` の日の 23:59:59 UTC を過ぎた記録を誤りにする。
- **最初の一手** 1 件ずつ、もう要らない例外は消し、残すものは理由を確かめて新しい期限を書く。`no-unit-on-pinned-axes` は実測 8 件なので 10 から 8 へ下げられる。
- **完了条件** 期限切れの記録が 0 件で、日付を 2027-01-01 にして 3 つの検査が通る。
- **起票元** content-week の検査 (2026-12-25)
- **観測 (2026-12-26)** 2026-12-26 の調査結果 (書き換えは未着手。3 つの検査は今日の日付では全て合格)。**もう該当が無い (消す)**: backlog-loop-daily.yml の continue-on-error、product-factory の note-channel.test.ts の除外。**件数を下げる**: deploy-workers.yml 3→1、render-test-contract.mts 9→7、no-unit-on-pinned-axes 10→8。**設定の除外行ごと消せる**: category の integration の 2 行 (該当テスト 0 件)、gis の `**/integration.test.ts` (該当 0 件)、web の `**/tests/visual/**` (ディレクトリが無い)。**直せば消せる候補**: middleware-routing.spec.ts の飛ばし (廃止した D1 が前提。200 を必ず求める形に直す)、security-scan.yml の CodeQL (週次と手動だけになり、直近 4 回は成功)。**理由を確かめて期限を延ばす候補**: 残りの continue-on-error、admin の media.spec、responsive-layout、geoshape の実通信テスト、gis の `*.integration.test.ts` (手元の生成物が要る low-elevation も対象)、estat-api の manual-download、Playwright と描画テストの分担、meta-missing 7 件。**未確認**: 警告 9 件のうち no-adoption-criteria・polarity-unassigned・unit-vocab の今の実数 (検査は増加なしで合格)。検査は合計 3 分ほどかかるので背景で回す

### [CONTENT-WEEK-RELEASE-01] コンテンツ拡充の成果 (指標100件・県内ランキング6,420ページ) を R2 と本番へ反映する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-24] [期日:2027-01-21] [領域:データ]

- **対象** 枝 `feat/content-week-1224` (手元だけ・未 push)。指標の定義は新規 99 (公開 97・公開待ち 2)・変更 8、県内ランキング 6,420 ページ、地区人口変化 49 ファイル、調査の説明、市区町村の導線、調査ページの 404 修正。対象キーは `git diff --name-status origin/develop...feat/content-week-1224 -- data/metrics` で出る。
- **前提** PR #1482 が開いている間は develop へ push しない (`npm run release:status`)。develop へ指標を push すると `ingest-new-metrics.yml` が R2 への取り込みを始めるので、push の承認は R2 書き込みの承認を兼ねる。
- **順番** ① PR #1482 の処理 (2026-12-24 マージ済み) ② 最新の develop を取り込み検査 ③ develop へ push し、`ingest-new-metrics.yml` が e-Stat の新しい都道府県の指標を取り込むのを待つ ④ 1 回目のリリース (定義・取り込みの台本・画面) ⑤ `external-metric-ingest` を `source-files`・`furusato-municipalities` で実行 (この workflow は main のコードで動くので、1 回目のリリースより前には動かない) ⑥ `data-refresh` の municipality で市区町村の値を入れ、`sync-snapshots` で一覧を作る ⑦ R2 の値を確かめ、市区町村の台帳を published へ、公開キーの一覧を作り直す ⑧ 2 回目のリリース ⑨ 県内ランキング wave-3 に `releasedAt` を書く。
- **停止条件** 取り込み後の検証 (`verify-external-ingest.mjs`・47 県の行数) が落ちた指標は公開キーに入れない。入る前のページは 410 のままで、空のページは出ない。
- **戻し方** main の反映は該当コミットの revert。R2 は追加したキーだけなので、公開キーの一覧から外せば画面に出ない。
- **公開待ち 2 指標** `influenza-cumulative-reports-per-sentinel` は速報の原本の取得手順が第 44 週の URL に固定、`rural-settlement-hospital-transit-30min-share` は手順書に所要時間の指標が無い。どちらも直すまで isActive: false。
- **完了条件** 公開した全キーが本番で 200 を返し、サイトマップに載り、代表ページの値が原表と一致する。反映から 4 週後に、新しい県内ページの登録数と表示を記録する。
- **変更 (2026-12-24)** オーナーが R2 と本番への反映を承認した。`farm-business-entity-count` は、先に公開された `agricultural-management-entity-count` と同じ表・同じ項目なので取り下げた。
- **観測 (2026-12-24)** 順番の①〜③が済み。`ingest-new-metrics` は 2 束 (50 件・7 件) とも成功し、e-Stat の都道府県 57 件が R2 と公開キーの一覧に入った。1 回目のリリースは PR #1493。残る 40 件のうち外部資料の県別 37 件・ふるさと納税 2 件は ⑤、着工建築物 1 件は ⑥ で値を入れる。
- **観測 (2026-12-24)** PR #1493 を本番へ反映し、57 指標の 200・首位の県と値・県内 6,420 ページの sitemap 掲載を確認した。ふるさと納税 2 件は R2 に入った (run 51543575105)。`source-files` は反映前の検査が 47 県を一律に求め、11 歳の視力 (2021〜2025 年は 43〜46 県だけ公表) で止まった (run 51542136215)。報告が県の数を宣言した年だけ認める形に直し、手元で 38 指標が検査を通った。ワークフローは main のコードを使うので、この修正を main へ入れてから再実行する。デプロイ後の data-refresh (run 51531427187) は、値の無い外部 38 指標が理由で `ranking-values` が落ちた。外部資料が入るまで毎回落ちる。
- **観測 (2026-12-24)** ⑤ の地区人口変化 49 ファイルが R2 に入り、47 県とマニフェストの 200 を確認した (run 51544916040)。市区町村の値は水田・着工建築物・標準財政規模が R2 に入った。残る 8 件 (米 3・居住期間など 4・通勤 1) は、`data-refresh` の municipality が公開済みの指標しか受け付けず止まった (run 51543967661)。外部資料が入ったあと、範囲 all で 8 件を指定して入れる。検査の修正は PR #1495 で main へ出す (オーナー承認済み。リリースは 2 回から 3 回になる)。
- **観測 (2026-12-24)** 外部 38 指標 (run 51556109005) と市区町村の残り 8 件 (run 51557381180) が R2 に入り、`data-refresh` は全工程が成功した。外部 38 指標は全行を原本からの生成値と照合し、直接の表・割合は別コードの計算とも一致した (歯科・診療所の日曜診療、平年値、特定健診の既往歴、米、児童生徒の質問紙は台本内の全国値などの照合だけ)。市区町村 14 件 (731 → 745) と地区人口変化の分析を公開に変え、PR #1496 で出す。無医地区・高校就職・日本語指導の 3 調査は、main で公開済みになった後に `sync-snapshots` の master を流すまで調査ページが 404。
- **観測 (2026-12-24)** PR #1496 を本番へ反映した (デプロイ run 51575952670・調査一覧の作り直し run 51580231158 とも成功)。外部 38 指標・市区町村 14 指標・地区人口変化・4 調査ページは本番で 200、52 指標と地区人口変化はサイトマップ掲載済み。首位の団体と値は R2 と一致し、公開待ち 2 指標は 410 のまま。食料自給率・ふるさと納税・地区人口変化・無医地区の画面も確認した。未実施: 市区町村 14 指標の値を原表と 1 件ずつ照合すること。残り: 2027-01-21 に県内ページ 6,420 件の登録数と表示を記録する (土曜の計測記録から読む)
- **観測 (2026-12-25)** 公開中の市区町村 14 指標を、配信中の値と原表の全行で照合し、不一致は 0 件だった。e-Stat 由来の 11 指標は統計表の公開画面 (dbview) の値、ふるさと納税 2 指標は総務省の Excel と比べた。割合は原表の人数・世帯数から計算し直し、小数 1 桁の丸めの範囲で一致した。製造業の 1 事業所当たり出荷額は、配信中の出荷額と事業所数からの計算だけを確かめ、元の 2 指標は原表と照合していない。原表が 0 人で割合を 0 と計算できる浜通りの町 (例 双葉町 07546) は、配信では値なしになっている。残りは 2027-01-21 の登録数と表示の記録
- **観測 (2026-12-25)** 残っていた保留を 0 にした。e-Stat のファイル提供 751 調査・一般の表・小地域、市区町村の候補 138 件のうち 128 件、国土数値情報 51 件に、理由つきの採否を書いた (`data/estat/table-decisions/decisions.json`・`data/municipalities/catalog/metric-availability.json`・`data/geo/ksj/license-policy.json`)。県別の新しい指標 9 件 (給食費の小・中、中学校の完全給食、Uターン率、70 歳以上の事業主、金融資産、純資産、農業の後継者、農業従事者の 65 歳以上) を定義し、4 件 (ジニ係数 2・住宅負債・農業経営体数) に 2024・2025 年を足した。給食費は 2021 年度まで保護者負担額で定義が違うため 2023・2025 年度だけ。市区町村の平均寿命は `life-expectancy-at-birth-*` で公開済みなので作らない。手元の枝 `content/issue-articles-publish` だけにあり、未 push・R2 未取り込み・本番未反映。
- **次の手 (R2 と本番の承認が要る)** ① develop へ push (`ingest-new-metrics.yml` が e-Stat の 3 件を取り込む。年を足した e-Stat の 3 件は `data-refresh` で更新) ② main へ出した後に `external-metric-ingest` の `source-files` で 6 件を取り込む ③ 市区町村 10 件 (海外からの転入・転出 4、年齢別の転入超過 6) を `data-refresh` の municipality・範囲 all で取り込み、台帳を published にする ④ 本番で 200・首位の値・サイトマップを確かめる。
- **観測 (2026-12-25)** 2026-12-25。R2 に市区町村10指標 (国外転出入4・年齢別の転入超過数6) と e-Stat 新規3指標を取り込み、e-Stat の統計表と全行照合して違い0件。1回目のリリースは PR #1503。残りはファイル由来7指標とジニ係数2件・住宅負債の取り込み、2回目のリリース
- **観測 (2026-12-25)** 1 回目のリリース PR #1503 を反映し、新規 13 ページの 200・値・サイトマップを確認した。デプロイ run 51768199889 は `sole-proprietor-aged-70-plus-rate` の共有用画像の 404 でスモークが落ち、後続の取り込みが飛ばされた。原因は、一覧の同期の画像生成が上限 50 件を作り直し待ち (約 5,200 件) の名前順で埋めること。未公開で画像の無いキーを先に選ぶよう `sync-ranking-keys.yml` を直した。更新 3 件は手動の data-refresh (51771913684)、ファイル由来 7 件は sync-snapshots (51772922244・51775623857) で入れ、全行が原表と一致した。途中、`agricultural-management-entity-count` の item.json だけが 2025 年へ先に進み、ページが約 1 時間 500 になった。公開中の指標の app/stats を更新したら、別の取り込みを挟まず ranking-values まで続けて流す。
- **観測 (2026-12-25)** 新規 3 件の AI 解説 (個人事業主の高齢化・金融資産・純資産) を R2 へ公開した (run 51779191638)。ファイル由来の新規 6 件は公開キーの一覧と共有用画像がそろい、2 回目のリリースで公開する。残りは反映後の本番確認と、旅行消費額 2018〜2025 年の取り込み。
- **観測 (2026-12-25)** 2 回目のリリース PR #1504 (main a3300c9474) をデプロイした (run 51783669374 成功、最後のスモークも合格)。新規 6 ページと更新 4 件・前回の 3 件の計 13 ページで、200・最新年・1 位の県と値・サイトマップ・og:image を本番で確認し、R2 の値は原表と全行一致した。AI 解説 3 件も本番に出た。未完は、社会・人口統計体系の都道府県の細分 891 件 (`data/estat/expansion-queue.json` の candidate) と市区町村の保留 159 件の最終判定、公開待ち 2 指標、未執筆の問い 23 件。2027-01-21 に県内ページの登録数と表示を記録する。
- **観測 (2026-12-25)** 2026-12-25 訂正: 前回『県の細分891件の最終判定が未完』と書いたのは誤り。区分は台帳に付いており、未確定だったのは83件。891件は23件を指標として定義し、868件は収録終了643・重複77・統合71・対象外58・詳細票の写し19 に分けた。市区町村の194項目は統合37・対象外157。未判定・保留は0。定義は手元のコミットだけで、R2 取り込みと公開は未実施 (オーナーの承認待ち)
- **観測 (2026-12-25)** 2026-12-25 公開中の保育所等の指標 (nursery-facility-count・nursery-enrolled-children・public-nursery-facility-count・public-nursery-enrolled-children) は、2023年に幼保連携型認定こども園が集計から外れたことを注記していない。推移が実態の急減に見えるので、注記か系列の区切りを足す。根拠: https://www.mhlw.go.jp/toukei/saikin/hw/fukushi/23/dl/kekka-kihonhyou01.pdf (30,358 − 6,479 = 23,879 → 23,726)
- **観測 (2026-12-26)** 2026-12-26 社会・人口統計体系の23項目を PR #1507 (main 80259c18c6) で公開した。デプロイ run 51874076069 とスモーク run 51876677679 は成功。新規11ページと県の値を足した2ページ・粗死亡率は 200、内訳11件は元のページの見方へ 301、R2 の配信値24指標は正本と全件一致、サイトマップ・共有用画像も確認済み。残りは解説の無い・古いランキング22件 (npm run release:status) と、公開中の保育所等4指標の2023年の注記
- **観測 (2026-12-26)** 2026-12-26 訂正: PR #1507 の新規ページは 11 ではなく 10。このセッションは閉じるので、残りはここと BLOG-GROWTH-2026-01 を正本にする: 公開待ち 2 指標、未執筆の問い 23 件、解説の無い・古いランキング 22 件、保育所等 4 指標の注記、2027-01-21 に県内ページ 6,420 件の登録数と表示、2027-01-22 に新記事の効果を観測

### [BLOG-SAFE-DRIVING-REWRITE-01] 交通事故の記事 (5つの特徴) の、データと合わない主張を直して書き直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-22] [期日:2027-01-31] [領域:サイト]

- **症状** 公開中の記事 `safe-driving-5-features` (事故が少ない県に共通する5つの特徴) の主張がデータと合わない。特徴⑤は車両保険の普及率 (`private-auto-insurance-penetration-rate-vehicle`) を任意保険全体として論じ、「普及率が高い県ほど事故が少ない」と書くが相関は+0.18。特徴①の市町村道舗装率も+0.14で傾向が無い。特徴③は県もデータも無い。図の見出し2枚に内部キーが出る。
- **根拠** blog-critic の審査 (2026-12-22、BLOCK 7・MAJOR 5)。`data/blog/critic-findings/2026-12-22.jsonl` の slug `safe-driving-5-features`。
- **直し方** 題を件数と致死率の関係に変え、件数×致死率の散布図、高齢化率、道路密度の3点に絞って書き直す。年の更新だけの差し替えはしない。
- **完了条件** 車両保険と舗装率の主張が本文・図・description から消え、blog-critic が PASS し、公開版が差し替わっている。
- **起票元** blog-critic

### [UNMARRIED-RATIO-DENOMINATOR-01] 未婚者割合のランキングで、2015年以降の大都市の値が公式値より低い原因を直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-22] [期日:2027-01-31] [領域:サイト]

- **症状** 公開中のランキング `unmarried-ratio-{male,female}-*` (社会・人口統計体系 #A0410402〜) は、2015年・2020年の大都市の値が公式値より低い。30〜34歳男性の東京都は、2010年まで1位、2015年は42.5％で40位、2020年は39.9％で46位。社人研の表12-36では2020年の東京都は58.8％で1位。25〜29歳男性の東京都も2010年の8位から2020年の47位へ落ちる。
- **再現** `curl -s https://storage.stats47.jp/app/ranking/unmarried-ratio-male-30-34/values.json` の2005〜2020年の東京都の順位と、https://www.ipss.go.jp/syoushika/tohkei/Data/Popular2025/T12-36.files/sheet001.htm を比べる (2026-12-22 確認)。
- **[仮説]** 分母に配偶関係の不詳が残り、不詳の多い都市部が低く出ている。検証: e-Stat 国勢調査の配偶関係 (不詳補完値) から同じ年齢の割合を計算し、社人研の値と一致するかを見る。検証期日 2027-01-15。一致しなければ、社会・人口統計体系の算式を「統計でみる都道府県のすがた」の指標計算式で確かめる。
- **影響** ランキング10本と、テーマ aging-society、記事 `unmarried-rate-40years-crisis`・`beef-unmarried-ratio`・`marriage-unmarried-crisis`・`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`、相関の一覧。
- **実行順** ① 算式を確かめる ② 不詳を除いた値 (補完値) に入れ替えるか、2015年以降の都市部の値の読み方を注記するかを決める ③ 影響する記事とテーマの文を直す。
- **完了条件** 2020年の30〜34歳男性の上位と東京都の値が社人研の表と一致するか、一致しない理由がランキングの注記にあり、上の記事4本の順位の記述が新しい値と合っている。
- **起票元** blog-critic
- **観測 (2026-12-22)** 2026-12-22: 原因を確定し、定義を直した (未リリース)。社会・人口統計体系の算式は未婚人口÷人口総数で、分母に配偶関係の不詳が残る。同じ算式の20〜24歳の2本を含む12本を、2010年以前は不詳を除く実数の比、2015・2020・2025年は国勢調査の不詳補完値 (0004019366・0004031931・0004066272) に替えた。照合: 2015年と2020年の最初の公表値は社人研の表12-36 (男30〜34歳・女25〜29歳) と47都道府県で差0.0、1990・2010年は0.11ポイント以内。2020年は2025年と比べられる遡及集計を使うので、社人研の値と男30〜34歳で最大0.6ポイント、女25〜29歳で最大1.2ポイント違い、注記に書いた。東京都の男30〜34歳は2020年58.9％・2025年60.3％で1位。
- **観測 (2026-12-22)** 2026-12-22 残り (リリース後): ① deploy-workers の ingest-changed-metrics が12本の値を入れ替えたことを確かめる ② 記事3本を新しい値で書き直す。unmarried-rate-40years-crisis は『2005年から頭打ち』『大都市のほうが低い』という結論ごと誤り (正しくは2025年まで上昇、東京都が1位)。beef-unmarried-ratio と beef-consumption-quantity-vs-unmarried-ratio-male-45-49 は相関が−0.71から−0.41 (2020年)・−0.47 (2025年) に弱まり、順位も変わる。marriage-unmarried-crisis は15歳以上の別の指標なので影響なし ③ 12本の AI 解説と、相関の一覧を作り直す。
- **観測 (2026-12-22)** 2026-12-22: 離別者割合 (divorced-ratio-*) 4本と死別者割合 (widowed-ratio-*-60plus) 2本も同じ算式で、分母に不詳が残る。東京都の順位は2005年から2020年まで47位のままで、値への影響の大きさは未確認。
- **観測 (2026-12-23)** 2026-12-23 本番へ反映 (PR #1481・deploy run 51194575591・取り込み run 51198806800)。app/stats の値は 2025 年まで入ったが、app/ranking の values.json より先に item.json が 2025 年になり、作り直しが終わるまで 10 ページが 500 になった (load-ranking-page-model.ts の公表年の値なしの例外)。次: 年を増やす取り込みでは values を item より先に書く。あわせて人口の比較ページが旧パラメータから指標を引けず 500 になり、fetchEstatData の MOVED_RECIPES で直した
- **観測 (2026-12-23)** 2026-12-23 取り込みの書き込み順を直した (develop)。run.sh は ranking-values と ranking-normalized-values を ranking-items より前に作り、diff-push-r2 は app/ranking の item.json を最後に送る。相関の一覧は 02:21Z に作り直し済み。残り: 記事3本と12本の解説。解説は2020年の古い値のまま
- **観測 (2026-12-25)** TRAFFIC-3D-01 A2: unmarried-rate-40years-crisis・beef-unmarried-ratio を現行値で書き直した (635b1fecd8、審査待ち・非公開)。beef-consumption-quantity-vs-unmarried-ratio-male-45-49 は古い値のまま公開中で、統合の転送か訂正が要る

### [BLOG-GROWTH-2026-01] 審査済み原稿の公開・年の更新・新しい記事・解説・統合を、フェーズに分けて1月末までに進める
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-12-22] [期日:2027-01-31] [領域:サイト]

- **担当工程** [M] `blog-editor` 図をすべて取り直せる24本を最新年に直し、審査まで通す。
- **根拠** 洗い出しと採否は [12-22 の分析](../../data/reviews/analyses/2026-12-22-growth-inventory.md)。作業場所は worktree `stats47-wt/growth-2026` (branch `feat/growth-blog-refresh`)。
- **ゴール (2027-01-31)** ① 表示100以上で図の年が古い記事を38→0 ② 送り箱の審査済み原稿の滞留0 ③ 論点に答える新しい記事20本、うち地図と統計の掛け合わせ5本を審査 PASS ④ 需要の大きいカテゴリのランキング解説を追加 ⑤ 重複122組の採否を記録。クリックの目標値は根拠が無いので置かず、公開28日後の比較で読む。
- **実行順** P0 審査済み17本の公開 (承認) → P1 年の更新38本 (24本は headless、14本は手作業の図を先に直す) → P2 新しい記事 (値のそろう論点44件から15本、地図5本) → P3 ランキング解説 (家計・教育・人口、200件ずつ) → P4 重複の統合案と県ページの短縮 → P5 28日後の判定。
- **分業** 取得・図・照合はスクリプト。本文は headless の Sonnet low。公開前の審査は blog-critic (Sonnet high)、表示の上位30だけ Opus。地図の計算は geo-analysis-curator の1体。Agent を1記事に1体ずつ起動しない。1回の束は25本まで。
- **停止条件** コアアップデート中は題名とURLを広く変えない。解説は2027-01-06〜08の先行分の判定が悪化なら止める。headless の PASS だけで公開しない。公開・push・R2 反映はオーナーの承認後。
- **完了条件** ゴールの①〜⑤を件数で確かめ、公開した束ごとに28日後の観測を improvements に置く。

段内の掲載順は週次計画の参照順。上限10件。今月の重点は monthly.md、日々の着手は `npm run backlog:next` で全体から選ぶ。
- **観測 (2026-12-22)** 2026-12-22 オーナー決定: 審査済み17本は全部公開する。ただし公開とデプロイは、P1〜P4 を終えてから1回にまとめる (12-23 のデプロイはしない)。17本は published: true で feat/growth-blog-refresh にコミット済み (de4b7e0f0)・未 push。新規の記事を先に R2 へ出すと、/blog の一覧は載せるのに middleware の isKnownPublished が次のデプロイまで 410 を返すので、push は一括デプロイの直前に行う
- **観測 (2026-12-22)** 2026-12-22 P4: 重複122組は統合候補9組 (12-22 の分析に一覧)。転送はコアアップデート終了後に本文を読んでから。県ページは市区町村ランキングの561本のリンク一覧を畳む (本番の東京都・幅375で全高43,928pxのうち24,759px)。推移の図2つと数値タイルを減らす案 (branch feat/growth-area の 434221a94) は、全高の約1.5%しか縮まずランキングへのリンクが約25本減るので見送り。残り: 東京都の本番HTML 2.23MB のうち1.24MB が RSC のデータで、className の文字列だけで約0.5MB。リンク行の共通クラスを短くすると全ページに効くが未着手
- **観測 (2026-12-22)** 2026-12-22 P1: 38本のうち農業・図書館・民生費の3本は、組み合わせる指標の共通の最新年を既に使っているので対象外。stale-data-years.json は片方の指標だけが新しい記事も古いと数える。残り115本に着手するときは共通の最新年で判定する
- **観測 (2026-12-22)** 2026-12-22 公開前の審査 (blog-critic) で見つけた課題: (1) 指標 hobby-participation-rate-reading の定義に「10歳以上・マンガを除く」が無い (e-Stat 0003456573 の項目名は「趣味としての読書（マンガを除く）」) (2) 県民所得・課税対象所得の記事で図は万円・本文は千円になり、quality-gate は通る。3本は本文を直すが、図と本文の単位の食い違いを止める検査は無い
- **観測 (2026-12-22)** 2026-12-22 公開前の審査で見つけた課題: 記事の図は大きい値を「17.0万g」のように小数第1位の万単位へ丸めるため、生鮮野菜の図では1位と2位が同じ表示になる。本文は g・円で書くので単位もそろわない。図の側で桁を増やすか元の単位で描くかを決める
- **観測 (2026-12-22)** 2026-12-22 P1: food-consumption-prefecture-battle は1文に複数の品目の順位が入り、照合の食い違いが24件残って自動では直らない。今回の公開から外し、公開版は2024年までの値のまま。図は2025年の値で作り直せることを確認済みなので、次に着手するときは品目ごとに節を分けて書き直す。家計調査の品目の範囲 (鉄道運賃は定期代を除く、他の生鮮肉はもつ・タンを含む、食パンはロールパンを含む) が指標の note に無く、本文の誤りのもとになっている
- **観測 (2026-12-22)** 2026-12-22 製造業の3本 (manufacturing-aichi-dominance / manufacturing-productivity / manufacturing-labor-productivity-pref) は内容が重なり、大分県の1人当たり出荷額が 8,547万円 (2023年の公式指標) と 8,738万円 (2024年の計算値) の2通りで出る。統合候補に加える。着工新設住宅比率 (new-housing-construction-ratio) は分母の説明が指標の定義に無い
- **観測 (2026-12-22)** 2026-12-22 公開後にやること: 問いから書いた14本を data/content/issue-links.json に answers で足す (公開してページの台帳に載る前に足すと check-datasets が参照切れで落ちる)。対応は topic-queue.json の topicKey が issue- で始まる行の evidence.issue と published_slug。足すと型は論文型に変わる。問い L03 (老後に車なしで暮らせる町) の答えは今 geo:population-public-facility-access (役場・集会所への距離) で、公開後に blog:geo-car-free-elderly へ替えるかを決める
- **観測 (2026-12-23)** 2026-12-23 オーナーの指示 (他セッションの変更も含めてすべて反映) で、記事67本 (新規34・更新33) を blog-auto-publish run 51179585023、解説195件を publish-ai-content の6回の run で R2 へ公開した (送り箱の残り0)。1回目の run 51175051706 は household-income-tokyo-okinawa の見出しが長く画像生成で停止し、短い見出しを足してやり直した。新規の URL は main のデプロイ後に開く。残り: issue-links への14本の追加・28日観測の登録・P4・P5
- **観測 (2026-12-23)** 2026-12-23 問いから書いた14本を issue-links.json に answers で足した (導出できる根拠9件は外した)。問い L03 の答えを blog:geo-car-free-elderly へ替えるかは未決
- **観測 (2026-12-25)** 問い57件のうち33件の原稿を書き、審査 PASS・背景画像・公開直前の検査まで合格 (published: false の下書き)。24件は値が足りないなどの理由で書いていない (12-22 の分析に理由と書ける条件)。公開はオーナーの承認後で、1束25本の上限に合わせて2束に分ける。公開後に issue-links.json へ answers を足す。D03 の既存記事 gender-wage-gap-ranking は非公開だったので未回答のまま残し、新しく書く。
- **観測 (2026-12-25)** 33本を25本と8本に分けて R2 へ公開し、一覧への掲載と記事本文・図の配信 200 を確認 (公開の run 51678442703・51682588180)。問い19件を answers で結んだ。残る14本は県の比較で問いの一部にしか答えないので結ばない。記事ページは次の main デプロイで開く。28日後の観測は 2027-01-22。D03 は未着手。
- **観測 (2026-12-25)** PR #1498 をマージし本番へ反映 (デプロイ run 51692410235 成功)。33本とも本番で 200・図あり・正規URL一致・noindex なし・サイトマップ掲載・OGP画像 200 を確認。
- **観測 (2026-12-25)** D03 (男女の賃金差) の下書きを作成: employment-location-quotient-manufacturing-vs-gender-wage。審査 PASS・背景画像・公開直前の検査まで合格 (published: false)。公開はオーナーの承認待ち。公開後に issue:D03 へ answers を足す。
- **観測 (2026-12-25)** D03 の記事を R2 へ公開 (run 51702803142)。本文・図4枚・画像の配信 200 を確認し、issue:D03 へ answers を結んだ。記事ページは次の main デプロイで開く。
- **観測 (2026-12-25)** PR #1499 をマージし本番へ反映 (デプロイ run 51707797684 成功)。D03 の記事が本番で 200・図あり・サイトマップ掲載。これで問い57件のうち34件の記事が公開済み、残り23件は分析記録に書ける条件を記載。
- **観測 (2026-12-25)** TRAFFIC-3D-01 / P0 12/25〜27。全1,011記事と県表5,253件の鮮度・定義・図・類似性を再点検。提案§3の6分野×4型を既存稿・先行下書き33本と突合し全24案を新規・加筆・統合・理由付き保留に分類、可能な稿を審査まで進める。中学生数は TRAFFIC-SCHOOL-01 に一本化。#1481は効果台帳の新規29・更新38を採用。
- **観測 (2026-12-25)** TRAFFIC-3D-01 A2/A4: 記事1,045/1,045本に処置を付けた (差し替え稿33・機械検査だけで要修正なし677・図の年が古い122 ほか)。24企画は新規8・加筆1・統合10・保留5。原稿41本は published: false、機械検査41/41 blocker 0。審査は執筆者と別の担当で実施中
- **観測 (2026-12-25)** 2026-12-25 新しい記事 8 本の背景を作り、目で確かめた (95fea6e16e)。共通の指示文のままだと、学校と財政の題 4 本で食べ物など題と関係の薄い絵が出た。題材を名指しした 3 本は apps/web/scripts/lib/blog-fullbleed-background.ts に記録した
- **観測 (2026-12-25)** 2026-12-25 .claude/scripts/blog/rerender-scatter-canonical.mts が統計表 0003448099 を 2020 年と固定している。中身は 2019 年実績なので、半導体の記事 (semiconductor-electronics-regional-map) の図を再描画すると年の誤りが戻る
- **観測 (2026-12-25)** 2026-12-25 上の年の固定は直した (分子・分母とも 2019 年)
- **観測 (2026-12-25)** 2026-12-25 公開中の overnight-guests-inbound-recovery は、値が従業者数10人以上の施設だけだと本文に書いていない (指標の説明にはある。全施設の公表値は 2024 年 約 6.59 億人泊で、記事の 5.4 億と違う)。contents/blog にある以前からの差し替え稿にも記載が無い。審査のときに対象の範囲を冒頭に足す
- **観測 (2026-12-25)** 2026-12-25 公開中の long-commute-telework-potential が単位「普通世帯千世帯対」を%と取り違え、10 倍の値 (埼玉 38%。正しくは 3.8%) を載せている。差し替え稿を作成中。同じ取り違えを公開記事 1,070 本で調べ、ほかに見つからなかった (20 本は取得できず未確認)

### [DATA-SALES-YEAREND-2026-01] データ販売の年内の残り 11 件を 12/31 までに終える
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-12-22] [期日:2026-12-31] [領域:商品] [待ち:承認] [待ち:ログイン]

- **範囲 (2026-12-22 オーナー方針「stats47のデータ販売と地図は年内に全てやりきる」)** データ販売でいま計画にあるものだけ。新しい商品 (DC-03〜06 の登録など) は 12-22 に保留と決定済みで、足すならオーナーに確かめる。各行は「何を・終わりの条件」で、詳細は子カード。2026-12-22 時点のカードから作った一覧で、データ商品のセッションが commit していない判断は入っていない (見つけたら行を直す)。
- **1. 地図の境界の差し替え (13 商品)** DATA-PACK-BUNDLE-01。_boundary を作り直し、P 系 13 件の地図を新しい境界で作り直して中身を照合する。終わりの条件: 13 件の地図が新境界で、照合の記録がある。
- **2. Office・QGIS の実機確認** DATA-PACK-BUNDLE-01・PRODUCT-PACK-CONTENT-MISMATCH-01。終わりの条件: 差し替える 13 件と MUNI を Excel 365 (Windows / Mac)・PowerPoint・QGIS で開いた結果が記録されている。オーナーの作業。
- **3. note の添付の差し替え (13 本)** DATA-PACK-BUNDLE-01。1 日 10 回までなので 2〜3 日に分ける。終わりの条件: 13 本の添付が新しい中身で、articles.json・無料部分の説明・price-history.json が同じ差分で直っている。オーナーのログインが要る。
- **4. 添付の SOURCES・LICENSE と本文の許諾範囲** PRODUCT-PACK-CONTENT-MISMATCH-01。終わりの条件: 販売中の添付の SOURCES・LICENSE が今の生成と一致し、note の本文の許諾範囲が「1 法人」で、MUNI の受託用途を訴求していない。
- **5. LP・note の改善原稿の公開 (14 商品)** DATA-PACK-ROLLOUT-01 の PHASE 5・7。終わりの条件: 14 件それぞれに公開したか見送ったかと理由がある。公開はオーナーの承認が要る。
- **6. 購入者としての受け取りの確認** DATA-PACK-ROLLOUT-01。終わりの条件: 1 商品を実際に買い、添付が受け取れて開けることを記録する。オーナーの購入が要る。
- **7. 全件検収の締め (PHASE 10)** DATA-PACK-ROLLOUT-01。終わりの条件: `npm run products:rollout -- --check` 合格で、全商品 × 工程に未掲載・理由のない除外・実行できる未着手が 0。承認待ち・観測待ちは完了にせず理由と再開条件を残す。
- **8. 商品 LP の作成例の一致** PRODUCT-LP-SHOWCASE-01。終わりの条件: 14 件の note 確認と公開 LP の作成例が一致し、本番画像が表示され、`generate-product-storefront.ts --check` が通る。
- **9. note 本文の UTM** PRODUCT-REFERRAL-MEASURE-01。終わりの条件: EXP-013 の対象記事の本文リンクに UTM が付いていることを公開 API の本文で確かめた。直すならオーナーのログインが要る。PRODUCT-REFERRAL-OBS-01 の判定日 12/26 に結果を記録する。
- **10. ダウンロードの計測の確認** PRODUCT-FUNNEL-DEPLOY-01。終わりの条件: 12/26 の土曜の取得で `file-downloads.csv` に kml / geojson の行があり、4 週の計測の開始日が improvements に記録されている。
- **11. 年内のリリース** feat/data-pack-launch の変更 (架空列の実データ化・MUNI の業種構成など) を、地図の修復と同じ develop→main の 1 回で本番に出し、商品ページと作成例を本番で確かめる。
- **年内に終わらないもの (理由つき)** PRICE-DATA-PACK-REVIEW-01 (閲覧の累計 300 回か 1 件の販売を待つ。期日 2027-06-30)。DATA-PACK-CLASSIFY-01 の横断パックの登録 (2027-01-05 のレビュー)。FUNNEL-CTA-01 (非表示を維持。購入者像の整理が再開条件)。MUNI-PEER-DATASET-01 (再開条件の販売 1 件を満たさない)。KNOWHOW-SUBSIDY-EVIDENCE-01 と CITATION-KIT-01 はメンバーシップ・引用キットの話で、データ販売の範囲に入れない。
- **停止・完了条件** 12/31 に 1〜11 がそれぞれ終わりの条件を満たすか、満たさない行に理由と次の再開条件がある。オーナーの作業 (2・3・5・6・9) は結果か、待ちであることを記録する。
- **似たカードとの違い** 地図ではなくデータ商品 (DATA-PACK-*・PRODUCT-*) の年内の残りで、子カードも担当も別
- **観測 (2026-12-22)** 2026-12-22 オーナー決定 (会話で「Web版は使わない」): Mac に Excel・PowerPoint が無く、Microsoft 365 の Web 版も使わない。行 2 の Excel・PowerPoint は実機での確認なしとして記録し、商品の説明でも未確認と書く。QGIS 4.4.0 は Mac に導入済み (/Applications/QGIS-final-4_4_0.app、qgis.org の公式配布) で、地図の確認に使える。内部ブラウザの note はログイン済み。行 1・4・7・8 はデータ商品のセッションが進める (オーナーが直接伝える)
- **観測 (2026-12-22)** 2026-12-22 (develop 2b68af1c6。詳細は同じ commit の子カード) 1 は終わり: 13 件の地図を新境界で作り直し、照合の記録あり (v5-20261222-boundary-r2)。7 は終わり: products:rollout --check 合格・技術的な未完了 0・記録と実体の SHA が全件一致 (承認待ち・観測待ちは理由つきで残る)。4 は候補まで: 添付の SOURCES・LICENSE と P-06・P-07 の PDF を直した。残りは 3 の差し替えと、note 本文で旧い許諾範囲のままの P-06・P-07 の 2 本。8 はサイト側まで: 商品ページ 14 件は一致・画像 59 枚も一致。note 14 本の無料部分に作成例が入っていないので 5 の公開待ち。2 は QGIS だけ機械で確認済み (MUNI の候補)、Excel・PowerPoint は未確認

### [GEO-YEAREND-2026-01] 地図の修復と配布の年内の残り 12 件を 12/31 までに終える
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-22] [期日:2026-12-31] [領域:サイト] [待ち:承認] [待ち:ログイン]

- **範囲 (2026-12-22 オーナー方針「stats47のデータ販売と地図は年内に全てやりきる」)** 地図の修復と配布で、いま計画にあるものだけ。新しい地図・機能を足すときはオーナーに確かめる。データ販売の一覧はデータ商品のセッションが別のカードに書く。各行は「何を・終わりの条件」で、詳細は子カードに置く。
- **1. A51・A53 の地図の表示** R2 の区画一覧 (`app/geo/datasets/<ID>/item.json`) を版 25 で作り直し、本番の両ページで地図が描かれる (文字だけの確認では終わりにしない)。
- **2. 形が壊れた 5 種類 (A24・N07・N02・A31b・A19)** GIS-POLYGON-RINGS-01。原典の不良か変換の不良かを種類ごとに記録し、変換の不良は直して照合が合ったものだけ配信と KML に戻す。
- **3. 照合待ちの 1,566 ファイル** 全件を原典と照合し、合ったものだけ R2 にあり、合わないものは理由が台帳にある。
- **4. 1km メッシュの東京以外 46 県** 47 県とも生成・照合・配信され、本番で表示できる。
- **5. A03 首都圏の不一致** CPU の違い (x64 / arm64) かどうかの原因を記録し、直すか、公開対象から外した理由を台帳に書く。
- **6. KML の配布範囲** GEO-KML-SCOPE-01。1 地物が 1MB を超える 5 種類 (A22・A09・A18・A23・A38)・L03-a・長い路線 (S10a・S05-d) を、配布するか Web 限定かの判定と理由を台帳に書く。
- **7. 原典の利用条件** GEO-KML-RIGHTS-01 (期日 12/28)。全件に Web・無料ファイル・会員教材ごとの判定と根拠がある。
- **8. 公開後の全件巡回** GEO-DATASET-CRAWL-01。リリース後に全 URL の表示と計測を記録する (200 だけで終わりにしない)。
- **9. GIS を探す画面の一覧と 3 図** GEO-LAYERS-CATALOG-01。通常の URL で一覧と 3 図が出て、エラー文を公開後の検査で拾える。
- **10. 年のスライダーの無名入力** GEO-YEAR-INPUT-01。当該 3 画面で指摘 0。
- **11. A53 北海道 79 ファイルのスマホ表示** 390px 幅で表示の重さを測り、問題があれば分割か案内を入れる。
- **12. 年内のリリース** 1〜5 と 9〜10 の修復を develop→main の 1 回にまとめ、デプロイの成功と本番の地図の描画を確かめる。
- **オーナーの判断・操作が要るもの** (a) R2 に残る A51・A53 の版 24 の削除 (12/29 に承認を取る。取り消せない)。(b) KML をマイマップに取り込みスマホで共有範囲を確かめる (GEO-KML-DEVICE-01。Google のログインが要る)。(c) 災害系の地図は 12-22 に「閲覧のみ」のままと決定済み。KML 配布に変えるならオーナーの判断。
- **停止・完了条件** 12/31 に 1〜12 がそれぞれ終わりの条件を満たすか、満たさない行に理由と次の再開条件がある。オーナー判断の (a)(b) は判断の結果か、待ちであることを記録する。
- **観測 (2026-12-22)** 2026-12-22 オーナー承認 (会話で「12/29に削除して」): R2 に残る A51・A53 の版 24 のファイルを 2026-12-29 に削除する。削除の前に、版 25 の表示用ファイル・区画一覧が本番で描画されていること (行 1) と削除対象が版 24 だけであることを一覧で確かめ、dry-run の差分を記録してから消す。行 1 が終わっていなければ削除を延ばす
- **観測 (2026-12-22)** 2026-12-22 まとめての本番反映の担当を、親のセッションから地図のセッションへ移した。地図の修復が区切りまで来たら、develop に入っているデータ商品の変更と合わせて develop→main を 1 回で出し (OWNER_APPROVED_RELEASE=1)、本番で A51・A53 の地図が描かれるところまで確かめる。backlog.md の未コミットのカード GEO-YEAREND-2026-01・DATA-SALES-YEAREND-2026-01 もその前にコミットする
- **観測 (2026-12-22)** 12/22 13:50 JST 行1は終わり: A51・A53 は区画一覧が版25になる (08:45 JST) 前の「準備中」のHTMLが本番のエッジに残っていた (cf-cache-status HIT・age 26505秒、クエリ付きは正常)。purge-cdn run 50975401300 で2URLだけ消し、通常URLで --production --render が両方とも描画確認。再発防止に、代わりの表示を描いたHTMLは共有キャッシュへ入れない修正 (1c7b1163d)。行3: 前の配信 run 50912031279 は APPLY=false の試行だけで R2 へは未書込だった。同じ入力で apply を起動 (run 50975395840)。行11は終わり: 本番 A53 北海道79ファイルを390px・CPU4倍制限で実測、初期は1区画1.9MB・初回描画2.9〜3.4秒、最大5.6MBの区画 (70,272地物) は2.4秒、エラー0。分割は不要
- **観測 (2026-12-22)** 12/22 行12のリリースを実施: PR 1475 を main dfb537e5b へマージ、deploy run 50982289678 成功、本番50/50描画確認。行1〜6と8〜12は終わりの条件を満たした。行7は A31a の北海道以外の管理者別条件が未確認で、該当1,756件は公開保留のまま (GEO-KML-RIGHTS-01)
- **観測 (2026-12-22)** 12/22 版24の整理 (12/29・承認済み) は自動実行を設定していない。担当は12/29に地図のセッションを開いた担当。対象は配信用 R2 の gis/mlit-ksj/A51/24/ と gis/mlit-ksj/A53/24/、および commit 6092283a9 の1つ前の pages.json にある A51・A53 の表示用ファイル。既存の r2-maintenance.yml は r2-retention.ts の RETENTION_TARGETS にある場所しか消せないので、当日に対象を足し、dry-run の一覧が版24だけであること・版25の本番描画・旧版への参照なしを確かめてから実行する
- **観測 (2026-12-22)** 12/22 訂正: 版24の表示用ファイルのうち A51 の1件は版25と中身が同じで本番が使用中なので消さない。CI の試行 (r2-maintenance run 50988941988) で実物を一覧化し、対象を71件・61,415,170 bytes (A51 原典19・A53 原典47・A53 表示用5) に固定した (geo.ksj-superseded-v24-retention)。12/29 (JST) より前の --apply はコードが止め、キー・容量・ETag が1件でも違えば消さない。当日の手順: 版25の本番描画を geo:rollout --production --render --id=A51 / A53 で確認 → r2-maintenance を mode=retention-prefixes target=superseded-ksj-a51-a53-v24-20261229 dry_run=true → 71件一致を確認 → 同じ入力で dry_run=false
- **観測 (2026-12-22)** 12/22 行7は終わり: A31a の全国 1,814/1,815 区画を閲覧のみで R2 へ配信し照合済み (apply run 51000201760)。残る1件 (07_20) は公式 ZIP の破損で、国交省が差し替えたら同じ手順で足す。画面に出るのは次のリリース。オーナーが会話で「明日のリリースで本番に反映して」と承認 (12/23・1回)。版24の削除は 12/29 10:30 JST に予約済み (stats47-geo-v24-delete-once-20261229)
- **観測 (2026-12-22)** 12/22 訂正: 行7の残り1件 (A31a 07_20 福島県のその他の河川) も配信した。壊れていたのは公式の GeoJSON 版だけで、同じ版のシェープ形式 (A31a-24_07_20_SHP.zip) は正常。旧ファイルと 8,993 地物の並び・属性が一致し、河川名の文字化けも直した。CI 試行 run 51009893146・配信 run 51012053123 成功、R2 照合 ok=1815 missing=0 mismatch=0、手元390px幅で描画確認。国交省の差し替え待ちは不要。本番反映は 12/23 11:00 JST に予約済み (stats47-release-a31a-once-20261223)
- **観測 (2026-12-23)** 12/22 地図の本番反映は完了。オーナーの指示で 12/23 の予約をやめ、12/22 中に出した。PR #1477 (検査済みの develop b208a745c に固定した枝 release/2026-12-22-a31a。同じ頃に develop へ入ったデータ拡充を含めないため、先に作った #1476 は閉じた)、main 97f2356bd、deploy run 51035829706 success、Post-Deploy Smoke run 51042307611 success。本番確認: /geo/datasets/A31a に 1815 配布ファイルと福島県・その他の河川の区画名が出る。geo:rollout --production --render は 50 件すべて描画確認・failed 0。行72 の「残る1件 (07_20)」は公式の GeoJSON 版だけの破損で、同じ版のシェープ形式から作って追加済み。予約 stats47-release-a31a-once-20261223 は無効化した。後続の指標の反映 (PR #1480・main 36b91c6cc) の後も A31a の描画を確認。残り: 版24 の 71 件の削除は 12/29 10:30 JST の予約 (stats47-geo-v24-delete-once-20261229) のまま未実行。iPhone 実機と Google マップアプリの確認は GEO-KML-DEVICE-01
- **観測 (2026-12-22)** 2026-12-22 GIS 記事の集計中に見つけた 2 件。(1) バス停留所 P11-22 は喜界町・久米島町など 98 市区町村で域内の停留所が 0 件。バスが無いのか収録漏れかを原典から区別できないので、P11 を使うページに欠けの注記を足す (一覧は contents/blog/geo-car-free-elderly/data/evidence/summary.json)。(2) 公開中の app/geo/data-catalog/items.json は N02・A31b の出典ページが版 25 なのに 2024 年版を指し、mesh500r6 の許諾区分が git の台帳 (cc-by-4.0) と違って commercial-ok になっている
- **観測 (2026-12-22)** 2026-12-22: GIS の記事5本に、入力から集計までの流れを示す図が無い (文章で補った)。geo-analysis-standards の lineage を図で示すかは、公開後の改稿で決める。
- **観測 (2026-12-24)** 2026-12-24。国土数値情報の未登録・保留 84 件を採用 7・保留 51・対象外 17・代替済み 9 に分けた。geo:check-data-catalog は A51・A53 を R2 未取得と出す。地区人口変化 49 ファイルの R2 反映は CONTENT-WEEK-RELEASE-01。国勢調査 500m の実績人口の変化は未着手

### [MEMBERSHIP-LAUNCH-01] 公務員×AI の note メンバーシップを作り、商品を設計する
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-12-21] [期日:2026-12-31] [領域:商品] [待ち:承認] [待ち:ログイン]

- **目的** Issue #1388 の受け口を、やると決めた作業にする。在職中の副業で手応えと仕組みを確かめる（ゼロから起業しない）。
- **複業計画書（8項目）**
  - 専門性: 現役の公務員技術者で、Claude と業務の仕組みを作っている。文房具・効率化・プログラム・コードを試し続けてきた。Next.js でサイトを一人で組める（stats47）。新しいことを立ち上げてレールに乗せてきた
  - 顧客: 昔の自分のような公務員。仕事の進め方や残業に悩む人、もっと効率的になりたい人
  - 課題: 本当は AI で仕事を楽にしたいけれど、職場の制約で世の AI 活用がそのまま使えず、相談相手もいないせいでできていない
  - 解決策: 制約の中でもそのまま使える型（テンプレート・手順書）と、同じ立場の人に聞ける場
  - 競合優位性: 道具を試し続けた蓄積と、サイトまで組める実装力。統計サイトを持つ当事者。SNS の公務員×AI 発信は競合が多いので SNS で勝負しない
  - メニュー: 無料か最低価格のメンバーシップ＋買い切りの型
  - チャネル: stats47 の note アカウント
  - アクション: 2026-12 中にメンバーシップを作り、商品を設計する
- **実行順** ① note のメンバーシップに無料プランがあるか確かめる（無ければ最低価格）。② プラン名・説明文・会員特典を決める。③ 最初の買い切りの型を1つ選ぶ（売れた「e-Stat × Claude Code × 自治体の統計業務」の延長を優先）。④ メンバーシップを作成する（作成・公開の操作はオーナー）。
- **確かめること** 職場の了解の範囲に、継続課金のコミュニティと有料の型の販売が入っているか。守秘義務（職場・案件・部署・人名・実ファイル名を出さない）。
- **完了条件** メンバーシップが作成され、最初の買い切りの型の中身と価格が決まっている。立ち上げ後3か月の観測（会員数・書き込み数・入会元の記事・型の売上）を improvements.md に置く。
- （出典: vault の複業計画書・memos/じぶんコンテンツ棚卸し.md の候補 E、決定記録 20261218_decision_公務員AI業務効率化のメンバーシップをstats47で始める）
- **観測 (2026-12-21)** 作成ボタンの直前まで進めた。① note に無料のプランは無い (会費は通常会員100〜50,000円・あとから変更不可)。月100円＋初月無料 (入会日が請求日なら入会から1か月無料、参加期間を限定しない) にする。流れは作成→プラン申請→審査→会費の設定→公開 (ヘルプ「メンバーシップをつくる」を12/21に閲覧) ② 名前「公務員AIノート｜職場の制約の中で、AIで仕事を楽にする」・プラン「掲示板プラン」・説明・特典の文面を決めた ③ 最初の買い切りの型は新しく作らず KNOWHOW-PRODUCT-PILOT-01 の e-Stat × Claude Code キット (1,980円) にする ④ 画像はメンバーシップ画像1920×1006とプラン画像1920×1080を Codex imagegen で作り、既存カバーの見た目にそろえた (経路 note-membership を config/image-generation-routes.json に登録)。入力内容の一覧・画像・record.json は Drive の stats47/note-membership/公務員AIノート/ (写しは .local/note-membership/koumuin-ai/)。残り (オーナー): 職場の了解の範囲 (継続課金と有料の型) の確認、事業戦略 §4.3・note戦略.md の「メンバーシップは作らない」と12/10の「新しい有料は足さない」を12/18の決定で書き換えるか、作成・申請・会費の設定・公開の操作
- **変更 (2026-12-21)** 作成直前まで準備済み。職場の了解の確認と作成・公開の操作はオーナー
- **観測 (2026-12-21)** 形を改めた (オーナー決定)。会費は月500円・初月無料 (100円ではない)。個別相談ではなく、掲示板の困りごとを限定記事 (月2本以上) と型 (手順書・プロンプト) にして全員に返す、場としての伴走。既存の公務員AIノートの有料記事 (台帳で5本と有料マガジン2つの収録記事) はメンバー特典マガジンで会員が読める。キット (1,980円) は特典に入れず別売りで、EXP-015 の判定は変えない (会員経由の閲覧・購入は分けて記録)。note 上はメンバーシップ作成済み・説明とプラン説明は新しい形・掲示板プランは審査中・会費は未設定・無料期間の一文は請求日の方式が分かるまで外してある。画像は公務員AIノートだけ紺×緑・ロボットと書類・左上の札でシリーズ分けし作り直した (Drive の stats47/note-membership/公務員AIノート/、旧版は v1-青黄/)。既存の購入者への告知案は同フォルダの入力シート §4。残り (オーナー): 職場の了解の確認、キットの Windows 確認、会費500円の設定・初月無料・公開、画像の差し替え、特典マガジンの作成
- **観測 (2026-12-21)** 限定記事のカバーに紺×緑の型を使うときは、note-cover の経路 (data/note/cover-policies.json) に公務員AIノートのカテゴリ方針を1つ足してから作る。型の文面は Drive の stats47/note-membership/公務員AIノート/series-template.md
- **観測 (2026-12-21)** メンバーシップ一本にした (オーナー決定)。キットの単品販売は公開前に取りやめ (販売0・EXP-015 abandoned・knowhow-kit stop・KNOWHOW-PRODUCT-PILOT-01 は見送り)。キットの中身は限定記事の連載 (全8回・月2本・第1回は公開と同時・ZIP は第3回) に小分けにする。買い切りは掲示板で需要が見えた型から改めて作る。note 上は掲示板プラン月500円・加入から1か月無料・特典4行・紺×緑の画像を保存済み (未公開)。特典マガジンに入れる有料記事は5本 (各300円・12/21に note の API で確認)。連載計画・開始の記事の下書き・入力シートは Drive の stats47/note-membership/公務員AIノート/。残り (オーナー): 職場の了解、プランの公開、開始の記事と第1回の公開、特典マガジンの作成、旧マガジン2つの販売を続けるか、第3回の前に ZIP を Windows で通す
- **観測 (2026-12-21)** メンバー特典マガジン「公務員AIノート｜メンバー特典マガジン」(https://note.com/stats47/m/mfe0fab2606eb) を作り、有料記事5本 (n1e72ba0b4a43・nc5a1358141a5・n347f923606f1・n527e817995e9・n20299fc77b17) を入れて掲示板プランに紐付けた (オーナー保存済み)。マガジン数の上限のため、記事0本・購入者0人だった D3.js 配色の有料マガジンを作り替えた (新規購入は停止・D3.js 配色の販売はやめた)。台帳のキー product-d3-colors は note のマガジン ID とリンクカードの台帳に結ぶため据え置き、名前と説明を直した。data/ogp/link-card-rollout.json の magazine:product-d3-colors は旧 D3 のカード画像のままで、リンクカードの設計 (link-card-design.ts) も D3 の文面。このマガジンへのリンクカードを使うときに作り直す。旧公務員マガジン2つの販売継続は未決
- **観測 (2026-12-21)** 旧公務員マガジン2つ (m512ad7023815・m1b836e4c8dce) は購入者0のまま 2026-12-21 に note 上で削除 (記事は単品で残る)。magazines.json の noteUrl とリンクカード台帳の pageUrl を null・not-published にした (キーは記事台帳の系列として据え置き)。旧マガジンを案内する本文は20本、差し替え文は .local/note-membership/koumuin-ai/old-magazine-link-replacements.md (Drive にも写し)。note の本文編集は本人
- **観測 (2026-12-21)** 旧マガジン案内の差し替え (記事20本) はメンバーシップの公開後に回す (本人判断: 未公開のメンバーシップを埋め込むとカードが note の汎用画像・説明になり、リンク先も読者に見えないため)。公開後の手順: 旧マガジン案内の差し替え一覧.md に沿って20本を書き換えて更新する。カードは note エディタの「＋ → 埋め込み」で https://note.com/stats47/membership を入れる (URL を打って Enter ではカードにならない)。n455ec72c5d62 (Claude Code とは何か) は note 上に未公開の下書きの変更が残っている: 末尾の A の文は差し替え済みで、カードの代わりにメンバーシップの URL がリンクの段落で入っている。公開後はこのリンクの段落をカードに替えてから更新する
- **観測 (2026-12-21)** 限定記事 第1回 (membership-estat-01-sokuhouchi・空白抜き約3,000字) を台帳に draft で登録し private R2 へ保存。【本人が書き足す】1か所あり。カバーは紺×緑・ロボットなしの新カテゴリ方針 NCP-009 (membership) で生成し、候補 (NCI-00520) を private R2 に登録 (採用は管理画面 /channel/note/covers で本人)。写しは Drive の note-membership/公務員AIノート/限定記事_第1回/
- **観測 (2026-12-21)** 限定記事 第1回 (membership-estat-01-sokuhouchi) を note に下書きで保存した。note の記事番号は n4b3504c5e7c7 (編集: https://editor.note.com/notes/n4b3504c5e7c7/edit/)。タイトル・本文・採用カバー (NCI-00520) 入り。公開範囲 (メンバー限定) は公開手続きで設定する。台帳の note キーは公開時に記録する

## 🟡 中 — 2〜3ヶ月以内

### [WEB-RELIABILITY-AUDIT-02] apps/web の監査で見つけた、影響が中以下の 28 件を確かめて直す
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-26] [領域:サイト]

2026-12-26 の `apps/web` 監査のうち、`WEB-RELIABILITY-AUDIT-01` に載せていない 28 件。[#n] は監査の通し番号。パスは特記なければ `apps/web/src/` から、行番号は監査した版 `ca2cb82204` のもの。最新の develop では確認し直していないので、着手時に該当コードが残っているかを先に見る。

**先に見る 2 件 (影響 中)**
- [#19] `app/sitemap.ts:249` 本番に未反映の新記事を載せ、その URL は middleware が 410 を返す。
- [#42・未確定] `lib/complete-page-response.ts:44` 500・404 にも 24 時間の共有キャッシュ指示が付いたまま返る。Workers Cache が実際に保存するかは未観測。

**読み取り失敗を「データなし」や別の値として見せる**
- [#4] `app/api/blog-data/[...path]/route.ts:30` 通信失敗と壊れた JSON も 404。
- [#7] `app/api/ranking-data/[rankingKey]/route.ts:31` item が読めないと年を 2024 に決め打ち。
- [#15] `app/category/[categoryKey]/page.tsx:161` 分野・調査の詳細で、読めない節を黙って省き ISR に保存。
- [#16] `app/geo/compare/page.tsx:44` 比較と県別データのページが 404 になる。
- [#18] `app/municipalities/ranking/[rankingKey]/page.tsx:126` 公開済み指標のファイルが無いと「準備しています」を index 可能な 200 で 24 時間保存。
- [#24] `components/stat-charts/components/charts/RadarChartDashboard/RadarChartDashboard.tsx:70` 読めない軸が 0 点 (最下位相当)。
- [#26] `features/depopulation-medical/components/DepopulationMedicalMapClient.tsx:117` 県別の詳細に失敗すると読み込み中のまま。
- [#27] `features/depopulation-medical/components/ThemeDepopulationMedicalSection.tsx:45` 最初の取得に失敗すると空の枠 (日照地図の節も同じ)。
- [#29] `features/geo-analysis/lib/load-geo-source-catalog.ts:30` Geo と問いの読み込みが、解析・検証の例外を記録せず null にする。
- [#30] `features/geo-questions/components/QuestionMap.tsx:70` 地形が読めないと説明のない空白の地図。
- [#32] `features/ranking/actions/fetch-national-average-series.ts:56` 全国平均の推移の失敗を「系列なし」の成功で返す。
- [#33] `features/ranking/actions/fetch-ranking-values.ts:75` 正規化値と代替計算の両方に失敗すると、空の表と地図に替わる。
- [#36] `features/theme-dashboard/actions/fetch-metric-timeseries.ts:106` 時系列の失敗と系列なしが同じ空の結果。
- [#37] `features/theme-dashboard/components/SingleMetricCard.tsx:91` 一度失敗すると開き直すまで再取得しない。
- [#40] `features/theme-dashboard/lib/load-theme-data.ts:203` 県のテーマページが、指標の欠けたまま ISR に保存される (全国側は THEME-R2-FETCH-FANOUT-01)。

**消去しても古い内容が残る**
- [#2] `.github/workflows/publish-blog.yml:171` 記事の載る `/sitemap/4.xml` を消さない。改稿日の反映が遅れる。
- [#5] `app/api/flow/[feature]/[code]/route.ts:36` フロー・テーマ推移・県境の API が force-cache で、次のデプロイまで旧データを返す。
- [#25] `features/commute-flow/components/ThemeCommuteFlowSection.tsx:22` 通勤・財政・移動の初期データが 24 時間の fetch キャッシュを通る。

**URL と転送**
- [#20] `app/sitemap.ts:374` 410 のタグ URL を載せうる。
- [#46・未確定] `middleware.ts:358` `/areas/13` のような値が通り抜け、200 の soft 404 になりうる。
- [#47] `middleware.ts:484` 末尾スラッシュ付きの旧ランキング URL が 301 の 2 段。
- [#48] `middleware.ts:629` `/areas/<県>?category=` が 301 の 2 段か、301 から 410。
- [#49] `middleware.ts:654` `/compare/<未知の分野>` が 404 のページへ 301。

**ダウンロードの表記・入力検査**
- [#9] `app/api/ranking/[rankingKey]/download/route.ts:209` Shift_JIS で「²」が「?」になる。
- [#52] `packages/ranking/src/utils/build-download-csv.ts:103` 全系列 CSV で暦年の指標の列名が「年度」になる。
- [#6] `app/api/internal/worker-cache/purge/route.ts:111` 本文が JSON の null だと 400 でなく未処理の例外。

- **完了条件**: 28 件それぞれに、直した記録・直さない理由・最新版では解消済みのどれかが書いてある。
- **似たカードとの違い** AUDIT-01 は優先して直す 4 件。こちらは未記録だった残りの一覧

### [KNIP-OOM-01] knip がメモリ不足で落ち、未使用コードの検査が動かない
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-26] [領域:管理]

`npm run knip` が 2026-12-26 の Mac mini で 2 回続けて exit 134 (`oxc_allocator/src/arena/utils.rs:112:5: out of memory`)。knip 6.39.0・Node v26.14.0・RAM 16GB・スワップ 15.4GB 中 14.5GB 使用。

- **[仮説]** 端末のメモリ不足。確かめ方: 他のアプリを閉じるか再起動した直後に `npm run knip` を実行する。通れば端末の負荷、落ちれば knip か解析対象の量を疑う。
- **完了条件**: `npm run knip` が終了コード 134 以外で終わり、未使用コードの一覧が出る。

### [WEB-RELIABILITY-AUDIT-01] apps/web の監査で残した 4 件 (失敗の長期保存・R2 の代替・切り替えの失敗・Geo の 404) を直す
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-26] [領域:サイト]

2026-12-26 の監査 (探索 5・反証 4 エージェント) で残した 4 件。同じ監査のうち、テーマページの共有キャッシュ・旧指標のダウンロードの転送・人口の 2 県比較の地図・旧 /dashboard の 301・復号できない /tag/ は `fix/web-reliability-audit` で直した。

1. **一時的な読み取り失敗の結果が長く保存される**: 全系列ダウンロードは欠けた列のまま 30 日 (`packages/ranking/src/services/get-ranking-download-series.ts` が err を空配列にする)。/blog・/blog/tags・/survey・トップ・/geo/layers は `data-page-unavailable` の印が無く 24 時間。市区町村テーマ 2 ページ (`areas/**/cities`) は ISR に 24 時間。
2. **R2 バインディング失敗時の公開 URL への代替が Workers で動かない見込み**: `packages/r2-storage/src/lib/operations/fetch.ts` の redirect: "error" を workerd が受け付けない (バイナリの文言で確認。実行での再現は未実施)。
3. **年・計算方法の切り替えの通信失敗でページ全体がエラー画面になる**: `useRankingPageState.ts` の applyValuesAndSeries に catch が無い。
4. **Geo 記事が R2 の一時失敗を 404 にする**: `GeoCrossAnalysisArticle.tsx`。

- **関連**: `/api/ranking-card/<旧キー>` と `/api/ranking-data/<旧キー>` は見方の指定を受け取れず、統合先の総数へ転送したまま。監査時点で記事に見方付きの旧キーのカードは無かった。
- **完了条件**: 1〜4 それぞれに、回帰テスト付きで直した記録か、残す理由が書いてある。
- **観測 (2026-12-26)** 2026-12-26: 1 のうちダウンロード API を直した。1 系列でも読み取りに失敗したら 503 (no-store) を返し、出典だけの失敗は 200 のまま保存しない。既に edge に残った欠けたファイルは、本番のデプロイで版が変わるまで残りうる。1 の残りは /blog・/blog/tags・/survey・トップ・/geo/layers の印と、市区町村テーマ 2 ページ
- **観測 (2026-12-26)** 2026-12-26: 残り 4 件を回帰テスト付きで直した。1=/blog・/blog/tags・/survey・トップ・注目のランキング・/geo/layers は失敗時に data-page-unavailable の印を出し、市区町村テーマ 2 ページは例外を投げて ISR に残さない (指標 1 つの読み取り失敗でもページは 500。保存済みの版があればそれが出る)。2=workerd の実行で redirect: error が必ず TypeError になることを再現し、manual に替えた (転送先は追わず 3xx は失敗)。3=通信の例外も元の表示と URL に戻す。4=公開中の分析は 404 でなく例外、未公開は 404 のまま。完了条件を満たした。本番は未反映

### [CODE-DESIGN-AUDIT-01] 可視化と Geo のコードを部品の分け方と領域の境界の観点で 1 回監査するかを決める
タグ: [インフラ・計測] [種類:意思決定] [実行:対話] [起票:2026-12-26] [領域:サイト] [待ち:承認]

今後のコンテンツ展開の土台になるコードを、部品の分け方 (アトミックデザイン) と領域の境界 (ドメイン駆動設計) の観点で 1 回だけ監査する案。オーナーが 2026-12-26 に有効性を尋ね、実施は未決定。

- **推奨の範囲** `apps/web/src/features/{theme-dashboard,ranking,geo-analysis}` と `packages/visualization`。全体を対象にすると費用に対して所見が薄くなるため、4 領域に絞る。
- **進め方** 複数の agent を使う監査 (ultracode / Workflow) はオーナーの明示の依頼があったときだけ始める。
- **最初の一手** 実施するかと範囲をオーナーに確認する。
- **完了条件** 実施しないと決めるか、証拠のある所見だけを優先度つきのカードにして全文は残さない。
- **起票元** content-week のセッション (2026-12-26)
- **似たカードとの違い** 設計の監査を扱うカードが無く、オーナーの判断待ちとして独立した完了条件を持つ

### [UI-FIX-CAUSE-TITLE-CHANGED-20261226] UI 是正: `title_changed` (blog-article・geo-analysis・other・prefecture-detail・ranking) の週次 UI 検査の指摘 5 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-CAUSE-TITLE-CHANGED-20261226.txt] [起票:2026-12-26] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-CAUSE-TITLE-CHANGED-20261226.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [blog-article mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-mobile-390.png) / [blog-article desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-desktop-1440.png) / [geo-analysis mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-mobile-390.png) / [geo-analysis desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-desktop-1440.png) / [other mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-mobile-390.png) / [other desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-desktop-1440.png) / [prefecture-detail mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-mobile-390.png) / [prefecture-detail desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-desktop-1440.png) / [ranking mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-mobile-390.png) / [ranking desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|blog-article|title_changed` — title_changed: 87 URL (最大 1、閾値 <= 0)。例: https://stats47.jp/blog/aging-rate-akita-vs-okinawa / https://stats47.jp/blog/aging-solo-living-crisis / https://stats47.jp/blog/agriculture-output-employment-productivity-gap
    - 経緯: 再発 (2026-12-26 の週次で再検出)
  - `machine|geo-analysis|title_changed` — title_changed: 1 URL (最大 1、閾値 <= 0)。例: https://stats47.jp/geo/method
    - 経緯: 再発 (2026-12-26 の週次で再検出)
  - `machine|other|title_changed` — title_changed: 226 URL (最大 1、閾値 <= 0)。例: https://stats47.jp/municipalities/ranking/assessed-residential-land-area / https://stats47.jp/municipalities/ranking/cultivated-area / https://stats47.jp/municipalities/ranking/cultivated-area/01000
    - 経緯: 再発 (2026-12-12 の週次で再検出)
  - `machine|prefecture-detail|title_changed` — title_changed: 8 URL (最大 1、閾値 <= 0)。例: https://stats47.jp/areas/08000 / https://stats47.jp/areas/10000 / https://stats47.jp/areas/11000
    - 経緯: 再発 (2026-12-12 の週次で再検出)
  - `machine|ranking|title_changed` — title_changed: 318 URL (最大 1、閾値 <= 0)。例: https://stats47.jp/ranking/accountant-annual-income / https://stats47.jp/ranking/actual-overnight-guests / https://stats47.jp/ranking/adult-class-lecture-count-per-million
    - 経緯: 再発 (2026-12-12 の週次で再検出)
- **まとめ方**: 同じ検査項目の指摘を 1 枚にした。まず共通の原因 (部品・テンプレート・生成元) を探し、原因が分かれるときは原因ごとに直して、key ごとに記録する。
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-CAUSE-TITLE-CHANGED-20261226.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-CAUSE-DEGRADED-IMAGES-20261226] UI 是正: `degraded_images` (blog-article) の週次 UI 検査の指摘 8 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-CAUSE-DEGRADED-IMAGES-20261226.txt] [起票:2026-12-26] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-CAUSE-DEGRADED-IMAGES-20261226.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [blog-article mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-mobile-390.png) / [blog-article desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/blog/depopulation-area-medical-facilities|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/household-spending-before-after-inflation|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/population-migration-tokyo-concentration|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/precipitation-snow-regional-gap|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/prefecture-salary-gap-career|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/prefecture-salary-remote-gap|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/public-phone-count-gap|degraded_images` — degraded_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/purchasing-power-adjusted|degraded_images` — degraded_images = 2 (閾値 <= 0)
- **まとめ方**: 同じ検査項目の指摘を 1 枚にした。まず共通の原因 (部品・テンプレート・生成元) を探し、原因が分かれるときは原因ごとに直して、key ごとに記録する。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-CAUSE-DEGRADED-IMAGES-20261226.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-CAUSE-LINE-GRID-ISSUES-20261226] UI 是正: `line_grid_issues` (municipality・prefecture-detail・other) の週次 UI 検査の指摘 10 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-CAUSE-LINE-GRID-ISSUES-20261226.txt] [起票:2026-12-26] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-CAUSE-LINE-GRID-ISSUES-20261226.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [municipality mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-mobile-390.png) / [municipality desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-desktop-1440.png) / [prefecture-detail mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-mobile-390.png) / [prefecture-detail desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-desktop-1440.png) / [other mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-mobile-390.png) / [other desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/areas/01000/cities/01100|line_grid_issues` — line_grid_issues = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/areas/01000|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-12 の週次で再検出)
  - `machine|https://stats47.jp/areas/02000/landslide-exposure|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
  - `machine|https://stats47.jp/areas/13000/cities/13101|line_grid_issues` — line_grid_issues = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/areas/13000/population-dynamics|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-12 の週次で再検出)
  - `machine|https://stats47.jp/areas/13000|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-26 の週次で再検出)
  - `machine|https://stats47.jp/areas/29000/cities/29363|line_grid_issues` — line_grid_issues = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/areas/47000/long-term-care|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-12 の週次で再検出)
  - `machine|https://stats47.jp/areas/47000|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-12 の週次で再検出)
  - `machine|https://stats47.jp/municipalities/ranking/junior-high-school-count|line_grid_issues` — line_grid_issues = 2 (閾値 <= 0)
  - (同じ検査項目の指摘は全部で 11 件。残りは queue にあり、原因を直せば次の週次で一緒に消える)
- **まとめ方**: 同じ検査項目の指摘を 1 枚にした。まず共通の原因 (部品・テンプレート・生成元) を探し、原因が分かれるときは原因ごとに直して、key ごとに記録する。
- **線の格子 (パネルの並べ方を直す)**: 指摘の `outside-grid` はパネルが格子の外にある (`gap-*`・`space-y-*` で空けて並べている等)、`mixed-cell` はパネルを含むセルが文章・見出しも直に持つ。パネルを並べる所は `PanelGrid` / `PageSections` (`@/components/layout`) にし、文章・見出しはパネルと別のセルにする。右レールは格子の外で対象外。`edge-double` は外枠の線 (ヘッダー下線・フッター上線・SidebarInset の outline) と本文の格子・右レールのカードの線が 1px ずれて 2 重に見える。`ShellColumn` の外枠 (p-0) と、Shell の右レールの外枠 (`SHELL_RAIL_FRAME_CLASS`) を確かめる。`rail-gap` は右レールと本文の間・右レールのカードや広告のセルの間に隙間が残っている (右レールは線だけで区切る)。規約は `.claude/rules/ui-components.md` の「本文の列は 1 本の線の格子」。直したあと `npm run ui-theme:line-grid -- <baseUrl>` で描いた結果を確かめる。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-CAUSE-LINE-GRID-ISSUES-20261226.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [GEO-KML-SCOPE-01] 地域・路線・メッシュ単位のKMLを配布可能なものから順番に追加する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-21] [領域:サイト]

- **担当工程** [S] `geo-analysis-curator` npm run geo:rollout -- --wave=2 で地価調査と駅の地物の単位・重複と対象年を判定する。
- **順序** 1は学校・公示地価・停留所の実測とP05。2は地域と路線、3は1kmから500m・250mの格子。4〜6はWeb優先。GEO-KML-RIGHTS-01 と GIS-POLYGON-RINGS-01 の該当分から先に解消する。
- **停止・完了条件** 版不一致、許諾不明、欠損、間引き、上限超過時は配布しない。対象IDごとに配布またはWeb限定の理由を台帳へ反映。28日100表示セッションかつ同主題の取得5%以上を拡大の仮基準とし、42日未満の小標本は保留。
- **対象** geo.source-pages の rollout と npm run geo:rollout が示すこのIDの対象。
- **起票元** 2026-12-21-kml-rollout
- **観測 (2026-12-21)** 12/21 1km・500m・250mの格子 (wave 3) は GIS-POLYGON-RINGS-01 で東京以外の県の表示用再生成が済むまで進めない。地点KML 5種 (P29・L01・P11・P36・P05) は現状のまま
- **観測 (2026-12-21)** 12/21 L02 (所在地 L02_022・市区町村 L02_020) と P04 (医療機関名) を viewport KML に追加し、KML配布は 5→7 件。八王子市で L02 91地点・P04 708地点の KML を生成し名前・座標が元データと一致。残る非配布43件は、線5件 (N02・N07・S12・S05-d・S10a) と面・メッシュ38件で、現在の KML 出力 (pointExportFor・buildPointKml) が点しか扱わないため、線・面の KML を作るかどうかがオーナー判断。作る場合も 4MB・1,500件の上限との整合を先に設計する
- **観測 (2026-12-21)** 12/21 オーナー判断「線から作る」。線の KML 出力を実装し、CC BY 確認済みの N02 (路線名)・N07 (事業者名)・S12 (駅名) を viewport KML に。KML 配布は 7→10 件。異なる2点のない線は hasBrokenLine で描画と KML から外し、除外件数を画面と KML の出典欄に書く (以前は除外が1件でもあると保存不可)。八王子駅付近で N02 25本・N07 368本・S12 11本の頂点数が元データと一致、手元画面で S12 1,312本の KML が XML として読めることを確認。codex/geo-line-kml-1221 f089dac03 (push済・develop未統合)。残り: 商用可の線 S05-d・S10a は KML の出典文が CC BY 固定のため未対応 (旧約款の文面を足せば開ける)。面・メッシュ 35 件は未着手。マイマップでの線の取り込みは未確認
- **観測 (2026-12-21)** 12/21 設計 (線・面の KML、オーナー判断「作る」)。(1) 方式: 表示範囲 (viewport) に入る地物をそのまま書き、KML 用の追加の間引き・分割はしない。形は配信中の表示用データ (原典から簡略化・量子化済み。repair 種は原典照合済みの区画だけ) で、その旨を KML の出典欄に書く。(2) 上限: 1ファイル 1,500 地物・4MB を据え置く。超えたら保存させず拡大を促し、部分保存はしない。1 地物だけで 4MB に届く種類は配布しない。全候補の最大地物の KML 換算サイズを実測し、上限の 1/4 (1MB) を超える種類も viewport にしない (1 画面に数件で上限に達し実用にならないため)。メッシュは 1,500 区画で範囲が狭くなるが同じ規則。(3) 書き方: 面は Polygon (外周+穴)、複数面と複数線は MultiGeometry、混在型 (C28・N08 は点+面) は地物ごとの形で書く。検証は面 hasBrokenArea・線 hasBrokenLine・点は座標範囲で、不正な地物は書かない。(4) 対象: rights が 確認済みの CC BY か旧約款、delivery が web-only・hold でない、形が repair (承認区画のみ) か全件検査で破損 0 (台帳 geometry に area・mixed を追加)。対象外: 破損 5 種 (A24・N07・N02・A31b・A19、N02・N07 は線 KML から外す)、災害系の閲覧のみ、A51・A53 (版更新中)。(5) 旧約款の種類は出典文を商用可の約款 (agreement_02) と「出典・加工者、権利の所在、精度の限界を引き継ぐ」に切り替える
- **観測 (2026-12-21)** 12/21 実装完了。codex/geo-area-kml-1221 4b78c958c (push済・develop未統合。線の枝 f089dac03 を含む)。KML 配布 30 件 (新規 22: W09 A45 A17 A03 A42 A43 A44 A16 A25 L03-b-u mesh1000r6 m250r6 m500r6 L03-b L03-b-c G04-a G04-c G04-d C28 N08 S05-d S10a)。N02・N07 は破損修復まで kml=planned に戻した。配布しない: 1地物 1MB 超 A22(2.3MB)・A09(1.25MB)・A18(2.6MB)・A23(1.06MB)・A38(14.5MB、166地物が 1MB 超)、区画番号の項目が台帳にない L03-a、災害系 A30a5 (扱い未決)、破損 5 種、閲覧のみ・版更新中。未確認: Google マイマップでの面・線の取り込み。長い線 S10a・S05-d は東京湾・北九州など拠点付近では拡大しても 1,500 件を超え保存できない。A16 は 1地物平均 62KB で 1 ファイル 60 件前後で 4MB に届く。S05-d の表示名は地域コード
- **観測 (2026-12-22)** 12/22 全50種の配布可否を確定。KML 32種・Web限定18種で planned は0。A38 (1地物最大14.5MB)・A19 (1.84MB、264地物中4)・A24 (1.08MB、19,401地物中1) は1地物1MBの基準を超えるためWeb限定。理由は台帳 rollout.kmlReason に全18種分を書き、web-only で欠けると check-datasets が落ちる (1件消して落ちることを確認)
- **観測 (2026-12-22)** 12/22 本番で配布32種の保存を全て実測。残り18種はWeb表示だけで、理由は台帳の kmlReason。A03・A16・W09 は件数内でも4MB超の区画があり、画面の案内どおり拡大すると保存できる。28日の取得率は2027-01-19に保存済み記録から判定

### [NOTE-KML-MEMBER-01] 八王子市の学校と公示地価を重ねる会員実習を検証し、公開準備を終える
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-12-21] [領域:チャネル]

- **担当工程** [S] `note-manager` 非公開の membership-kml-hachioji を取り出し、GEO-KML-DEVICE-01 のPC・スマホの結果と手順を照合する。
- **順序** 公務員AIノートの会員限定。本文、出典、無料範囲、表紙、既存無料記事の導線をレビュー。自サイトの公開反映後に学校と地価の件数を再確認。
- **停止・完了条件** 見本・機能・端末の差異や一般公開設定があれば停止。会員限定範囲とマガジン、公開URL、計測を照合。28日後に更新要望と有料継続を判定し、類似要望3人以上で次回を検討。
- **対象** geo.source-pages の rollout と npm run geo:rollout が示すこのIDの対象。
- **起票元** 2026-12-21-kml-rollout
- **観測 (2026-12-21)** 12/21 地図側の変更は専用枝のみで本番未反映。membership-kml-hachioji は非公開のまま触っていない。学校・地価の件数の再確認と手順の照合は GEO-KML-DEVICE-01 の実機結果と本番反映の後に行う
- **観測 (2026-12-22)** 12/22 本番サイトで再保存した件数は学校209・地価公示147で原稿と一致、ファイル名の末尾13201も一致。手順2 (2層の取り込み・レイヤ名・切り替え) と手順4のPC側をマイマップで再現した。台帳の下書き行を develop へ載せる。残り: スマホの表示確認、表紙 (NCI-00519) の生成と採用、会員限定の範囲の設定、公開の承認
- **観測 (2026-12-22)** 12/22 表紙 NCI-00519 の制作内容を保存し、Codex imagegen で候補1枚を生成。原寸と幅320pxで5行の文言に誤字・文字切れなし。この端末は R2 の登録認証が無く候補の登録は未実施 (Google Drive stats47/検証_KML_2026-12-22/表紙候補_NCI-00519 に画像・仕様・確認記録を保管)。残り: wrangler login 後の note:assets import、表紙の採用、スマホ確認、会員限定範囲の設定、公開の承認
- **観測 (2026-12-22)** 12/22 表紙 NCI-00519 はオーナーが会話で採用を承認 (「推奨案で採用」)。R2 の登録には wrangler login (本人のブラウザ承認) が要るため未登録。ログイン後に note:assets import → review --status pass で確定する
- **観測 (2026-12-22)** 12/22 表紙 NCI-00519 を private R2 に登録し、オーナーの承認にもとづいて採用で確定 (版 06324aa5)。画像と入力の読み戻し照合も合格。残り: スマホの表示確認、会員限定範囲の設定、公開の承認
- **観測 (2026-12-22)** 12/22 教材の2層はスマホのブラウザ相当で表示・切り替え・属性の表示まで再現。本文4の「Googleマップを開き保存したマイマップから探す」はアプリの手順で未確認。スマホのブラウザで地図を開く手順を主にすれば、確認済みの範囲だけで説明できる
- **観測 (2026-12-22)** 12/22 本文4をスマホのブラウザで開く手順へ書き換え、private R2 に保存。手順3 (新しいレイヤに八王子駅を置き、ほかの層を外す) もマイマップで再現した。note に下書き n44381e4d4f7c を作成 (採用済みの表紙・見出し5・リンク9、未ログインでは404)。オーナーは会員限定での公開を承認したが、掲示板プランが未公開で入会できる人がいないため投稿は止めた。プランの公開後に、公開設定の「記事の追加→メンバーシップ→メンバー全員に公開」を追加し、無料範囲は「1　八王子市だけを取り出す」の直前までにして投稿し、未ログインで会員部分が読めないことを確かめる

### [GEO-KML-DEVICE-01] 全国概観と地点のKMLをマイマップで取り込み、スマホと共有範囲を確認する
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-12-21] [領域:サイト]

- **担当工程** [S] `ui-reviewer` 総人口の47県をPCで取り込み、県数と色、離島、出典を照合する。
- **順序** 次に八王子の学校・地価、停留所を別レイヤに取り込む。PCで保存した地図をDriveから開き、AndroidとiPhoneで表示・権限を確認する。
- **停止・完了条件** 件数、属性、色、共有制限に不整合があれば教材公開を止める。端末・日付・再現結果を記録し、非対応の環境は明記する。
- **対象** geo.source-pages の rollout と npm run geo:rollout が示すこのIDの対象。 全国版は総人口・65歳以上人口割合。
- **起票元** 2026-12-21-kml-rollout
- **観測 (2026-12-21)** ローカル保存した学校209件、地価公示147件、バス停122件、高速バス停879件と全国2指標各47県のXML・座標を検証。マイマップ取り込み・実機は未検証。
- **観測 (2026-12-21)** 12/21 実機確認は今回も未実施 (マイマップ取込・Android/iPhone・Driveの共有範囲)。P05を含む地点KMLの保存は手元のXML・座標検証のみ。担当はオーナーの端末が要るため、本番反映後にオーナーとui-reviewerで実施する
- **観測 (2026-12-22)** 12/22 PC は終わり。本番サイトから保存した KML を Google マイマップへ取り込み、学校209件・地価公示147件を別レイヤ (計356件)、総人口 (2025年) を3層目に47都道府県・段階色・離島つきで表示。属性・出典・ライセンスは吹き出しで読め、レイヤの切り替えも可。共有はリンク共有オフ・自分だけ。XML検証は P29・L01・L02・P36 と全国2指標で形の欠け0。残り: オーナーの Android・iPhone で Googleマップの「保存済み」→「マイマップ」から「八王子市　学校2023・地価2026（検証用）」を開き、レイヤの切り替えと吹き出しを確かめる
- **観測 (2026-12-22)** 12/22 PCのマイマップで学校209・地価公示147・総人口47県の取り込み、レイヤの切り替え、地価レイヤの一括色変更 (147件) を確認。本番で保存した32種のKMLはXML検査に合格。残り: Android・iPhone での表示確認 (オーナーの端末)。検証地図は非公開のまま残している
- **観測 (2026-12-22)** 12/22 内蔵ブラウザのスマホ設定 (375x812・タッチ・Android Chrome 相当。実機ではない) でマイマップの閲覧画面を確認。学校は青・地価公示は橙で表示、学校だけ・地価だけ・両方の切り替え可、点を押すと名称・属性・出典・CC BY 4.0 が読める、横はみ出しなし。未ログインの取得は403で非公開のまま。人口の塗り分けを重ねると点が隠れるので、重ねるときは人口を外す。未確認: Googleマップのアプリ、iPhone の Safari (この Mac は Xcode が無くシミュレータを使えない)

### [GSC-DATASET-NESTED-SCHEMA-01] DatasetのGSC再検証結果を確認し、出典メタデータを是正する
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2027-01-09]

- **GSC案03 / P1（最優先・順序2）**: 入れ子Datasetの説明不足・欠落の修正をGoogle側で検証する。
- **GSC案04 / P2（次に着手）**: 出典SSOTからcreator・license・対象年・地域・単位を正しく引き継ぐ。案03と同じ生成処理で扱う。
- **owner / 順序**: ranking-ui-manager・市区町村ページ担当。P1のGoogle再検証結果確認を優先し、P2の出典メタデータ確認へ進む。監査: `data/gsc/ui-audits/2026-10-16.json`、本番反映・GSC操作の証拠: `data/gsc/ui-audits/2026-10-17-remediation.json`。
- **修正前の実測**: GSC Dataset（最終更新 10-15）は description 長さ不正 775、欠落 83、計 858 アイテム無効。license / creator 欠落は各 1,092。原因は入れ子 (`isBasedOn`) の Dataset の説明が短いか無いこと。
- **次 / 順序**: ①10-23にGSCのdescription長さ不正775件・欠落83件の検証結果と前回クロールを確認する（両方10-17に「検証: 開始」）。失敗した場合は該当URLと入れ子項目を特定して再現する ②P2のcreator / licenseは対応する出典SSOTの作成者・利用条件を特定したものだけ引き継ぐ（調査名を組織名として流用しない）。PR #1140で本番反映済み、対象6ページ×通常/Googlebotの必須description検査と再帰回帰テストは通過。証拠は `data/gsc/ui-audits/2026-10-17-remediation.json`。公式: https://developers.google.com/search/docs/appearance/structured-data/dataset?hl=ja
- **残る照合**: 出典SSOTと作成者・利用規約・対象年・地域・単位の一致を確認する。858は無効アイテム数として追跡し、ページ数や通常検索の未登録数と混同しない。
- **停止条件**: 親 Dataset の本文だけを水増しして解消としない。出典の作成者・利用条件を推測で埋めない。追加の本番反映は別途オーナー指示で行う。
- **完了条件**: 親と入れ子の Dataset を辿る回帰テスト、対象の型検査、本番代表HTMLの必須項目検査が通り、再クロール後に該当エラーが解消したことを確認する。デプロイ前・再クロール前はそれぞれ区別して記録する。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **変更 (2026-12-15)** 2026-12-15 の実測 (ログインが要る): data/gsc/ui-audits には 2026-10-16・10-17 の 3 ファイルだけで 12 月の Dataset レポートの記録は無い。gsc は auth_required のため GSC の Dataset レポート (description 長さ不正 775・欠落 83) の検証結果は取れない。 / 残り: GSC の Dataset レポートの検証結果と前回クロール日 (ログインが要る)。出典 SSOT と creator・license の照合 (P2) は未実施。 / 次に見る日: 2026-12-19 (オーナーの GSC 再ログイン後 (土曜の weekly:collect) に Dataset レポートを読む)
- **観測 (2026-12-20)** 2026-12-20 Muse #1446: apps/web/src/app/blog/[slug]/page.tsx の JSON-LD は Article だけで BreadcrumbList が無い (コードで確認済み)。数回の作業で直せる
- **観測 (2026-12-22)** 2026-12-22 照合: 10-17 より後の Dataset レポートの記録が無い。本番 2 ページの入れ子 Dataset に creator と license が無い。画面の読み取りにはオーナーの依頼が要る。
- **観測 (2026-12-22)** 2026-12-22 オーナーが画面の読み取りを依頼。保存済みプロファイルは Google のアカウント選択画面になり読めなかった (npm run auth:recover -- gsc が要る)
- **変更 (2026-12-22)** 2026-12-22 依頼済み。Google の再ログイン待ち
- **観測 (2026-12-22)** 2026-12-22 GSC の Dataset レポート (最終更新 12-20): 無効 0・有効 7,830。description の長さ不正と欠落は検証「合格」で案03 は解消。任意の警告は license 欠落 3,905・creator 欠落 3,783 (検証は開始前) で、残りは案04 (出典 SSOT から作成者と利用条件を引き継ぐ)
- **変更 (2026-12-22)** 2026-12-22 案03 は GSC で合格。残りは案04 の creator・license の照合で、待ちは無い

### [GSC-MESSAGE-TRIAGE-01] GSC通知を現在の問題・処置・確認期日へ対応付ける
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:サイト] [期日:2026-12-26]

- **GSC案39 / P2（次に着手）**: GSC通知を現在の障害・修正後観測・任意改善・実績通知に分類し、同じ原因を既存カードへまとめる。
- **owner / 入力**: gsc-analyst。`data/gsc/ui-audits/2026-10-16.json` の直近16通知と各レポートの現在値。全142通知を確認済みとは扱わない。
- **次 / 順序**: ①重要な未確認通知が残るかを確認する ②各通知に対象種別・現状・対応カード/対応不要理由・次回確認日を対応付ける ③既存週次GSC運用へ分類手順を統合する。単発の運用整備として閉じ、毎週の正常確認をbacklog化しない。
- **停止条件**: 通知の問題種別数を影響URL数と読み替えない。実績通知で不具合を起票しない。新しい常駐collectorや外部通知送信を自動追加しない。
- **完了条件**: 対象通知に未分類がなく、現在の問題は既存カードに接続し、既存運用で再利用する手順と保存先が定まる。
- **2026-11-11 実測 (GSC 最終更新 11-06・本番 HTTP・サイトマップ 11 本)**: 11-09 の通知「サイトマップ内のページが登録されない新しい要因」は robots.txt ブロック (58) とリダイレクト (17)。送信済みビューの noindex 578 件は全件が市区町村ページで、クロール日は 8 月〜10-21 (データブック公開 `436f46b43` より前)。robots ブロックは見えた 10 件が市区町村ページでクロール日は 5 月 (解除 5-23 より前)。サイトマップの市区町村 1,741 件から 70 件を Googlebot UA で取得し全件 200・`index, follow`。両方とも 11-11 に GSC で「修正を検証」を開始した (表示: 検証 開始・開始日 2026/11/11)。**次**: 11-25 以降に検証結果の通知と送信済みビューの 2 件数を読む。合格しなければ残った URL の robots メタと HTTP を読み直す。
- **期日の引き直し (2026-12-06)**: GSC の記録待ち。12-12 の土曜の取得の後に記録を読む
- **2026-12-10 実測**: 送信済みビューの noindex は 578 (11-06)・579 (11-21)・558 (12-02) で、Google の再クロールが進まず減りが遅い。現行サイトマップ 13,782 URL のうち、県・県×テーマ・市区町村の全 4,279 件と、その他の 816 件 (小さい種類は全件・ランキング・ブログ・市区町村ランキングは各 60 件) を Googlebot UA で取得し、全件 200・`index, follow`・X-Robots-Tag 無し。サイトマップ側に noindex の混入は無く、直す対象は無い。**次**: 12-12 の取得で 558 の減りと検証結果を読む。12-26 になっても 500 件超が残り検証も未完了なら、送信済みビューの noindex の例を書き出してクロール日を見る (10-21 以後のクロールで noindex なら実装を疑う)。
- **2026-12-10 実測 (続き)**: サイトマップの残り 9,503 件も Googlebot UA の HEAD で全件 200 (合計 13,782 件・404 とリダイレクトの混入なし)。送信済みビューの 404 39・リダイレクト 39 も古いクロールの状態で、サイトマップ側に直す対象は無い。同日に URL 検査を手動で起動し (run 48515789366・success)、500 件中 269 件が登録済み、是正キューの pending 682 件のうちランキング 48 件が done に移った。
- **変更 (2026-12-15)** 2026-12-15 の実測 (ログインが要る): 送信済みビューの noindex は W47 (11-21) 579 → W49 (12-02) 558 で、12-12 の取得は入っていない (operations-cycle: submitted-view-freshness FAIL・latest captured 12-02・age 12d>8d。measurement-cycle: gsc(auth_required))。URL 検査 12-12 は noindex タグ除外 1 件 (前日比 -3)。市区町村ページの検証結果の通知は読めていない。 / 残り: 検証結果の通知と送信済みビューの 2 件数の更新値 (GSC のログインが要る)。12-26 の時点で 500 件超が残り検証が未完了なら noindex の例の書き出しに進む。 / 次に見る日: 2026-12-19 (オーナーの GSC 再ログイン後の weekly:collect (土曜) の次に読む。12-26 が判断の期日)
- **観測 (2026-12-16)** 12-19 の更新後に検証通知と送信済みnoindex（前回558）を照合。12-26 に500件超かつ未完了なら例示を取得し、市区町村の10-21変更より後の再クロール有無、現在のrobotsとcanonical、サイトマップ掲載有無で分ける。再クロール後も除外の現行URLだけ修正対象。
- **観測 (2026-12-22)** 2026-12-22 照合: 通知は未読で分類記録が無い。noindex は 533 件・検証「開始」(12-17)。GSC の通知画面を読むにはオーナーの依頼が要る。
- **観測 (2026-12-22)** 2026-12-22 オーナーが画面の読み取りを依頼。保存済みプロファイルは Google のアカウント選択画面になり読めなかった (npm run auth:recover -- gsc が要る)
- **変更 (2026-12-22)** 2026-12-22 依頼済み。Google の再ログイン待ち
- **観測 (2026-12-22)** 2026-12-22 GSC の通知を読んだ (全 162 件・読む前の未読 3 件)。①12-14 404 の修正の検証が不合格 (一部のページが残る) → 意図的廃止が中心 (W47 仕分け)、内部の壊れリンクは BLOG-LINK-410-REMAP-01 ②12-02 11 月の検索実績 → 対応不要 ③11-26 Google が別の正規 URL を選んだ → GSC-CANONICAL-REDIRECT-01。残り: 分類の手順と保存先を週次の GSC 運用に書く
- **変更 (2026-12-22)** 2026-12-22 通知の読み取りは済み。残りは分類手順を週次運用に書くことで、待ちは無い

### [DATA-PACK-ROLLOUT-01] 既存データ商品全件の販売準備と開発候補の採否を管理画面で検収する
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-12-21] [領域:商品]

- **担当と入口** 親が [全件の実行計画](../../data/reviews/analyses/2026-12-21-data-pack-sales.md#全件の実行計画) と [一括指示書](../prompts/local/data-pack-sales.md) の PHASE 0〜10 を統合する。先行例の完了後も続ける。進捗は本カードと担当カードに記録する。
- **依存と優先順** 0〜2で基準14商品と8候補の増減・分類・用途を確定。分類は DATA-PACK-CLASSIFY-01、3〜4の全件試作と採否は DATA-PACK-DEVELOPMENT-01。先行試験と実測判断は DATA-PACK-SALES-PLAN-01。公開待ちの間も下記の独立した非公開作業を進める。
- **5〜7** 販売版を商品別に点検し、対象ごとにLP・note改善原稿、導線の表示・計測テスト、無料解説本文・X・図案・誘導文を用意する。停止品の販売再開、未承認の公開、価格・添付の変更はしない。
- **8〜9** GA4と販売台帳から入口・購入案内・外部遷移・実売・返金・手取り・採算を分離。欠測と判定分岐をテスト。商品の台帳に工程別の分母と進捗、次の作業、判定日を表示し、候補は別に集計する。
- **10の完了条件** 再取得した全商品×工程と全候補の採否を成果物・検査結果に突合。未掲載、重複、理由のない除外、実行可能な未着手はゼロ。技術的未完了・承認待ち・観測待ちを完了扱いにせず、根拠、担当、再開条件を残す。試験の実績は別に追跡する。
- **観測 (2026-12-21)** 2026-12-21 feat/data-pack-sales (8e4a46ced〜53e1c34a3) で PHASE 0〜10 を実施。npm run products:rollout -- --check 合格・技術的未完了 0。14商品: P0〜P2・P9 完了、P3 非公開試作 14 (うち架空列を含む mixed 5: P-01・P-02・P-03・P-14・MUNI)、P4 完了 8・不適用 6、P5・P7 公開承認待ち 14 (原稿は .local/product-portfolio/drafts)、P6 試作 13・承認待ち 1 (MUNI)、P8 観測待ち 14 (販売数は note の販売台帳が無く欠測)。再開条件: P5・P7 は 12/30 の価格台帳判定後に運営者が商品別に公開を承認したとき (担当 note-manager)。P8 は試行の承認と 28 日観測 (担当 growth-orchestrator、判定日は承認日+28日)。未確認: Excel 実機の再計算・印刷、2人目の再現時間、ブラウザでの導線表示 (PC・390px)
- **観測 (2026-12-21)** 2026-12-21 feat/data-pack-launch で PHASE 11〜12 を実施。PHASE 11: release/policy/rollout/area/content-types の検査は全て rc=0。読取照合は生成記録 21 件と実体が一致、Git 証跡とは Excel 17 点が不一致 (原因: 証跡記録 05:27Z の 20 分後 05:47Z に手元の試作を再生成して上書き。旧実体は無く同一とは断定しない)。PR #1470 (5416e466a) の CI 失敗は note カバー test の 8→9 カテゴリ (修正済)・check-ranking-guidance の未配線 (products:guidance:check で配線)・remediation-queue.json 容量超過 (RANKING-AI-CONTENT-NEW-KEYS-01 へ) の 3 系統。PHASE 12: 架空 5 商品を実データ化 (ratio-65-plus 2025 国勢調査原数値・room-utilization-rate 2024・scheduled-salary-male 2024・beef-consumption-quantity 2025 を pack datasets に追加し e-Stat と 47 件照合一致。MUNI の業種構成は経済構造実態調査 0004035178 の 24 業種を fetch-muni-industry-composition.ts で取得し総額 1,726 市区町村一致・政令市 20 は区の合計)。架空で埋める処理を削除。秘匿の業種は差にまとめる規則へ変更 (秘匿1業種の市は0件で復元不可を確認)。DC-05 を再開条件達成で横断試作。試作 22 件全合格、非実データは DC-07 (試作用 CSV) のみ。保全: .local/data-packs/_prototypes-versions/{20261221T0547Z-before-phase12,20261221T0638Z-phase12-real}。次: PHASE 13 Excel 品質検査と READINESS
- **観測 (2026-12-21)** PHASE 14 (2026-12-21): 販売用の納品候補 ZIP 18 件を .local/data-packs/_candidates/candidate-20261221T0654Z/ に作成。既存 14 (P-01〜P-12・P-14・MUNI) は販売中の版をバイト同一で収録し、比較テンプレート・README-ja・FILES.csv・CHANGELOG-ja を追加 (P-11 は図の SVG と手順、MUNI は同梱境界に合わせた結合表 1719 件全件結合と手順)。横断 DC-03〜06 は新規候補 (xlsx・data・SOURCES・LINEAGE・LICENSE)。展開して読み直す検査 verifyDeliveryCandidate で 18/18 合格、証跡 data/products/delivery-candidates.json。再現: npx tsx .claude/scripts/products/build-data-pack-deliveries.ts --revision candidate-YYYYMMDDTHHMMZ。未了: Excel 365 / PowerPoint / QGIS の実機確認 (Mac に無い)、非公開 R2 への候補の保管 (CI・承認)、販売添付の差し替え (承認)
- **観測 (2026-12-21)** PHASE 15・18・21 (2026-12-21): (1) 全件検収の販売数が note で常に欠測だった原因は、measureProducts が KDP 専用の販売台帳 (sales.ledger) だけを見て、note の売上明細 (revenue.daily の note-*.json) を読まないこと。明細を公開日から途切れずに観測された期間だけ数えるよう直し、14 商品すべて covered・販売 0 件 (公開〜2026-12-18)・固定費未回収と判定できるようになった。(2) 管理画面 /product/ledger#sales-stages に版ごとの段階 (販売中の版 / 納品候補) を表示。(3) DC-03〜06 に商品化の案 (提案価格 ¥500・手取り ¥427・必要販売数 15・登録保留を推奨) を記録。(4) npm run products:deliveries:check で納品候補の ZIP を読み直す (差し替えで exit 1 を確認)。未確認: 管理画面の見た目 (worktree の admin を起動していない)
- **観測 (2026-12-22)** 2026-12-22 オーナー承認 (会話で「推奨案で構わない」): DC-03〜06 の新商品登録は保留で確定。購入経路を未ログインで照合: 14 商品すべて商品ページ 200・note 公開中・価格一致・無料部分に添付の露出なし。手元のサイトで MUNI のランキング→商品ページ→note 案内を 390px で確認、管理画面を PC・390px で確認。候補 20 ファイルと販売中の版 14 件を Google Drive (stats47/データ商品/) に SHA 照合つきで保管。未了: 購入者としての受取 (実購入が要る)・P 系候補の作り直し (12/30 の判定後)・28 日の観測
- **観測 (2026-12-22)** 2026-12-22 PHASE 10 の締め: products:rollout --check 合格・母集団 14 商品と候補 8 件・技術的な未完了 0・未掲載と理由のない除外 0。試作の Excel が作るたびに SHA が変わり証跡と合わなくなる原因 (ファイル内の日時) を直し、試作 22・納品候補 18 (candidate-20261221T2222Z)・地図候補 13 の実体と記録の SHA が全件一致。残るのは完了ではなく待ち: P5・P7 と MUNI の P6 は公開の承認待ち (再開条件: 運営者の商品別の承認)、P8 は観測待ち、P3 は Excel 実機が未確認の試作

### [DATA-PACK-DEVELOPMENT-01] 宿泊・製造業・出店候補県の先行例から全商品と開発候補へ非公開試作を展開する
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-12-21] [領域:商品]

- **担当工程** [M] `data-pack-manager` が DATA-PACK-ROLLOUT-01 の PHASE 3〜4 を担当し、購入者が仕上げる一枚、必要な指標と出典、削減できる手順を確認する。
- **根拠と範囲** 事業戦略「データ商品の開発判断」と管理画面 /product/ledger#development の企画を参照。宿泊需要比較→製造業3市比較→適用可能な全商品に共通処理を展開する。人口と商業の横断案を先行し開発候補全件を評価する。候補の表示は販売や出品の承認を意味しない。
- **実行順** ① 検索・利用・相談・実売の根拠を分け、単品の既存Excelと作業手順を比較。② 公開可能な小さな入力で選択・集計・グラフ・出典を一枚にし、地域変更、欠測、異年・異地域の誤結合を検査。③ 2人目の再現時間、作成費、更新費、重複部分、許諾を記録。実機確認と需要の証拠に応じて同梱・横断・単品・保留・見送りを決める。
- **停止条件** 既存の停止判断があれば再販しない。出典・利用範囲が不明、試算の採算が合わない、同じ作業が既存品で足りる場合は拡大停止。新商品登録は DATA-PACK-CLASSIFY-01 完了後。販売用ファイルを公開Gitに置かない。
- **完了条件** 対象全品のExcelまたは代替見本を生成・検算し、全候補の採否理由、条件を満たした候補の試作と再生成手順、未確認の環境、再開条件を記録。指標・期間・停止基準の案は承認前に運用値にしない。販売先の変更と公開は別判断。
- **観測 (2026-12-21)** 2026-12-21 実装・検証 (0d77da9b3・c44f185e6)。比較 Excel の生成器 comparison-workbook.ts と独立の検算器 workbook-verify.ts で、13商品の Excel と P-11 の図版編集見本を .local/data-packs/_prototypes/ に生成し、保存物を読み直して既定+2通りの選択で検算 (21件すべて合格)。再生成: npx tsx .claude/scripts/products/build-data-pack-prototypes.ts → node .claude/scripts/products/verify-data-pack-rollout.mjs --only prototypes。候補の採否: 同梱 DC-01・02・08 / 横断 DC-03・04・06 / 保留 DC-05 (ratio-65-plus が pack datasets に無い)・DC-07 (単品需要の観測なし)。架空の列: 客室稼働率・65歳以上割合・所定内給与(男)・牛肉消費量・MUNI 業種構成。再開条件: 実データを pack datasets へ追加して再生成。横断の登録は data-pack-cross 行の 2027-01-05 レビュー。未確認: Excel 365 実機 (Win/Mac) の再計算・印刷・入力規則、2人目の再現時間、QGIS 実機の結合
- **観測 (2026-12-21)** PHASE 15 (2026-12-21): DC-03〜06 の納品候補 ZIP を実データで作成・検査合格 (各 8 ファイル・97 件)。商品化の案を product-strategy.json に記録 (提案 ¥500・手取り ¥427・必要販売数 15)。既存 14 商品が販売 0 件のため登録は保留を推奨。DC-07 は需要の証拠 0 件 (聞き取り 0・売上明細に該当なし) で保留、再開条件は依頼 1 件の記録。DC-01/02/08 は改訂候補に同梱済み
- **変更 (2026-12-25)** backlog:next が担当工程の規模欠落で停止したため [M] を補記。担当・作業内容・期日は維持。

### [DATA-PACK-CLASSIFY-01] データ商品の分類を価格帯から商品IDに移し、横断パックの集計を分ける
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-12-21] [領域:商品]

- **担当工程** [S] `data-pack-manager` が現行の記事キーと商品ID、商品群、販売状態を全件突合し、価格で誤分類されるケースの失敗テストを先に作る。
- **優先と依存** 新しい商品IDの登録前に行う。既存品の見本検証や非公開試作は並行可。DATA-PACK-SALES-PLAN-01 の導線試験・価格判定とは別に扱う。
- **再現** 同じ未登録の市区町村向け product-sales 記事が、現状の `lineOf` では980円でテーマ別、1,980円で総合集になる。市区町村を個別キー、その他を価格の範囲で決めているため。新しい記事の価格だけで商品群や集計先が変わる。
- **実行順** ① 記事と商品IDの対応、既存の分類と集計を固定テストにする。② 商品定義の正本で商品IDから主分類を一つ引き、価格条件へのフォールバックを外す。Excel・GIS等の形式、元商品と含む指標、版は別属性。③ 生成処理、Schema、参照検査、管理画面の固定3群フィルタ、商品台帳の回帰テストを同じ差分で移行する。④ 同じ入力・基準日で新旧を比較し、記事別と群別と全体の価格・閲覧・売上・未計測、履歴と実験参照を検算する。
- **停止と復旧** 未登録・重複・循環・参照切れ・不明な集計差は登録を止める。価格で推定せず要確認として表示。新旧比較中は現行の出力を保全し、失敗時は確定済みの版を維持する。外部反映・実売条件の変更なし。
- **完了条件** 既存データ全件の分類と集計が不変。仮の新商品は値下げ・値上げしても同じ群で、同梱・横断パックの構成元に売上を二重計上しない。手順教材と書籍への影響なし。詳細は `.claude/prompts/local/data-pack-sales.md` の分類移行手順。
- **観測 (2026-12-21)** 2026-12-21 実装・検証済 (05ed90183)。記事→商品IDは products.landings、商品ID→主分類は packs/standalone の productClass。修正前は未登録の市区町村商品が980/1000円でテーマ別・1001/1980円で総合集・価格なしで¥300群。新版は未分類+理由。同一入力・基準日2026-12-19で旧新台帳42行一致、差は空の横断群1行。検査: product-ledger.test 13件・admin data-sales/strategy-gates 20件・product-factory 617件・check-datasets・type-check・admin-ui:check 合格。新商品の実登録は未実施(権限外)
- **観測 (2026-12-21)** 2026-12-21 追補: 横断パックの構成元検査 (2商品未満・停止品・自己参照・循環・版欠落) は product-ledger の buildProductIndex にあり、横断の仮候補 DC-99 を足すと全件検収が止まることを data-pack-rollout.test で固定。新商品 ID の実登録は権限外のため未実施 (再開条件: data-pack-cross 行の 2027-01-05 レビューで運営者が承認)

### [DATA-PACK-SALES-PLAN-01] 製造品出荷額の作成例から購入に進む案内を検証し、既存商品への展開を判定する
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-12-21] [領域:商品]

- **担当工程** [S] `growth-orchestrator` 製造品出荷額の既存判定と対象版を照合し、次に試せる既存商品を1件選ぶ。
- **目的** 資料を作る人に見本から購入まで進んでもらえるか、手取りで追加作業を回収できるかを別々に検証する。[販売設計と実行計画](../../data/reviews/analyses/2026-12-21-data-pack-sales.md)に商品別の図・案内案・測り方と判定案がある。
- **実行順** ① 12/25までにEXP-007の期間別証拠と欠測を照合。EXP-013・テーマ別・市区町村の既存判定を優先する。② 継続可能なものだけ製造品出荷額→P-09→P-03の順で1件選ぶ。価格と添付は固定。既存の見本へ案内する差分、計測、復元手順、工数上限を用意する。③ 別実験として判定条件を事前登録。対象別の承認後、28日間観測。記事・SNS・note本文は別期間で判断する。
- **停止条件** 既存判定が停止なら再出品・自動再試験なし。全対象が停止なら試行せず理由を記録して閉じる。計測漏れは判定保留、実物との不一致はPRODUCT-PACK-CONTENT-MISMATCH-01へ。画像共通化と添付更新はPRODUCT-LP-SHOWCASE-01・DATA-PACK-BUNDLE-01が担当。広告試験との同時変更を避ける。
- **完了条件** 試行対象ごとに入口の表示・内部クリック、noteへの遷移、実売の網羅性、費用、展開可否と理由を実験台帳に記録。未試行分にも停止理由または次の再開条件がある。結果と個別承認が揃うまで本番の試験は他商品に広げない。非公開の準備と全件検収は DATA-PACK-ROLLOUT-01 で続ける。
- **観測 (2026-12-21)** 事業戦略の販売手順と管理画面 /product/ledger#data-sales を接続。全14件の用途・見本IDを照合。公開添付と継続の確認は別。実装の入口は .claude/prompts/local/data-pack-sales.md 。公開・価格変更・実験開始なし。
- **観測 (2026-12-21)** 2026-12-21 導線の先行試作を実装 (53e1c34a3)。data/products/ranking-guidance.json の MUNI 製造品出荷額の問いかけは enabled:false・approval:null の既定非表示で、承認時だけ #example-industry-composition へ案内。計測は置き場所 municipality_ranking_guidance と nav_label <商品ID>:example-<見本ID> で商品カードと分離。W50 の基準値は MUNI I450/C2・P-09 941/8・P-03 358/2・P-14 2316/10 (分析記録と一致)。判定の閾値は PROPOSED_THRESHOLDS (未承認) のまま実験台帳に登録していない。再開条件: EXP-007 の6週判定と 2027-01-05 の価格判断の後に運営者が承認したら、dev:web で PC・390px の表示を確認してから enabled と approval を書き、28日観測 (担当 growth-orchestrator)
- **観測 (2026-12-21)** PHASE 19・20 (2026-12-21): 承認が要る操作は商品×操作で一括提示した (セッションの最終報告)。①改訂候補 14 件の販売添付差し替え (candidate-20261221T0704Z・前提は Excel 365 Win/Mac と QGIS の実機確認と、価格実験 2026-12-30/EXP-007 2027-01-05 の判定後) ②note 本文への差分原稿 revision.md の追記 ③候補 ZIP の非公開 R2 保管 (CI) ④DC-03〜06 の新商品登録 (推奨は保留) ⑤ランキング導線の先行試作の有効化 (EXP-013 2026-12-26 判定後) ⑥feat/data-pack-launch の develop への PR (PR #1470 のマージ後) ⑦購入者アカウントでの受取確認。日付の到来だけで承認扱いにしない。観測: 承認後の反映日を起点に 7/14/28 日で judgeTrial (data-pack-measure.mjs) を土曜の週次レビューで回す。承認までは現行版の販売数を売上明細で週次に観測 (2026-12-18 まで 14 商品とも 0 件)
- **観測 (2026-12-21)** 2026-12-21 オーナー承認 (会話で「その順で進めて」): 進める順は ①改訂候補の実機確認 (Excel 365 Win/Mac・PowerPoint・QGIS) → ②データ集の価格実験の判定 (2026-12-30。MUNI は EXP-007 の 2027-01-05) → ③販売添付の差し替え。②の判定内容と③の実行は、その時点で改めて運営者が決める (順序の承認であり、差し替えそのものの承認ではない)
- **観測 (2026-12-21)** 実行順①を実施 (2026-12-21): EXP-007 の期間別の証拠と欠測を MUNI-DATA-PRODUCT-PILOT-01 に記録した。販売 0 件・ランキングからのクリック率 0〜0.44% で、事前条件では停止に当たる。欠測は 12-13〜12-16 の4日 (W51 未取得)。判定の確定はオーナー
- **観測 (2026-12-21)** 2026-12-21 オーナー決定 (会話で「置いたままにする」): MUNI 製造品出荷額の note 有料記事は ¥1,980 のまま販売を続ける。EXP-007 は停止済み。価格実験 PRICE-MUNI-INDUSTRY-2026-11 は kept で閉じ、2027-01-05 の価格判断はしない。MUNI と同梱の DC-08 の納品候補 (candidate-20261221T0704Z) は販売添付の差し替え対象から外す (実機確認も不要)。ランキングの作成例への案内 (ranking-guidance の MUNI、enabled:false) は有効にしない
- **観測 (2026-12-22)** 2026-12-22 PRICE-DATA-PACK-2026-11 の 12/30 判定の手順: ① 土曜の定期収集 (12/26・1/2) で data/revenue/daily の note の観測範囲を 12/30 まで延ばす ② npm run products:rollout で P 系 13 件の 11-04 以降の販売数を読む ③ 事前条件 (5 件以上=継続、1〜4 件=価格か見せ方を 1 回変更、0 件=単体販売を止める) に当てる。12/18 までは 13 件すべて 0 件。観測が 12/30 に届かなければ判定を確定しない
- **観測 (2026-12-22)** 2026-12-22 オーナー決定 (会話で「書き換えて」): データ集 13 商品の 12/30 の判定をやめ、販売を続ける。見直しは閲覧の累計 300 回 (起点 2026-11-21) か 1 件の販売。上の 12/30 の判定の手順は使わない。条件と理由は PRICE-DATA-PACK-REVIEW-01

### [THEME-PARTIAL-COVERAGE-01] テーマの最新値が47県に届かない理由を調査ごとに照合する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npm run theme:portfolio:audit] [起票:2026-12-20] [領域:データ]

- **担当工程** [M] `theme-portfolio-manager` ホタテの最新年と対象海域を調査の原表で照合する。
- **対象** 12/20 取得の1,746件中、最新年の県数が47未満の78件を quality.json の findings (partial-coverage) から少ない順に確認。ホタテ2、昆布3、快晴日数と知事選投票率は各11。年別の県数、調査対象、秘匿、未実施、欠測を一次資料と比較する。
- **停止・完了条件** 全県調査でないものを0に補完しない。対象外等は根拠を残し、取り漏れは取得担当へ渡す。全件を分類し再監査で想定外の減少がないこと。アプリの表示変更は広告実験から分ける。
- **似たカードとの違い** テーマの県別の観測範囲。市区町村の一般世帯人員とテーマ表示の効果判定から分離。

### [AREA-FOLKTALES-03] 残り 44 県の昔話と伝説を書く
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [検証:npm run validate:area-databook --workspace=@stats47/data-configs] [起票:2026-12-20] [領域:サイト] [進行中]

- **担当工程** [S] `area-curator` 既に作業中の原票と県別索引を照合し、同じ県に重ねて着手しない。
- **前提**: AREA-FOLKTALES-02 のオーナー判定 (書き方・件数・字数を直すかどうか) を受けてから着手する。
- **やること**: 残り 44 県の `folktales` を、02 で決めた書き方・出典・gate のまま地方ごとに 4 回程度に分けて書く (1 回 = 1 PR)。県ごとのカードは作らない。
- **完了条件**: 47 県すべての editorial に `folktales` があり、`npm run validate:area-databook --workspace=@stats47/data-configs` と写し取り検査 (13 字以上の一致 0 件) が通る。本番反映の後、28 日後に GSC で「<県> 昔話/伝説/民話」の表示を読む行を improvement-triage 経由で `improvements.md` に渡した。
- **観測 (2026-12-20)** 決定 (2026-12-20 オーナー提案): 44 県も 02 と同じ振り分け (原資料探し = NotebookLM、下書き = headless claude -p か Codex、合否 = 決定的検査、Claude 本体は地方ごとの意味レビュー 1 回)。Agent tool で 1 県ずつ書かせない (CLAUDE.md と rules を毎回読み 1 件の費用が大きい)
- **変更 (2026-12-20)** 2026-12-20 オーナーが 02 を判定 (この形で進める)。北海道・東北から着手
- **観測 (2026-12-20)** 2026-12-20 北海道・東北6県を記入 (13話、出典はhttpsの公的・大学・観光協会ページ。写し取り検査0・validate error 0)。宮城の昔話は登米市「竜宮童子」、鶴女房(南陽市)はhttpsの出典なしで見送り。索引の書いた話19件をwrittenに
- **観測 (2026-12-20)** 2026-12-20 関東7県を記入 (17話、出典は茨城県民話アーカイブ・各市町の公式ページ・岩殿観音など。写し取り検査0・validate error 0)。千葉の真間の手児奈は入水の結末のため見送り。索引13件をwritten
- **観測 (2026-12-20)** 2026-12-20 中部8県を記入 (19話、出典は各市町村・県・観光協会・博物館の公式ページなど。写し取り検査0・validate error 0)。愛知の犬頭の白糸は犬の首を切る筋のため、岐阜のうそこき与太郎は人を川へ投げ込む筋のため見送り。索引13件をwritten。残りは近畿・中国・四国・九州沖縄
- **観測 (2026-12-20)** 2026-12-20 近畿 7 県 15 話を追加 (三重 3・他各 2)。索引の一致 5 件を written。写し取り 0・validate error 0・localhost 7 県で表示確認。check-datasets の error 1 は他変更の next-week.ts 由来 (SNS-NEXT-WEEK-DATA-PATH-01)
- **観測 (2026-12-20)** 2026-12-20 中国 4 県 9 話を追加 (鳥取 3・島根/広島/山口 各 2)。索引の一致 9 件を written。写し取り 0・validate error 0・localhost 4 県で表示確認。般若姫物語・耳なし芳一は筋に死や暴力が要るため見送り
- **観測 (2026-12-20)** 2026-12-20 四国 4 県 (徳島・香川・愛媛・高知) に 8 話を追加。写し取り検査 0 件・validate error 0・localhost 4 県で節を確認。金長物語 (阿波狸合戦) は戦いと死で終わるため外した。残りは九州・沖縄 8 県
- **観測 (2026-12-20)** 2026-12-20 九州・沖縄 8 県 (40000-47000) に昔話・伝説を各 1 話追加。写し取り検査 0・validate:area-databook error 0・localhost で 8 県の節と目次を確認。これで 47 県すべてに節が出る。残りは本番反映後 28 日の GSC 観測の引き渡し
- **観測 (2026-12-20)** 2026-12-20 オーナー判断: GSC 観測の行は本番反映の後に improvement-triage 経由で improvements.md へ渡す (反映日から 28 日後に「<県> 昔話/伝説/民話」の表示を読む)。反映前は渡さない

### [MUSE-DRAFTS-INTAKE-01] Muse の照合済み原稿 4 本を contents/blog へ取り込み、照合・critic・公開前の検査を通して公開する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-12-20] [領域:サイト]

- **担当工程** [S] `blog-editor` 4本の原稿と公開済み記事の重複を照合する。
- **起点**: Muse の週次提案 #1452 (2026-12-20) の照合済みの原稿 4 本 (老後の固定費・分母を変えると順位が変わるシリーズ・順位の変動・実質換算) と、#1447 のコンテンツ展開の案。
- **事実**: 原稿は Muse 側の `~/workspace/drafts/publish-ready/` にあり、この Mac には無い (2026-12-20 確認)。Muse の照合は証拠として扱わず、こちらの R2 の値と出典で照合し直す。
- **次**: 原稿を受け取り、時期が限られる老後の固定費 (介護保険料の第 9 期は最終年度) から、照合・blog-critic・公開前の検査を通す。
- **完了条件**: 4 本が公開されるか見送りの理由が書かれ、公開した記事の 28 日後の判定の行が improvements にある。
- **起票元** Muse 週次提案 (2026-12-19)
- **観測 (2026-12-20)** 2026-12-20 このカードに Muse の #1452 と #1447 (老後の固定費・順位の変動・実質換算) を集めた。#1447 の P2 と季節の定番記事は題材のキューの候補に留める (2026-12-20)

### [LOCAL-FINANCE-CITY-TREND-01] 市区町村の財政のページに、照合済みの値から推移の図を出す
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-19] [領域:データ]

- **担当工程** [M] `snapshot-exporter` 照合済みの市区町村の財政 5 指標 (R2 `app/stats/<key>/cities.json`) から、県ごとの市区町村の推移の小さな派生ファイルを作る生成スクリプトを書き、手元で 1 県分を作る。
- **起点**: #1389。県の財政のページ (`/areas/<県>/local-finance`) の 4 比率には 2020〜2024 年度の推移と 47 都道府県の中央値の破線を入れた。市区町村のページ (`/areas/<県>/cities/<市区町村>/local-finance`) には推移の図が無い。
- **入れない理由 (2026-12-19 実測)**: ① サイトが持つ市区町村の決算カードの写し `apps/web/public/finance-cards/cities/*.json` は将来負担比率の「―」を 0 で持つ (2024 年度 946 団体)。照合済みの値と比べると、泊村の 2020 年度の経常収支比率 (0 と 39.4)、鴨川市・水上村・座間味村の 2023 年度の実質公債費比率が食い違う。この写しで図を描かない。② 照合済みの R2 の cities.json は 1 指標 4〜14 MB で、市区町村のページごとに読むとサーバーの CPU が重い。
- **次**: `LOCAL-FINANCE-METRICS-01` の取り込みが本番に入ったあと、県ごとの推移の派生ファイル (R2 の regenerable) を作り、市区町村のページにその町・同じ類型の中央値・全国の中央値の線を出す。`public/finance-cards/cities` の写しは、使う所が無ければ消すか、照合済みの値から作り直す。
- **禁止**: 照合していない写し (`public/finance-cards/cities`・`similar-averages.json`) の値を画面に出さない。
- **完了条件**: 市区町村の財政のページに、照合済みの値からの推移の図が出て、localhost で 1 団体の値を原典と照らした記録がある。
- **観測 (2026-12-19)** 2026-12-19 オーナー判断: 2022 年度までの図を先に出さず、LOCAL-FINANCE-METRICS-01 の取り込みが本番に入ってから、2024 年度までの照合済みの値で作る。
- **観測 (2026-12-20)** 2026-12-20 実装を worktree ブランチへコミット (未 push・未デプロイ)。生成 packages/ranking/src/scripts/generate-city-finance-trend.ts → app/areas/<県>/cities/local-finance-trend.json (deploy-workers の exact manifest・sync-snapshots city-finance-trend に配線)。localhost (R2 中継) で /areas/01000/cities/01403/local-finance の図と、泊村 2020-2024 経常収支比率 39.4・46.8・44.5・47.8・52.8 が cities.json と一致することを確認。残り: 本番デプロイ後に本番の同ページで確認。類型の名前だけ public/finance-cards/cities の写しから引く (数値は読まない) ので、写しを消すなら類型の出どころを決める
- **観測 (2026-12-20)** 2026-12-20 実装を develop に取り込んだ (a76867741)。派生ファイル app/areas/<県>/cities/local-finance-trend.json はデプロイのたびに作る配線 (deploy-workers.yml)。泊村の経常収支比率・八千代市の実質公債費比率・全国の中央値 91.5 が cities.json と一致。未決: 「同じ類型」の名前だけを照合していない写し public/finance-cards/cities の type から団体名で引いている (数値は読まない)。写しを消す前に類型の出どころを決める (ingest-settlement-card.mjs が読む類型を保存する案)。data-refresh の市区町村の範囲には生成を足していない。本番で 1 団体の図を確かめるのは次のデプロイの後
- **観測 (2026-12-20)** 2026-12-20 オーナー決定: 推移の図の「同じ類型」の類型の名前は、決算カードの写し public/finance-cards/cities の type から引いてよい (数値は写しから読まない禁止はそのまま)。写しを消すときは先に類型の出どころを用意する

### [GSC-COV-SITEMAP-20261219] GSC 是正: sitemap に無い未登録ページ 10 件を sitemap へ載せるか noindex にする

タグ: [インフラ・計測] [種類:改善] [実行:sweep] [検証:node .claude/scripts/gsc/build-coverage-queue.mjs --assert-handled data/gsc/coverage-remediation/backlog-batches/GSC-COV-SITEMAP-20261219.txt] [起票:2026-12-19] [領域:サイト]

- **担当工程** [S] `gsc-analyst` 是正キューの対象とサイトマップの掲載条件を照合する。
- **自動起票**: `sync-coverage-backlog.mjs` が是正キュー (`data/gsc/coverage-remediation/coverage-remediation-queue.json`) の pending から作った。対象 URL の一覧は `data/gsc/coverage-remediation/backlog-batches/GSC-COV-SITEMAP-20261219.txt`。手順の正典は `.claude/skills/analytics/gsc-coverage-remediation/SKILL.md` Phase 4。
- **対象**:
  - https://stats47.jp/api/geo/history/airport/pref/06.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-14)
  - https://stats47.jp/api/geo/history/airport/pref/11.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-15)
  - https://stats47.jp/api/geo/history/airport/pref/13.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-15)
  - https://stats47.jp/api/geo/history/airport/pref/18.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-13)
  - https://stats47.jp/api/geo/history/airport/pref/21.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-15)
  - https://stats47.jp/api/geo/history/airport/pref/29.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-13)
  - https://stats47.jp/api/geo/history/airport/pref/40.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-15)
  - https://stats47.jp/api/geo/history/airport/pref/42.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-14)
  - https://stats47.jp/api/geo/history/airport/region/kinki.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-13)
  - https://stats47.jp/api/geo/history/expressway/national.topojson (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-12-15)
- **次**: 200 を返すが sitemap に無く、Google も登録していない。sitemap の生成元 (`apps/web/src/app/sitemap.ts` と参照している config) で除外している理由を読み、`--probe <url>` で本文量を見て、検索に出す価値があれば sitemap へ載せ、薄い・重複なら noindex にする。同じ種類の URL は同じ規則で揃える。
- **記録**: 直した URL は `node .claude/scripts/gsc/build-coverage-queue.mjs --mark-in-progress <url> --note "<何を変えたか>"`、対応不要と判断した URL は `--mark-by-design <url> --note "<理由>"`。まとめて付けるときは `@data/gsc/coverage-remediation/backlog-batches/GSC-COV-SITEMAP-20261219.txt` を渡す。本番反映後は日次の URL Inspection が登録を確かめて done にする。
- **停止条件**: Indexing API を使わない。本番 deploy・R2 push をしない。判断できない URL は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全 URL が pending でなく、done 以外は理由 note 付き)。

### [LOCAL-FINANCE-METRICS-01] 市区町村の財政 5 指標を、決算カードと健全化判断比率から最新年度まで延ばす
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:node --test packages/ops/src/open-data/__tests__/settlement-card.test.mjs] [起票:2026-12-18] [領域:データ] [待ち:判断]

- **担当工程** [S] `open-data-curator` リリース後に `open-data-source-archive.yml` を `soumu-local-finance` で起動し、`data/open-data/snapshots/` に 9 データセットの sha256 が書かれたことを確かめる。

- **起点**: #1389 の照合 (`data/reviews/analyses/2026-12-18-local-finance-verification.md`)。サイトの市区町村の財政 5 指標は e-Stat の社会・人口統計体系が出どころで 2022年度まで、特別区 23 区は財政力指数と実質収支比率が無い。決算カードは令和6年度、健全化判断比率は令和7年度まで公表済みで、2022年度の値は全件一致した。
- **判断 (2026-12-19 オーナー)**: ① 同じ指標に 2023・2024 年度を足す (都道府県の財政 4 指標も同時に)。出典は年を添えて表示する。② 特別区は未決。取り込みは 2022 年度までの公開値の扱いに合わせ、財政力指数・実質収支比率を null のままにしている (足すならオーナー判断)。
- **済**: 取り込みの経路 (`packages/ops/src/open-data/ingest-local-finance-years.mjs`・`external-metric-ingest.yml` の `local-finance-years`) と、e-Stat の再取り込みが足した年を消さない補完 (`supplementalSources` の `retained-published`)。9 指標の定義は 2024 年度まで。手元の原本で 9 ファイルを作り、事前の差分と全行一致・上げる前の検査 PASS。
- **次**: main へ出たあと ① `open-data-source-archive.yml` で決算カード 3 年度・基礎数値 2 年度を保全 (snapshots に sha256) ② `external-metric-ingest.yml` を `local-finance-years`・dry run で起動して差分を確認 ③ オーナー承認後に dry_run=false (R2 の正本の上書き) ④ 毎年の公表の検知を公表暦か source-watch に 1 行足す。2025 年度の健全化判断比率 (公表済み) を足すかは別判断。
- **禁止**: 照合 (基礎数値・前年度カード) を通らない値を書かない。既知の誤り 3 件以外の食い違いで止まる取り込みの判定を緩めない。
- **完了条件**: 市区町村の財政 5 指標の最新年度が原典の公表と同じ年度になり、取り込みの照合が PASS の記録を残している。
- **起票元** #1389
- **観測 (2026-12-19)** 2026-12-19 オーナー「推奨案で全部進めて」: 取り込み (#1400) と県の推移の図 (#1402) は develop に入った。本番は翌日 (2026-12-20) 以降のまとめたリリースで出す。特別区の財政力指数・実質収支比率は null のまま、2025 年度の健全化判断比率は今は足さない。main に出たら保全 → dry run → 承認 → 本実行の順。
- **観測 (2026-12-19)** 2026-12-19 オーナー「進めてデプロイまでやって」: ① open-data-source-archive.yml (source:soumu-local-finance) を試行 (run 50446656950・9 データセットとも原典に届く) のあと本実行 (run 50447444599)。9 データセットの sha256 を data/open-data/snapshots/ に記録した (4380e3c04)。② external-metric-ingest の local-finance-years の試行 (run 50450155482) は「原本が保全されていない」で止まった。取り込みは main を checkout して snapshots を読むため、保全の記録を main に出してから試行し直す
- **観測 (2026-12-19)** 2026-12-19 本番反映: 保全の記録を main に出し (PR #1436)、取り込みを試行 (run 50454017855・照合 PASS・既知の食い違い 2 件を保持) のあと本実行 (run 50455090681・9 ファイル uploaded)。派生データを作り直し (data-refresh run 50456166575・ok=4 fail=0・Workers Cache の消去も成功)。公開 R2 の観測値・ランキング・項目データは 9 指標とも最新 2024 年度。本番のページは市区町村 3 件と県の current-balance-ratio・future-burden-ratio が 2024 年度。県の fiscal-strength-index-prefecture・real-public-debt-service-ratio の 2 ページは、作り直しの前に描画した ISR のエントリ (x-nextjs-cache: HIT・revalidate 86400) が残り「最新 2022年度」のまま。data-refresh は Workers Cache だけを消し ISR のエントリを消さない (purge-isr-routes.ts はブログの workflow にしかつながっていない)。2026-12-20 16:00 JST 以降に 2 ページを取り直し、2024 年度に変わらなければ data-refresh に対象ページの ISR の消去を足す。残り: ④ 毎年の公表の検知を公表暦か source-watch に 1 行足す
- **観測 (2026-12-19)** 2026-12-19 県の 2 ページ (fiscal-strength-index-prefecture・real-public-debt-service-ratio) の ISR の保存版を R2 から消したが、各データセンターの控え (寿命 = revalidate 86400 秒) が旧版を返し続ける。デプロイ (06:26Z) の描画なので 2026-12-20 06:30Z (15:30 JST) ごろに切れる見込み。即時に出すには main の再デプロイ。詳細は CI-TOOLING-FOLLOWUP-04
- **観測 (2026-12-20)** 2026-12-20 Muse #1413: 1 人当たりの地方税・法人分・固定資産税のランキングは、既存の per-capita-fixed-asset-tax-pref-municipal・municipal-resident-tax と財政の章で足りるかを確かめ、足りない税目だけを指標を延ばすときに足す

### [LOCAL-FINANCE-KDP-01] 議員向けの地方財政の本 (共通の基礎と県別版) と、サイトの入口を作って出す
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-12-18] [領域:商品] [待ち:承認] [待ち:判断]

- **検査 2026-12-19** develop de79407d3 で `node .claude/scripts/lib/check-maintenance-debt.cjs --baseline` が `[SITE_IDENTITY_LITERAL] .claude/scripts/analysis/local-finance-book.ts:316` で失敗。生成処理側で固定URLを共通設定 SITE.origin に寄せ、リンク先が不変かつ同検査が通ることを確認する。 [CI 50413528904](https://github.com/uruhayato373/stats47/actions/runs/50413528904) では同じ生成元が `node packages/area/scripts/check-area-year-entrypoint.mjs`（県コード・県数の直書き）と `node .claude/scripts/lib/check-datasets.mjs`（358行の固定パス、K-S1-17 の data/facts.json と links.json の配置）でも失敗。共通の地域関数と台帳の参照・保存規約にそろえ、3検査で再確認する。
- **担当工程** [M] `kindle-publisher` 共通の基礎 9 章のうち 1 章を書き下ろし、書き下ろし比率の検査に通す。

- **起点**: issue [#1389](https://github.com/uruhayato373/stats47/issues/1389) と追記 (県別版・原典の保存・毎年の改訂)。
- **済み**: 原典の台帳と照合つきの取り込み (commit 864fd7ba9)、照合の記録 `data/reviews/analyses/2026-12-18-local-finance-verification.md`、本と入口の設計 `data/reviews/analyses/2026-12-18-local-finance-kdp-plan.md`、入口の下書き 2 本 (`contents/blog/settlement-card-five-numbers-municipal`・`fiscal-strength-vs-current-balance-municipal`、published: false、quality-gate の止める指摘 0)。
- **オーナーの判断**: ① シリーズの ID と価格 ② 試作の 3 県 (北海道・長野・埼玉、差し替え候補は福岡) ③ 副業の許可の範囲 (本人の手続き) ④ 入口の記事の公開と比較ページの実装の可否。
- **次**: 判断が出たら、共通の基礎の章を `packages/product-factory/src/channels/kindle/manuscripts/<id>/` に書き下ろし、試作の 3 県の章を設計案のひな形で書く。記事は図の 3 点セットと critic の PASS を付けてから公開に回す。
- **禁止**: 書籍の文章・図を写さない。特定の自治体・政策を評価しない。兵庫県版は出さないか最後。KDP への出版・記事の公開・X と note への投稿はオーナーの承認まで行わない。
- **完了条件**: 共通の基礎と試作 1 県の原稿が書き下ろし比率の検査を通り、EPUB が生成でき、オーナーが出版の可否を判断できる状態になる。
- **起票元** #1389
- **観測 (2026-12-18)** 2026-12-18 オーナー判断で試作に兵庫県を加え 4 県 (北海道・長野・埼玉・兵庫)。兵庫県の章は公開値と全国・同じ型との比較の事実だけ、県そのものは数字の位置まで、「本人の確認が要る」と印を付けてほかの県より先に公開・出版しない (設計案の兵庫県の節)
- **観測 (2026-12-19)** 2026-12-19 全国版1冊に組み直し、K-S1-17 の原稿下書き全15章・図6・47県の要約・導線(links.json・入口ページ案・QR14)を develop へ。書き下ろし比率100%・58,179字。残り: 書き下ろし章の図がEPUBに同梱されない(build-book.ts は blog 章の画像だけ詰める)・カタログ未登録(題・価格・表紙・design はオーナー判断)・兵庫県の節の本人確認・入口ページの実装と公開承認

### [REGIONAL-AD-YIELD-01] 市区町村ランキング・地図・調査ページの広告収益を分け、公開時期別に集客を比較する
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-12-18] [領域:サイト]

- **観測** 2026-12-18。packages/ops/src/metrics/page-type.mjs の classifyPageType で /municipalities/ranking/total-population と県内版、/survey/census、/geo/population-flood-risk がすべて other。根拠は data/reviews/analyses/2026-12-18-regional-coverage.md。
- **担当工程** [M] `ga4-analyst` 旧分類を再集計できる内訳を追加。全国市区町村・県内市区町村・GIS・調査別を分け、同期間の広告収益とPVを週次保存。実公開日と同時期の未拡充群を使い、検索流入と公開後28日・56日の収益差を読めるようにする。
- **停止条件** 旧集計の遡及按分、未収録のゼロ補完、国内PVと全世界収益の混用、対照のない増分の断定をしない。
- **完了条件** パス別テストで重複なし、旧分類へ合算可能、週次集計と管理画面で期間・母数・欠測が一致。過去の履歴を壊さない。
- **観測 (2026-12-18)** 掲載面 (ページ種別の内訳 19 区分) を足した。分類は packages/ops/src/metrics/page-type.mjs の classifyPageSurface で、親のページ種別は classifyPageType と必ず一致する (page-surface.test.mjs で固定。ページ種別とその履歴・収益の重みは変えていない)。週次は fetch-adsense-page-types が同じ GA4 の行から snapshots/<週>/page-surfaces.csv を書き、metrics:digest が data/adsense/history-page-surfaces.csv と LATEST.md の節を作る。過去は按分せず GA4 から同じ窓で取り直した (--surfaces-only。W43〜W49)。W45〜W49 は種別ごとの差 0、W43・W44 は 11-12 のテーマの分類変更より前の記録なので地域とテーマの間で差が出る (記録は書き換えていない)。W46〜W49 の実測: 合計 3,761.98 円のうち全国市区町村ランキング 363.39 円 (5,690 PV)・県内市区町村ランキング 244.12 円 (2,684 PV)・調査 46.23 円 (834 PV)・GIS データ 22.90 円 (444 PV)・GIS 分析 2.59 円 (651 PV・広告の表示 59 回)・市別テーマ 0 円 (160 PV・広告の表示 0 回。原因は未確認)。残り: 管理画面への表示、GSC の検索実績を同じ掲載面で集計、公開日 (公開バッチ) 別の 28 日・56 日の比較、CI の定期実行で page-surfaces.csv が書き戻されることの確認
- **観測 (2026-12-18)** 管理画面 /strategy/revenue に「掲載面別 (直近 4 週の合算)」を出した。集計は CLI (npm run adsense:surfaces) と同じ関数 summarizePageSurfaceWindow・attachSearchToPageSurfaces で、W46〜W49 は合計 3,761.98 円 / 62,494 PV で両者が一致 (2026-12-18 に画面と CLI を突き合わせ)。同じ週の検索実績 (GSC のページ別・確定 7 日) を掲載面ごとに並べた: 都道府県ランキング 6,442 クリック、ブログ 4,256、全国市区町村ランキング 1,363、県内市区町村ランキング 1,257、県別テーマ 968、市区町村ページ 771、調査別 123、GIS 分析 96。収益 (GA4・全世界) と検索 (GSC のページ単位) は母集団が違うので割り算の列は作らず、ページ別の写しが無い週は 0 にせず未取得と出す。残り: 公開の束ごとの 28 日・56 日の比較と、週次 CI の定期実行が page-surfaces.csv を書くことの確認 (次の金曜の fetch-metrics-weekly の後)
- **観測 (2026-12-20)** 管理画面ホームと週次選定を掲載面単位で統一。/strategy/revenue?tab=pages に公開ID別の検索・国内PV・広告実績を追加。次の本番週次取得後に非公開R2の書込・読戻し、同週の表示と欠測率を照合する。保存警告・集計版ずれ時は判定を止める。未収録期間は按分しない。公開時期別28日・56日の検証は既存の完了条件に従う。
- **観測 (2026-12-20)** W43〜50の全19区分が再取得と一致。県別市区町村・地図を索引に加え、W50で収益99.99%、閲覧98.55%を照合。W43〜45はGSC確定7日CSVなし。欠測列を補完しない。次は既存週次CIの書込と28日・56日の比較。
- **観測 (2026-12-25)** TRAFFIC-3D-01 / P0 12/25。県内版を公開10・90・461・159指標に分け、全国745・県内32,787を起点に公開経過日と学校2指標の構成を比較。TRAFFIC-CITY-01 と TRAFFIC-ADMIN-01 へ区分・期間・欠測を共有。未取得の広告実績は配分しない。

### [ESTAT-REGION-META-01] e-Statの地域軸判定で産業コードを県と誤認する問題を直し、小地域とファイルの未収録分を分ける
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-18] [領域:データ]

- **観測** 2026-12-18。packages/estat-api/src/catalog/normalize.mjs の has47Pref は同一軸の一致40件が閾値。0004065579 cat03 の01000は全産業でも県コード47個一致、0004069458 は品目・年・地域の複合軸。小地域7,535表は通常一覧と別。根拠は data/reviews/analyses/2026-12-18-regional-coverage.md。
- **担当工程** [M] `estat-researcher` 上の2表と住民移動0004044331で地域名・コード対応と複数軸を検証。data-ingester が候補と47県実数充足を分け、通常・searchKind=2・ファイル名簿の母集団、更新日差、廃止候補を別々に出す。0004026922 の旧表を次版へ自動で切り替えない。
- **停止条件** 地域の意味や単位・時点を確定できない表は保留。全表の値取得や無断公開はしない。
- **完了条件** 偽陽性・コード重複・2軸・複合軸の回帰試験が通り、区分別の掲載差と再調査件数を再計算できる。
- **観測 (2026-12-18)** 地域判定を直した (packages/estat-api/src/catalog/normalize.mjs の summarizeMeta)。has47Pref は「47 県の比較軸と確かめた」ときだけ真 (県コード 40 以上 + コードと正式な県名の組 40 以上 + 重複なし + 地域を表す軸名 + 地域軸が 1 つ)。候補は regionStatus (confirmed / candidate / none) と regionReasons (軸ごとの理由) に残し、カタログの索引にも保存する (catalog.mjs。既存の索引は次の更新から入る)。areaKind は市区町村の表を従来どおり municipality に保ち、県の候補は prefecture-candidate。実物のメタで確認 (getMetaInfo): 0004065579・0004065580 は産業分類の軸が県コード 47 個と一致するが名称の組は 0 で none、0004069480・0004069479・0004069458 は複合軸の候補 (分類名に県名 47)、0004044331 は移動前と移動後の 2 軸で候補、0004026922 は getMetaInfo が応答なし (後継へは切り替えていない)。取り込み中の 222 表を修正の前後で比べた: 確認済みのまま 156、市区町村のまま 33、none のまま 13、取得できず 4、県の候補へ変わったもの 16 (うち旧判定が真だったのは 3 表: 0003423613 人口移動の 2 軸・0004005665 本所所在地の軸と地域の 2 軸・0003130816 港湾の軸)。この 3 表を使う 16 指標は areaAxis を宣言していないので、表の写しと棚卸し (estat-table-snapshot / estat-table-inventory。手動の道具) は県の軸を持たない表として扱う。残り: 16 指標に areaAxis を宣言する、通常・小地域 (searchKind=2)・ファイルの 3 つの母集団の件数を別々に出す、34,879 表の候補を regionStatus で再判定する (カタログの次回更新で新しい項目が入ってから)
- **観測 (2026-12-18)** 残りを詰めた (2026-12-18)。(1) 判定が confirmed から候補に変わった 3 表 16 指標に areaAxis の宣言は要らない。0003423613 (移動前の住所地) と 0004005665 (本所の所在地) は第 2 の地域らしい軸を持つだけで、指標は従来どおり area 軸で取り、表の写しの道具も area 軸を常に地域として扱う (table-partitions.ts:57)。0003130816 は港の表で県の表ではない。(2) 公開カタログは表が更新されたときしかメタを取り直さないので、旧規則の判定 (コード一致だけの 47 県) が残り続ける。buildPlan に「regionStatus を持たない保存済みメタを取り直す」順番待ち (rejudgeRows) を足した。新規・更新・再試行の後ろに並び、47 県と数えていた表 → 地域を読めなかった表 → 残りの順に、月次の時間予算の余りで数回に分けて進む。取得に失敗中・隔離中の表は並べない。月次 workflow (estat-catalog-monthly.yml) は develop を checkout するので、次の定期実行 (毎月 2 日 18:00 UTC) から動く。完了の確認: run のログの rejudge= が回を追って減り、公開カタログの表行に regionStatus が付く。(3) 通常・searchKind=2・ファイルの 3 母集団を分けた報告は未着手
- **観測 (2026-12-22)** 回帰テスト43件は通過。公開カタログの最終更新は2026-12-03で、regionStatus の再判定は次の月次 run (2027-01-02 18:00 UTC) から。3つの母集団の件数を分ける報告は、その後に作る
- **観測 (2026-12-22)** 2026-12-22。47 県が「青森」のような短い名前の軸 (例 0004025792) を summarizeMeta が none と判定する。漁業センサスなど、市区町村名が分類軸にある表を市区町村の値として取り込む経路が無い (area-axis.ts は県だけ)。該当の表は data/estat/table-decisions の hold
- **観測 (2026-12-24)** 2026-12-24。一般の表 227,329 件・小地域 7,535 件・ファイル提供 751 調査に採否か保留の理由を付けた (npm run estat:tables)。保留は一般 2,880・小地域 1,208・ファイル 421。ファイルの 382 調査は表の題に県の語が無く中を開いていない。集落営農数は地域の形の検査に落ちたため保留
- **観測 (2026-12-25)** 2026-12-25。公共工事の受注額 7 指標 (construction-contract-*、公開中・2023年) が参照する e-Stat の表 0003458635 は、公開画面が「お探しのページは見つかりません」になる。値は R2 にあるので表示は変わらないが、次の取り込みは失敗しうる。後継の表を探して差し替える

### [SURVEY-SPEC-EXPAND-01] 統計調査ごとの仕様を台帳にまとめ、ランキング・ブログ・テーマ・調査ページへ展開する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [待ち:判断] [起票:2026-12-14] [領域:データ]

- **12/20 整理** 年表記の初回反映済み。再取得は data-refresh.yml の対象を限定する。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [M] `survey-curator` 水道統計の公式HTTPS原典と調査仕様を確認し、未確認の仕様を推測で埋めない。
- **市区町村への配線 (12-15・ローカル)** 公開中の調査一覧から34ハブで725指標、県版のない放送受信契約数統計要覧は一覧から2指標へ直接誘導。全727指標の原典は共通 resolver で解決。公開後に学校基本調査・社会福祉施設等調査のリンク先と survey_ranking の送客を確認し、市と県を URL で分けて集計する。
- **一覧** `npx tsx packages/ranking/src/scripts/build-survey-spec-report.ts --json` で調査別の仕様と欠けを出す。12-15 再集計で有効指標あり152調査、テーマなし36・ブログなし41・年区分混在23。household-survey は kakei-chousa に集約する。地方公営企業決算状況調査のURLは必要に応じて親 00200251 に tstat=000001125335 を追加する。
- **段 2 は 29 調査まで済み (2026-12-15)**: `surveys.editorial` に `spec` (方法・頻度・年次の値の期間・基準日・対象・確かめたページと日付) を足し、表示回数の上位 30 のうち 29 調査に書いた。編集情報の無かった 12 調査には survey-curator が要約・問い・注意点を足した (entry は 104 件)。患者調査には実施周期 (3 年・2020 年) も書いた。年度末現在の値は、出典が年度で呼ぶ調査 (公共施設・都市公園・風力) は期間を年度にして基準日に年度末と書き、出典が日付と年で呼ぶ調査 (都市計画現況調査) は時点にした。
- **段 2 の残り 1 調査 (水道統計)**: 仕様を書いた資料は日本水道協会の PDF (`http://www.jwwa.or.jp/info/pdf/suidou_statistics_search.pdf`・`suidou_statistics_r04.pdf`。全国の水道事業体に調査・毎年度末現在) だけで、同じ PDF は https で応答しない。台帳の出典は https に限るので書いていない。国土交通省の「水道の基本統計」のページには仕様の記載が無い。https の公式の出典が見つかれば書く。
- **仕様の読みに幅が残る項目 (2026-12-15)**: ① 家計調査の年次の値は、統計局の概要の「年平均（品目別は年計）の結果をまとめた家計調査年報を翌年6月ごろに刊行」から暦年とした (「1〜12月」と書いた文言は読めていない) ② 健康保険組合事業年報は公式の統計名ではなく、正式名は「健康保険・船員保険事業状況報告」(e-Stat 00450483)。調査マスタの名前を直すかを決める ③ 風力発電は NEDO が「毎年度」公表と書くが、公開は 2018 年 3 月末時点で止まっているので頻度を不定期にした ④ 国民健康・栄養調査の都道府県別の結果は平成 24 年・平成 28 年・令和 6 年の拡大調査だけ (令和元年・令和 7 年は未確認) ⑤ 資源エネルギー庁の概要のページは機械の取得を止めており (AWS WAF)、トップページと e-Stat の説明だけを根拠にした。
- **年区分** 患者調査・介護サービス施設等の暦年表記を是正。3月31日・4月1日時点は機械的に食い違いに数えない。詳細は12月15日の履歴。
- **未確認** 公開済みのブログ記事 (R2) に同じ指標を「年度」と書いた文が残るかを確認する。
- **転送済みのキーが公開中のまま (2026-12-15 survey-curator の報告・未確認)**: 地域保健・健康増進事業報告に結ばれた `dental-checkup-persons-per-1000` と `dental-guidance-persons-per-1000` は `ranking-redirects.json` で転送済みだが、公開中の指標として調査に結ばれている。転送済みのキーを公開中の指標から外すかを確かめる。
- **段 2**: 欠けを埋める項目 (対象と分母・実施周期・公表月・標本か全数か) を `surveys.editorial` の Schema に足し、表示回数と指標数の多い順に 30 調査を埋める。出典の URL と確認日を付け、確かめられない項目は書かない。
- **段 3 (コードだけで出せる展開)**: 調査ページに仕様の欄と関連記事 (`taxonomy.json` の blogSlugs から導出)、ランキングページに調査の注意点、ブログの指標定義シートに仕様を足す。公表暦を埋めた調査は `annual.md` の取り込みカードに使う。
- **段 4 (書く展開)**: テーマの無い調査（12-15 時点で36）をテーマ候補として theme-designer に渡す。順位 5〜15 位で CTR の低い調査ページの題と説明を直す。
- **完了条件**: 段 1 の一覧が出る。段 2 の 30 調査で `npm run check-datasets` が通る。段 3 が localhost で確認でき、調査ページ・ランキングの vitest が通る。効果の観測は improvement-triage 経由で `improvements.md` へ渡す。
- **禁止**: 仕様を出典なしで書かない (`evidence-based-judgment.md` 状況 2)。調査ごとの薄い自動生成ページを増やさない。同じ調査に 2 つ目のハブを作らない。本番反映はオーナーの指示で行う。
- **観測 (2026-12-15)** 調査仕様の判断が必要な点は待ちを維持。市区町村導線の公開前後の照合は MUNI-THEME-METRICS-01 に一本化。調査別の展開先は `npx tsx packages/ranking/src/scripts/build-survey-spec-report.ts --json` と `npm run estat:coverage` の surveys.csv・metrics.csv を調査IDと既存キーで照合。テーマなし36・ブログなし41は重複を除き、既存の県データブック・地域テーマ・記事を優先。検索意図、実測、原典がそろう調査から1件、既存ページへの追記か新規の要否と双方向のリンク先を記録。公開後は保存済みの survey_ranking を県と市で分け、記録がなければ未観測とする。
- **観測 (2026-12-16)** 2026-12-16: 本番の /ranking/treatment-rate-asthma-inpatient に「2023年度」が残るのは、よくある質問の回答文 (AI 解説) だけ。配信データは「2023年」。解説を作り直すか年の書き方を直す
- **観測 (2026-12-18)** 本番照合。調査台帳159中サイトマップ151、差8は household-survey が301、emergency-rescue-status は200、残り6は404。6件は新設・項目欠落・一覧からの直接誘導を分けて扱い、公開済み表示の条件を再確認する。data/reviews/analyses/2026-12-18-regional-coverage.md 参照。
- **観測 (2026-12-18)** 2026-12-18 拡充候補の「調査未解決」204 件のうち 52 件に調査の対応を足した (調査マスタに 7 行、原典名の対応に 12 行。e-Stat と各省庁の公式ページで作成機関を確認)。残り 152 件は作成機関を公式に確かめていない (事業年報 53・公害苦情 16・運転免許 12・建築統計年報 11 ほか)。消防年報 10 件は、行政業務の集計を調査に結ばないと固定したテスト (licensed-retirement-ratchet) と衝突したので足していない。足した 7 行にも行政業務の集計に近いもの (食中毒統計・建築物滅失など) があり、同じ方針との整合は未判断。監査 (audit-indicator-expansion.mjs) は観測ファイルが要るので再実行していない

### [CULTURE-RANKINGS-01] 文化・観光の都道府県ランキング (文化財・温泉・寺社) を出し、需要の高いものを記事と画像にする
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-12-12] [領域:サイト] [待ち:承認]

- **担当工程** [S] `open-data-curator` 伝統的工芸品の一覧1版の取得可否と県別集計の可否を確認。
- **分割順** 原典と採否 → 本番の指標・記事確認 → 既存の効果判定。一度に1工程だけ進め、検証結果を同じIDに戻す。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 世界遺産・日本遺産は件数が少ないので見送る。伝統的工芸品は Mac から一覧の取得を試す。
- **採るもの**: 文化庁の指定件数 Excel (国宝・重要文化財・登録有形文化財・重伝建・史跡名勝天然記念物。2026-12-01 現在)、環境省「温泉利用状況」(温泉地数・源泉数・湧出量・宿泊利用人員。平成10〜令和6年度)、文化庁「宗教年鑑」(神社・寺院・教会の宗教法人数。令和6年末)。台帳は `data/open-data/catalog/datasets.json` の `bunka-cultural-property-counts-by-prefecture`・`env-onsen-usage-by-prefecture`・`bunka-shukyo-nenkan-by-prefecture`。
- **保留と理由**: 伝統的工芸品 (経産省の一覧 xlsx が curl に 403。取得手段を決める)、清酒の製造場数 (国税庁のサイトが 12-09 から停止中。復旧後に一次資料を探す)、世界遺産・日本遺産 (県別の表が無く件数が少ない。複数県の数え方を決める)、重要無形文化財の保持者など (需要が不明)。
- **完了条件**: 採った指標が本番の `/ranking/<key>` で 200 を返し、記事が公開され、28 日後の検索の表示を読む行が improvements.md にある。
- **記事 (2026-12-12)**: `contents/blog/national-treasure-important-cultural-property-prefecture/` を下書き (`published: false`、未 commit)。残り: (g) 東京が国宝 1 位の理由 (建造物か美術工芸品か) を元の xlsx の内訳で確かめる (h) 図の生成で、同点の県を丸めて下位 5 に 3 県しか出ない・`--with-map` が `--data-name` に追従しない (`generate-article-charts.ts`) (i) `article-factual-check.mjs` が記事内の別指標の値を主指標と照合して誤警告を出す (j) タグの台帳 `data/content/tags.json` に国宝・重要文化財・文化財が無い (k) 神社・寺と温泉の記事。
- **公開後の追加 (2026-12-13)**: (c) 湧出量を除く 11 指標に人口10万人あたり・面積100km²あたりの見方 (`normalizationOptions`) を足した。localhost で `/ranking/shrine-count?norm=per_population` が 47 行 (1 位 高知県) を返すことを確かめた。本番に出るのは次のリリースと、その後の `sync-snapshots.yml -f only=ranking-items` (R2 の item.json の作り直し) の後。効果観測の行は improvements.md の CULTURE-RANKINGS-EFFECT-01 (期日 2027-01-10)。審査の記録 (l)(n) は、再審査で BLOCK・MAJOR が 0 件で送り箱も片付いたので行わない。残るのは (b)(d)(e)(f)(g)(h)(i)(j)(o) と保留の出典。
- **(b) 原本の保存 (2026-12-13)**: 宗教年鑑・文化財の件数・温泉利用状況の 3 版を CI で非公開 R2 に保存し、台帳を archived にした (run 49074311991 / 49074599136 / 49074861660。CI の取得は手元の原本と全ファイルで大きさが一致)。残り: 取り込みの workflow (`external-metric-ingest.yml`) は main を checkout するので、main の台帳が旧い保存待ちの SHA のままだと `RestoreMismatchError` で止まる (run 49075646948)。次のリリースで develop の台帳が main に入ったら `gh workflow run external-metric-ingest.yml --ref develop -f ingest=culture-tourism -f dry_run=true` を流し、差分を見てから dry_run=false で R2 の観測値を CI 経由に置き換える。
- **(h)(i) の処置 (2026-12-13)**: (h) 上位・下位 5 の境界で同点の県が切れる図は、ランキング図の描画 (`apps/admin/lib/template-ranking-bars.ts` の `boundaryTieNote`) が小見出しに「42位は4県が同点（図は3県）」と自動で注記するようにした。公開済みの国宝の図は本文に秋田の注記があるので描き直さない。(i) 数値検査の警告は 3 本とも「要確認」で公開を止めない。中身は人口10万人あたりの値・別の年の値・別指標の値を主指標の実数と照らしたもので、照らし方を緩めると本物の誤りも見逃すため検査は変えない。直すなら、副指標の値を `data/<指標>-values.json` として記事に添え、検査がその指標名で照らす手順を `blog-data-schema.md` に書く。
  レビューは PASS (MINOR 6)。本文の 4 件 (参考数値の断り・源泉数の段差・宿泊の推移・比率の表現) は直した。推移図の副題が「年」で「年度」でなく欠測の注記も無い点は、図の作り直しで直す (未対応)。審査記録は公開後の決定に従う。
- 未決は宗教年鑑の時系列、温泉の1998・1999・2002年度の除外、施設の単位、東京の国宝の内訳と基準日、文化財タグ、図の副題と欠測。審査記録は公開後判断を優先。
- **変更 (2026-12-17)** 東京の国宝の内訳・基準日・温泉の除外年・タグは解けた。残り: 国宝の記事の書き直し案 (contents/blog) を公開版へ反映する承認と、次の本番リリースの後に external-metric-ingest を流して観測値を CI 経由に置き換えること。宗教年鑑の時系列は平成22年版以降なら同じ表で取れる (7 年版を抜き取りで確認)
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1437 地名の統計化 (郵便番号データの読みの多様性・れきちめ CC BY 4.0 の歴史地名の件数。「難読」と断定しない定義が条件); #1438 国宝・重文・史跡・社寺数はこのカードで進行中。新しいのは国指定文化財等データベースの分類別の地図と ColBase の画像の権利確認の 2 点; #1439 難読地名のクイズと回遊は #1437 の判定の後 (県別の薄いページは作らない); #1440 重要無形民俗文化財 (342 件) を候補に足す; #1441 妖怪の伝承 (日文研 DB) は許諾が無いので保留 (問い合わせはオーナーが決める。民話は 47 記事にしない); #1442 寺社 POI・埋蔵文化財・御朱印・民謡・方言は着手の条件つきで保留
- **観測 (2026-12-26)** 2026-12-26 TRAFFIC-3D-01 から引き継ぎ: 観光の早見表の企画 (国宝の記事への加筆) は、国宝の記事が 2027-01-24 まで観測中なので保留した。観測が終わったら、加筆するか、公開済みの travel-visitors-nights-spending-difference で足りるかを決める

### [MUNI-MOVERS-IN-DEF-01] 転入者数 (movers-in) の説明「外国人移動者」が値と合わない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-09] [領域:サイト] [待ち:承認]

- **担当工程** [S] `estat-researcher` 転入者数の現行表1年と外国人の取扱いを照合し修正文を決定。
- **検索対象** /municipalities/ranking/movers-in
- **証拠**: `data/metrics/movers-in.ts` は subtitle「外国人移動者」・description「転入した外国人移動者の年間人数」(社会・人口統計体系 `A5103`)。市区町村の値は 2024 年の大阪市 203,003 人・横浜市 194,028 人で、外国人だけの転入と読むと大きすぎる。2026-12-09 の市区町村解説の審査が MAJOR で止めた (解説は未作成)。
- **[仮説]** `A5103` の項目名は「転入者数（外国人移動者を含む）」で、subtitle の「を含む」が落ちた。**検証**: e-Stat の `getMetaInfo` (statsDataId `0000010101`) で `A5103` の名前を引く。
- **次**: 仮説どおりなら subtitle・description を直す (`metric-config-standards.md`。都道府県のランキングにも効く)。そのあと `generate-municipality-commentary.ts --keys movers-in` で解説を作る。
- **完了条件**: 定義が e-Stat の項目名と一致し、movers-in の解説が `aiContent: written` になる。
- **観測 (2026-12-16)** 2026-12-16 仮説を確認。e-Statの項目名はA5103_転入者数(保存済みmeta)で外国人限定ではなく、東京都2025年は総数451,843人・日本人397,985人。副題を「外国人移動者を含む」に直し、同じ誤りの転出者数・転入率・転出率も直した。転入者数と転出者数の説明は日本人と外国人の合計で、市区町村は県内の移動も含むと書いた。validate:config・content:check通過。転入者数の市区町村解説は生成器が公開R2の定義文を読むので、本番反映の後に作る。
- **変更 (2026-12-16)** 定義の修正は済み。残りは本番反映の指示と、反映後に端末で generate-municipality-commentary.ts --keys movers-in を実行すること。
- **観測 (2026-12-16)** 2026-12-16: 転出者数・転入率・転出率の市区町村の解説 3 本も、外国人移動者を含む数え方に直した (audit の blocker 0)。転入者数の解説だけは本番反映後に generate-municipality-commentary.ts --keys movers-in で作り直す。
- **変更 (2026-12-17)** 定義の修正は develop で済み。転入者数の解説の生成器は公開 R2 の定義文を読むので、次の本番リリースの後に 1 回動かす

### [BLOG-CTR-TITLE-BATCH-04] 題名変更済み2本の効果測定と保留3本の採否を分ける
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-09] [領域:サイト] [期日:2026-12-28]

- **担当工程** [S] `blog-editor` 12/14に反映した2本は測定へ。残り3本は別施策で同じ記事を変更していないか確認してから再判断。
- **検索対象** /blog/municipality-count-prefecture-gap
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 銭湯と市町村数の 2 本だけ題名と説明文を変える。残り 3 本は今週は変えない。本番に出るのは次のリリースのとき。
- **途中 (2026-12-13)**: search-growth で 2 件を承認した (`ctr-opportunity::/blog/public-bath-count-per-100k-prefecture-gap`・`::/blog/municipality-count-prefecture-gap`、week 2026-W50)。R2 への反映は未了: `push-article-md-r2.ts --apply` はローカルからの R2 書き込みの止め (CI 専用の書き手) で止まった。止めを外す `ALLOW_LOCAL_R2_WRITE=1` は使っていない。書き換える中身 (本文は変えない):
  - 銭湯: seoTitle を「銭湯が多い県はどこ｜人口10万人当たりで見る一般公衆浴場ランキング2023年度」、description の頭に「銭湯が多い県はどこでしょうか。」を足す
  - 市町村数: seoTitle を「市町村数が最も多い県・少ない県はどこ｜北海道179と富山15、約12倍の差の読み方」、description の頭を「市町村の数が最も多い県・少ない県はどこでしょうか。北海道が179で最多、」にする
- **済み (2026-12-14)**: オーナーが (a) を許可し、`ALLOW_LOCAL_R2_WRITE=1 npx tsx .claude/scripts/blog/push-article-md-r2.ts --apply` で 2 本の `article.md` を R2 へ書いた (frontmatter の seoTitle・description だけ。push 後の GET で一致・旧版は archive に退避)。ブログは build 時に prerender されるので本番に出るのは次のリリース。
- **本番反映 (2026-12-14)**: リリース #1377 → `app/blog/all.json` の作り直し (blog-data-source-migration rebuild-blog-index, run 49234187431) → main の再デプロイで、2 本の新しい題名が本番に出た (`curl -s https://stats47.jp/blog/public-bath-count-per-100k-prefecture-gap | grep -o '<title>[^<]*</title>'`)。**測定の起点は 2026-12-14** (search-growth の台帳には反映日の項目が無いのでここに書く)。図の直下の出典も同じデプロイで出た (energy-consumption-structure-shift で `data-testid="figure-source"` 5 か所、画面に描かれる部分の「社会生活統計指標」0 件。残る 4 件は埋め込みの記事原文で画面には出ない)。
- **次**: 14/28/56 日後 (2026-12-28・2027-01-11・2027-02-08) に `npm run search-growth:measure -- --candidate ctr-opportunity::/blog/<slug>` を 2 本で実行する。採らなかった 3 本 (rice・manufacturing・bonito) は 12-13 の決定が「今週は変えない」なので pending のまま残し、次の週次レビューで採るか見送るかを決める。

- **根拠**: GSC 2026-11-08〜12-05 の検索語×ページで、ブログに着地して 10 位以内・表示 100 以上・CTR 1% 未満の検索語は 101 語・26,377 表示。下の 5 本は search-growth の `ctr-opportunity` が未承認 (`data/search-growth/candidates.json`、12-05 生成)。案の言い回しは本番の本文と照らして裏付けを確かめた (2026-12-09)。
- **外したもの**: 中2男子身長 (承認済みで測定中)・高校2年男子身長と道の駅 (10〜11 月に題名を変え、12-07 の観測で主因は検索の意図のずれとされた)・暑さの 2 本 (候補の表示は 10 月下旬の 1 週間だけの跳ねで、11 月以降は週 100 前後)。

| 記事 | 28 日 表示 / クリック / 順位 | 主な検索語 | 直し案の題名 | 理由 |
|---|---|---|---|---|
| rice-harvest-volume-prefecture-gap | 759 / 4 / 6.7 | 北陸で稲作が盛んな理由 (88) | 北陸・東北で稲作が盛んな理由｜雪解け水と平野、収量1位は新潟ではない | 検索語は北陸が中心で、今の題名は東北が先 |
| manufacturing-aichi-dominance | 825 / 5 / 7.8 | 工業地帯 ランキング (175) | 工業地帯ランキング2023｜出荷額で見る中京・阪神・京浜の順位と、県別1位の愛知 | 上位の検索語がすべて「工業地帯」 |
| municipality-count-prefecture-gap | 1,187 / 0 / 9.8 | 市町村の数が少ない都道府県はどこ (79) | 市町村数が最も多い県・少ない県はどこ｜北海道179と富山15、約12倍の差の読み方 | 問いの形の検索語に題名で答える |
| bonito-catch-prefecture | 1,495 / 24 / 5.6 | カツオ 漁獲量 ランキング (273)・水揚げ量ランキング (148) | カツオ漁獲量ランキング2023｜静岡が1位、宮城は水揚げ日本一と言われるのになぜ2位？ | 本文の論点 (二つの日本一) を「水揚げ」の検索語に合わせる |
| public-bath-count-per-100k-prefecture-gap | 1,802 / 2 / 8.5 | 銭湯が多い県 (178)・銭湯の数が人口比で最も多い県 (169) | 銭湯が多い県はどこ｜人口10万人当たりで見る一般公衆浴場ランキング2023年度 | 検索語は「銭湯」、題名は「一般公衆浴場」 |

- **次 (実行順)**: ① 12-12 の週次レビューで、どれを採るかをオーナーが決める ② search-growth の枠 (週 2 件・WIP 5 件) で `npm run search-growth:approve -- --candidate ctr-opportunity::/blog/<slug>` ③ 記事の frontmatter の `seoTitle`・`description` を変えて R2 へ ④ ブログは build 時に prerender されるので、次のデプロイで本番に出る (`nextjs-ssg-preservation.md`)。
- **停止条件**: 一度に全部を変えない (効果を分けて測れなくなる)。本文に無い事実を題名に書かない。
- **完了条件**: 採った記事の題名が本番に出て、変更日が search-growth の台帳にあり、採らなかった記事は理由付きで dismiss されている。
- **観測 (2026-12-20)** 2026-12-20 Muse #1404 は銭湯 (CTR 0.30%) と市町村数を CTR の低い例に挙げたが、2 本は 2026-12-14 に題を変えてある。判断は 12-28 の 14 日後の測定で行う
- **観測 (2026-12-22)** 2026-12-22 照合: 銭湯・市町村数の新しい題は本番に出ていて 12-28 に測定。残り 3 本は pending。推奨は 12-28 の結果まで変えない
- **観測 (2026-12-22)** 2026-12-22 オーナー決定: 残り 3 本は 12-28 の測定まで変えない
- **変更 (2026-12-22)** 2026-12-22 オーナー決定。12-28 の測定結果で残り 3 本の採否を決める

### [ADSENSE-AUTOADS-TOP-CLS-01] 上部広告の設定変更後にスマホの表示ずれと収益を検証する
タグ: [収益化] [種類:不具合] [実行:対話] [起票:2026-12-06] [領域:広告] [待ち:ログイン]

- 12-19 公開後の[実広告検査](../../data/reviews/analyses/2026-12-18-ui-ux.md)。スマホ8条件すべて配信あり、見出し上の自動枠0、CLS最大0.03467。12-18付PSIも19件すべて0.1以下。設定変更日の確認が先で、UI公開日を除外設定日に流用しない。PCは追従の境界確認済み、追従枠自体の配信は未確認。
- **担当工程** [S] `performance-auditor` ADSENSE-AUTO-TOP-CLS-01の設定日記録後、同じ期間のスマホCLSと収益の基準を固定。
- **分担** 設定変更とその可否は ADSENSE-AUTO-TOP-CLS-01 だけで扱う。変更日が確認できるまで測定を開始しない。以下の設定前の記録を基準にする。
- **12-15 再確認** `sed -n '9,31p' data/psi/LATEST.md` の12-12スマホ19件全てでCLSが0.1超、8件でLCPが2.5秒超。ADSENSE-AUTO-TOP-CLS-01 と同じ設定・測定を二重に行わない。見出しのずれを除いた後も総人口のLCPが遅ければ最大描画要素を別に特定する。検索減との因果は未確認。

- **観測 (2026-12-06・本番 `/about`・幅 412px・CPU 4 倍・Slow 4G)**: 読み込みから 6.5 秒後に、AdSense の自動広告 (`div.google-auto-placed` の中の `ins.adsbygoogle`・412×412) が見出しの上に入り、h1 が y=100 から y=532 へ下がる。このずれ 1 回で CLS 0.4415。週次の PSI (`data/psi/history.csv`) のスマホは 11-06 まで 0.000〜0.030、11-13 から 19 ページすべてで 0.1 超 (12-04 は 0.15〜0.47)。CLS の目安は 0.1 未満 (https://web.dev/articles/cls 2026-12-06 閲覧)。実利用者の値 (CrUX) は記録が無く未確認。
- **再現**: chrome-devtools でスマホの画面と UA にして `https://stats47.jp/about` を開き、14 秒待って `PerformanceObserver` の `layout-shift` (buffered) の sources を読む。
- **収益との関係**: スマホの広告収益は 1,000 PV あたり ¥160 のうち ¥142 が自動広告 (`ADSENSE-DESKTOP-AUTOADS-01` の W47 の数字)。自動広告を全部止める案は採らない。
- **オーナー決定 (2026-12-06)**: (A) 自動広告の「除外エリア」でページの最上部 (見出しより上) を外す。アンカー広告と本文の中の自動広告は残す。
- **完了条件**: 設定を変えた後、同じ手順で `/about`・`/ranking/total-population`・`/blog/telework-gap-tokyo-6x` のスマホの CLS が 0.1 未満になり、次の週次の PSI で 0.1 超が 19 ページ中 0 になる。AdSense の週次の記録でスマホの 1,000 PV あたりの収益の変化を `improvements.md` の施策として観測する (improvement-triage へ引き渡す)。
- **停止条件**: 管理画面の設定はオーナーが変える。コードで自動広告の要素を隠さない (AdSense の規約に触れるおそれがある)。

- **設定後の検証** 翌日、本番の `/ranking/total-population`・`/ranking/annual-sunshine-duration`・`/areas/13000`・`/` を 375×812 で開き、上と同じ方法で h1 より上に `.google-auto-placed` が無いことと CLS を測る (1 ページで設定した除外が同じ型のページ全体に効くかは未確認なので、型ごとに見る) 続いて2週間、ランキングのスマホの 1,000 PV あたり収益を設定前の 2 週と比べ、`data/improvement/adsense-improvement/improvement-log.md` に記録する。
- **停止条件**: 除外の後に 1,000 PV あたり収益が 20% 以上下がり、かつ CLS が 0.1 以下に下がっていないなら、除外を戻してほかの案 (広告の量の調整) を比べる。
- **28日後の確認** 型ごとの代表ページのスマホの lab CLS が 0.1 以下で、28 日後の CrUX の CLS (p75) が 0.1 以下に向かっているか、向かっていない理由が記録されている。
- **観測 (2026-12-17)** ADSENSE-FORMAT-EXPERIMENT-01 から引き継ぐ: スマホ (390px) で、幅いっぱいの本文の枠の描画の高さと CLS、自動広告込みの広告密度 (本文の高さに対する割合。Better Ads Standards の上限 30%) を同じ測定で記録する。台帳の高さの仮の値 (記事内 280px・インフィード 120px) も実測へ直す
- **観測 (2026-12-25)** 2026-12-25 一覧の中の広告 (infeed) の予約の高さは 120px。模擬で 280px を入れると、幅 390 で県のページ 0.186・市 0.133 ずれる。実際の広告の高さは未計測。設定は変えていない。本番で高さを測ってから予約を決める

### [MAC-MINI-MIGRATION-01] Mac mini への移行を完走する（ログイン・launchd・予定タスク）
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-12-02] [領域:サイト]

- **担当工程** [S] `devops-runner` 移行元と移行先で予定タスク1組の二重起動の有無を確認。
- **起点 (2026-12-02)**: 新しい Mac mini（hostname `daisukenomac-mini`）へ移行中。clone・`npx npm@10.8.2 ci`・`.env.local` は済み。経緯と全体の残りは obsidian vault の `dairy/2026-W49.md`「Mac mini の移行の残り」。
- **済み (2026-12-02)**: キーチェーン 8 件・`vault-key`・a8 / note / kdp / rakuten / x / gsc のログイン・取得用 clone `~/stats47-measurement`・Playwright の Chromium・`.local/kdp-account.local.json`（knownAsin）。この Mac で週次の取得を通し 5 件中 4 件が pass（`e7348740c`。note は記事 2 本の欠けで `report_incomplete`、今朝の MacBook の実行と同じ）。A8 の state は `~/.local/share/asp-sessions/a8-state.json` へ移して symlink を張った。GSC は `uruhayato373@gmail.com` でログインする（`stats47jp@gmail.com` では `account_mismatch`）。`auth-credentials.json` の gsc の loginId は `uruhayato373@gmail.com` に直した。
- **やること**: (1) キーチェーンの `stats47-measurement-gsc` は ID が `stats47jp@gmail.com` のままで、管理画面 `/ops/auth` が「ID 不一致」を出す（GSC は自動ログインしないので取得には影響しない）。オーナーが `security delete-generic-password -s stats47-measurement-gsc` のあと `security add-generic-password -s stats47-measurement-gsc -a uruhayato373@gmail.com -w` で登録し直す。threads・moshimo はログインしない (2026-12-02 オーナー判断。Threads は投稿方針の整理まで止め、日次タスクの `threads-topup` は `paused`。doboku-note 側の `~/Library/Application Support/doboku-note/login-check.sh` の点検対象からも外した。元は同じ場所の `.bak-20261202`)。(2) 済み: 日次タスク `com.stats47.daily-task` を登録 (staged の 5 本は 11-30 にこの 1 本へまとめた旧登録なので有効にしない)、予定タスク `stats47-weekly-review-2` (土曜 07:30) を登録。(3) MacBook 側の日次タスク・予定タスクを止めたことを確かめる (明朝 09:00 から A8・KDP・note の入り直しが 2 台で重なる)。
- **注意**: `~/Library/Application Support/doboku-note/login-check.sh` は stats47 の「確認できない」「stale」を拾わず、誤って「全て有効」を出す。直すまで当てにしない。この Mac の npm は 11 系で、`npm ci` は `npx npm@10.8.2 ci` で通る（`packageManager` は 10.8.2）。
- **完了条件**: `npm run measurement:status` の保存済みセッションの確認で、取得元がすべて確認できる。二重実行を避けるため MacBook 側の予定タスク・launchd を止めたことを確かめる。
- **追記 (2026-12-02)**: この Mac で日次タスクを登録した (`daily-task.sh install`。初回は全段 ok、Threads の補充は `paused` で止めている)。`.claude/scripts/model-usage/collect-local-usage.mjs` がこの Mac の会話記録 1 件だけで `.claude/state/metrics/model-usage/local-mac.json` を書き直し、MacBook で積んだ 58 件・W29〜W49 の集計が消える差分になった (コミットせず戻した)。同じ `local-mac.json` を 2 台の Mac が書く限り毎回起きるので、MacBook を止めたあとも、この Mac の書き込みが過去の週を消さないこと (既存の週を残して足す) を確かめてから差分をコミットする。
- **観測 (2026-12-05)**: 土曜 07:34 に MacBook 側の旧予定タスク (`stats47-weekly-review`) とこの Mac の `stats47-weekly-review-2` の取得が 1 分違いで並走した (develop の 0ab8b43a4 が MacBook の実行)。Mac mini 側の収益明細の commit は rebase 衝突で push できず、取得用 clone のブランチ `unpushed/2026-12-05-measurement` に残る (取り直しの ea8221c67 で記録は入った)。(3) の MacBook の予定タスクの停止は済み (2026-12-05 オーナー報告。MacBook 側の報告の表は無く、止めた件数と未 push の有無は未確認)。確かめ方: 12-12 (土) の朝の週次の取得が Mac mini の `stats47-weekly-review-2` の 1 回だけで、`~/Library/Logs/stats47/weekly-saturday.log` に rebase の衝突が無く、origin/develop に MacBook の実行のコミットが無いこと。並走していたら MacBook を再点検する。
- **観測 (2026-12-18)** 2026-12-18: 定例は launchd ではなく Claude のスケジュール済みタスク (stats47-daily・stats47-weekly-review-2) に移ったので、launchd の登録はもう要らない。キーチェーンの stats47-measurement-gsc の ID 違いは、GSC が自動ログインをしないので管理画面では要対応に出さない。使わないなら消してよい
- **観測 (2026-12-19)** 2026-12-19 週次監査 estat-ssds が専用 clone /Users/mini/stats47-measurement に .env.local が無く 'R2 authentication unavailable' で落ちた。ログ .local/weekly-audits/2026-12-19/estat-ssds.log
- **観測 (2026-12-19)** 2026-12-19 訂正: 同日の estat-ssds の失敗は移行が原因ではない。12-17 に足した非公開 R2 を読む段が初回から認証を持たなかったため。原因と対策は ESTAT-TABLE-SNAPSHOTS-01 に記録した

### [GEO-UNUSED-DATA-CONTENT-01] R2 にある未使用の GIS データ (約 6GB) を、検索の需要があるコンテンツへ展開する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-30] [領域:サイト] [待ち:承認]

- **担当工程** [S] `geo-analysis-curator` 未使用レイヤー1種と既存の検索語を照合し着地候補1件を判定。
- **起点 (2026-11-30・オーナー提案「消すより展開できるコンテンツを」)**: `gis/mlit-ksj/` の m250r6・m500r6・A31a・L03-b 系・A38・A40・A33 は取り込み済みで、どの Geo 分析にも使われていない (`app/geo/data-catalog/items.json` の usedInAnalyses が空)。
- **需要の手がかり (GSC W47・7 日の表示)**: 「2050年 人口 都道府県」72・「2050年 人口ランキング 市町村」11、「〇〇県 土砂災害警戒区域」6 種以上で各 5〜16 (クリック 0)、「洪水が多い県ランキング」46、「千葉県 津波 危険度 ランキング」16、「gis 土地利用」32。
- **次 (順に)**: ① A33・A40 の商用利用を一次資料で確かめる (カタログは manual-review) ② 2050 年人口をメッシュ (m250r6・m500r6) で市区町村の中まで示す Geo 分析を作る ③ 既存の洪水の分析の県集計から県ランキングを作れるか確かめる ④ ① で商用可なら県別の土砂災害警戒区域のページ ⑤ まとめて 1 回で公開し、対象の検索語の 4 週を improvements に置く。
- **停止条件**: 商用が要確認のデータは、確認が済むまで公開の成果物に使わない。新しい部品は作らない。
- **完了条件**: ②③ が公開されて対象の検索語の観測が improvements にあり、④ は実施か見送りの理由が書かれている。
- **① の結果 (2026-11-30・一次資料)**: A33 は「CC_BY_4.0（一部制限）」で商用・再配信可、ただし一部の県が条件付公開 (どの県かは未特定) https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A33-2024.html 。A40 は条件付公開を含み、京都府・長崎県は商用利用の前に県への連絡が要る。宮城・三重・島根は各県の規約に従う https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A40-2024.html 。台帳 (license=cc-by-4.0-partial・manual-review) と一致するが、県ごとの条件と許諾の証跡を書く欄が無い。R2 には A33 49 件・A40 9 件が公開の根拠なしに置かれている (匿名で取れるかは未確認)。次: A33 の条件付公開の県を特定して台帳に記録し、県単位で使えるか決める。A40 の京都・長崎への連絡はオーナー判断
- **③ の判定 (2026-11-30)**: 作れる。先例は low-elevation-population-ratio-5m (Geo 分析の県集計を fetcherKey manual の指標にし、relatedRankingKey で分析と結ぶ)。元は公開 R2 の `app/geo/population-flood-risk/item.json` の 47 県 (欠損 0)。2020 年の人口基準の割合は富山 69.2%・福井 64.4%・徳島 62.1%… 沖縄 5.1% (11-30 に確認)。同じ定義の既存指標は無い (flood-* は被害の実績)。題は「洪水浸水想定区域に住む人口の割合」(想定最大規模・1km メッシュ・2020 年人口)、「洪水が多い県」とは書かない。手順: 指標を isActive false で足す → item.json から値を取り込む ingest を external-metric-ingest.yml に登録して CI で上げる → isActive true → relatedRankingKey → ranking-publisher。停止条件: 上位県の差が実際の危険度でなく河川管理者の資料提供の範囲の差と分かったら、注記に書くか見送る (未検証)

- **② の審査 (2026-11-30・analysis-critic・公開前に直す)**: 定義と生成物は `f9f360d4c` で手元のブランチにあり、未 push・未公開・status は ready でない。担当の agent は止まり、次の修正は手つかず。①「高知が最大 62.03%」は、半減の線を 0.3〜0.7 で動かすと北海道・秋田に入れ替わるので断定をやめて感度表を置く。②区画数の割合 39.6% の横に人口の割合 5.58% と人口帯別の半減率を並べる。③「1人未満」を原典が 0 人とした区画 39,117 と 0 超 1 未満 25,928 に分け、題の「消える」を言い換える。④07999 は福島の複数市町村の合算 (4,104 区画・45.2 万人) なので原典コード表で確かめ、municipalityCount に注を付ける。22131〜22137 は浜松の旧区と明示する。⑤市区町村の行は単独の区画だけの合計で、またがる区画 (2020 年人口の 6.86%) を含まない。またがる人口の割合と区画数を併記し、20 区画未満は順位から外す。「2050年 人口ランキング 市町村」の総人口には答えないと書く。厳密な市区町村合計には 250m か社人研の市区町村推計が要る。⑥caveats に「区画間の差は年齢構成と原典の無居住化・総和調整から出る」と書く。⑦official-policy.json に mesh1000r6 の行を足す。あわせて preflight の area-year-entrypoint と、登録の無い test.skip を直す。
- **観測 (2026-12-17)** INFRA-TIMELINE-01 から: 交通網の変遷 (高速道路・鉄道) の年別の静止画と動画は、SNS を再開するときに同じ summary / topojson から作る。利用の了承は広告なしの地図表示と SNS まで (広告のあるページは範囲外)
- **観測 (2026-12-17)** ③ の指標 flood-zone-population-share (洪水浸水想定区域に住む人口の割合) を足した。地域分析の県別の途中の値から桁を落とさず計算し、公開値と 47 県一致 (富山 69.2%・福井 64.4%・沖縄 5.1%)。原典の対象は河川管理者が資料を提供した河川だけ (KsjTmplt-A31b-2025.html・2026-12-17 確認) と注記した。isActive は false。リリース後に external-metric-ingest.yml を ingest=flood-zone-population で dry run してから反映し、isActive と relatedRankingKey を入れる。② は生成と監査が通った (47 県・保存則 47/47・最大 1.64MB)。R2 には未反映
- **観測 (2026-12-17)** ② を localhost (web-r2-overlay) の幅 375 で確かめた。地図・検算・市区町村の表・47 県の表が出て、横のはみ出し 0、noindex のまま。審査の 7 項目は本文と生成物に入っている
- **観測 (2026-12-17)** ② の再審査の指摘を直した: 県の並びを、半分以下になる区画に住む人口の割合 (秋田 31.0%・岩手 21.0%・高知 19.0%、最小は東京 0.2%) に替え、題に「2050年の推計で」を戻し、福島の 07999 と、またがる区画の多い市区町村を参考値にした。生成・監査 47/47・テスト通過。R2 へ送る書き手が無かったので geo-analysis-publish.yml を足した (手動・dry-run 既定)。④ 土砂災害警戒区域の県別ページは見送る: 条件付きで公開している県がどこかを原典から特定できておらず、県別の土砂災害のテーマページが既にあるため。許諾の条件が県ごとに確かめられたら再検討する
- **変更 (2026-12-17)** 実装は済んだ。残りは本番反映の後に geo-analysis-publish.yml と external-metric-ingest.yml (flood-zone-population) を dry-run してから apply し、2 ページを公開にすること
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1408 人口ピラミッドの 2020 年と 2050 年の比較は、theme-population-pyramid・/geo/2050-population・このカードの 2050 年人口の Geo 分析の上に足す案 (社人研の推計表の利用条件を先に確かめる); #1427 国土数値情報の地価公示・駅別乗降客数を市区町村ごとに集計するランキング (集計の方法と途中の値の lineage を geo-analysis-standards に沿って決める)

### [PUBLIC-REPO-CONTENT-DECISION-01] 公開リポジトリに残る有料原稿・秘密の扱いを 1 回で決める
タグ: [収益化] [種類:意思決定] [実行:ユーザー] [起票:2026-11-24] [領域:商品] [待ち:判断]

- **担当工程** [S] `strategy-advisor` 対象の種類と公開範囲だけを整理しオーナーの判断を記録。履歴操作は別。
- **起点 (2026-11-24)**: 同じ判断 (公開リポジトリの中身と git の履歴をどうするか) を問うカード 3 枚 (`KDP-MANUSCRIPT-PUBLIC-REPO-01`・`NOTE-PAID-HISTORY-EXPOSURE-01`・`GIT-HISTORY-SECRET-PURGE-01`) を 1 枚にまとめた。
- **事実**: `uruhayato373/stats47` は PUBLIC。Kindle の書き下ろし原稿 178 ファイルが追跡されていて販売中の本の本文の一部が GitHub で読める (2026-11-04)。有料 note の原稿 `docs/31_note記事原稿/` が git の履歴に残る (2026-10-13・8ce8358c41)。履歴に API キーが残る (2026-07-11 起票。失効・rotation 済みかは未確認)。KDP Select の独占の条件にも関わる (`KDP-ROYALTY-RATE-CHECK-01`)。
- **決めること**: (a) 履歴はそのまま (既に公開済みと割り切る) / (b) 原稿を repo の外 (R2 の非公開領域) へ移し、`git filter-repo` で履歴から消して force push (全クローン・フォーク・CI キャッシュに影響し取り消せない。GitHub のキャッシュ削除依頼も要る) / (c) リポジトリを private にする (GitHub Actions の無料枠と Cloudflare 連携への影響を先に調べる)。
- **同じ確認**: 対象の API キーが失効・rotation 済みかと、今の tree に秘密が残っていないか (秘密検査)。`packages/product-factory/src/data/pack-snapshots/` など有料商品の中身が repo にないかの棚卸し。
- **禁止**: オーナーの決定なしに履歴を書き換えない・force push しない・branch を消さない・公開設定を変えない。
- **完了条件**: 方針が決まって実行され、(b)(c) なら GitHub 上で有料の本文と秘密が読めないことを確かめた。(a) なら理由を事業戦略へ記録した。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: private 化は Actions の無料枠を超える見込み (7 日で 390 run)。現在の tree の原稿を repo の外へ移す案 (b) の前段だけ検討 / 外部設定

### [NOTE-PUBLISHED-DUPLICATES-DECISION-01] note 上で同じ記事が別 URL に複数回公開されている 8 組をどうするか決める
タグ: [SNS・マーケ] [種類:意思決定] [実行:ユーザー] [起票:2026-10-21] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-manager` 重複URLの先頭1組で残す記事の判断根拠を記録。削除はしない。
- **事実 (2026-10-21、`data/note/articles.json` の照合)**: 題名が同じで別の noteUrl を持つ公開済み記事が 8 組ある。
- **決めること**: 重複をそのまま残すか、片方を非公開にして残す方へ導線をまとめるか。有料の 3 組は購入者がいる可能性があるので、非公開にする前に購入の有無を記録 (`data/authenticated/revenue-history.json`) で確かめる。
- **停止条件**: note 上の記事の削除・非公開化はオーナーの判断と操作だけで行う (Claude はしない)。
- **完了条件**: 8 組の扱いが決まり、決めた操作の後に台帳の status が実際の公開状態と一致している。
- **統合 (2026-10-26)**: `NOTE-RECOVERED-DUPLICATE-CONSOLIDATION-01` をこのカードへ統合した。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 各組 1 本を残し、他を非公開 (8 組に売上 0) / 公開 (操作はオーナー)

### [BLOG-OUTBOX-PASS-PUBLISH-01] `contents/blog/` で審査 PASS のまま止まっている下書きを公開するか決める
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト] [待ち:承認]

- **12/20 整理** 旧7本中6本は公開済み。送り箱の掃除は解決。公開前に最新の審査・承認・同梱対象を再照合する。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [S] `blog-editor` smeの公開判断を確認。人口減少の旧稿はCONTENT-FOLLOWUP-01の再審査と突合し、別途公開しない。
- **注意**: 2026-10-28 に headless の審査 (基準を blog-critic に揃えた版) を `vacant-housing-rate-inherited-home-risk` に掛けたところ、blog-critic (Agent) の PASS 後も「山梨を西日本に含める」「人口移動を因果として断定」の blocker が残っていた。公開前に各本を審査し直す。
- **オーナー決定 (2026-11-25)**: 7 本は、タグと図を直して審査し直す。PASS した本を一覧で出し、公開はその一覧でもう一度承認を取る。月の本数の枠に数える。
- **2026-12-07 オーナー決定**: 10-28 の headless の 3 本は消す。`contents/blog/` から削除した (3 本とも `published: false`、本番は 410)。カードの残りは ① sme の公開判断 ② vacant-housing の副題と因果の文 ③ `population-decline-land-price-divergence` の古い下書き ④ 送り箱の掃除を公開の成否だけに結びつける件。
- **観測 (2026-12-16)** 2026-12-16: 残り ③④ を片付けた。③ 送り箱の population-decline-land-price-divergence は、本文が公開版と published の 1 行しか違わず、図のデータも同じと確かめたので消した (地図の svg だけ公開版が新しい)。審査後に変わったのは見出し「データ出典」を「データについて」にした 1 行だけで、再審査は要らない。④ サイト全体の公開データの検査を送り箱の掃除の後ろへ移した。検査が落ちた run は失敗のままで、公開済みの原稿は片付く (次の公開の run で確かめる)。残りは ① sme の公開判断 ② vacant-housing-rate-inherited-home-risk の副題と因果の文
- **観測 (2026-12-17)** sme-business-sentiment-regional-gap は本番 200 で公開済み。残りは vacant-housing-rate-inherited-home-risk の因果の文 (「共通するのは、人口の流出が先行して起きたことです」が本番に残る) だけ。完了条件: 本番の本文から因果の断定が消える
- **観測 (2026-12-17)** vacant-housing-rate-inherited-home-risk の差し替え稿を contents/blog に置いた (published: false・blocker 0)。原因の断定のほかに誤り 3 点を直した: 下位 5 県のうち沖縄・愛知は転出超過、相続放棄の後の保存義務は放棄の時に占有していた人だけ (民法 940 条)、税の特例は指定ではなく勧告で外れ管理不全空家も対象 (地方税法 349 条の 3 の 2)
- **変更 (2026-12-17)** 準備は終わった。残りは vacant-housing-rate-inherited-home-risk の差し替え稿を公開する承認だけ
- **観測 (2026-12-17)** Muse #1355: 公開中の childcare-friendly-prefecture-ranking の総合スコアの図が、2026-12-01 の図の一括再生成で合計特殊出生率の図に置き換わっていた。8 指標の総合スコアで図・データ・source.json を作り直し、本文の誤りと定義の抜けも直した差し替え稿を contents/blog/childcare-friendly-prefecture-ranking に置いた (published: false・blocker 0・審査 PASS)。残りは公開の承認だけ
- **観測 (2026-12-18)** 2026-12-18: blog-auto-publish.yml の publishedAt 補完は「^publishedAt:\s*[0-9]」で判定するため、引用符つきの日付 (publishedAt: "2026-03-27") を日付なしと見なし、改稿の再公開で公開日を当日に上書きした (childcare-friendly-prefecture-ranking、run 50169728909)。記事は引用符を外して再公開し戻した。直すときは引用符つきの日付も日付ありと判定する。この workflow を変えて develop に push すると reconcile で公開待ちの記事も出るので、push の時期を決めてから直す

### [CRITIC-PATTERN-RECUR-01] critic の同じ指摘 9 型が、規約へ格上げした後も 11-25 の記事で繰り返している
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-30] [領域:サイト] [期日:2026-12-26]

- **担当工程** [S] `blog-editor` 9型のうち年の誤り1例で機械検査の有無を判定。
- **統合対象** CRITIC-PATTERN-REGION CRITIC-PATTERN-CHART-TEXT CRITIC-PATTERN-YEAR CRITIC-PATTERN-STRUCTURE CRITIC-PATTERN-VALUE CRITIC-PATTERN-DEFINITION CRITIC-PATTERN-READER-VALUE CRITIC-PATTERN-CAUSAL CRITIC-PATTERN-TITLE-PROMISE CRITIC-PATTERN-CORRELATION CRITIC-PATTERN-SOURCE
- **検証** 12-05 再起票分もこの1枚で扱う。事例は `data/blog/critic-findings/`、記事数は `data/blog/critic-findings-LATEST.md` を参照。各型で検査・規約を更新した日を `critic-finding-types.json` の promotedAt に記録し、集計を再確認する。カードの統合だけで日付を更新しない。

- **事象**: `critic-findings-digest.mjs` は `promotedAt` より後の指摘だけを数える。11-28 に、格上げ済み (11-14 または 11-23) の 9 型 (region・chart-text・year・structure・value・definition・reader-value・causal・title-promise) が 3〜7 本の記事で再び出て、型ごとに 9 枚起票された (2026-11-30 に 1 枚へ統合)。規約か gate が書き手に効いていない。
- **次**: 型ごとに、規約に入れただけ (article-writer への指示) か、quality-gate の機械検査かを一覧にする。機械で判定できる型 (year・value・title-promise など) から gate を足す。公開済み記事で誤検知 0 件を確かめてから blocker にする。
- **完了条件**: 9 型それぞれに gate があるか、gate にしない理由が書かれ、次の digest で同じ型が minArticles 未満になる。
- **2026-11-30 の実例 (value 型)**: swimming-pool-public-vs-total-general-project-investment は、散布図の source.json が pearsonR 0.908 なのに本文が「緩やかな相関・強い相関とまでは言えない」と書いていた。source.json の pearsonR と本文の相関の強さの語の食い違いは機械で止められる (quality-gate に足す候補)
- **観測 (2026-12-17)** 全 15 型について、機械の検査の有無と無い理由を台帳 (blog.critic-finding-gates) に書いた。相関の強さの語と pearsonR の食い違いを検査に足し (warning)、correlation の promotedAt を 12-17 にした。2026-12-12 の集計は reader-value 84 本・chart-text 74 本・causal 64 本で、意味の判定が要る 3 型が大半を占める。次は指摘の実例を article-writer の手順へ入れ、次の digest で件数を確かめる
- **観測 (2026-12-17)** 件数の多い 3 型 (読者価値・図の読み上げ・因果) の悪い例と直し方を article-writer の点検表に入れた。残りは 12-19 の集計で、同じ型の新しい記事が下限を下回るかの確認
- **変更 (2026-12-17)** 15 型の検査と手順は入れ終え、残りは 12-19 の週次の集計で件数を確かめるだけ
- **観測 (2026-12-17)** 審査で出た検査の候補 2 件: 折れ線の「47 都道府県の平均」が出生数などの重みを付けない単純平均であることを本文で断っているかを見る検査が無い。人口移動の記事の最初の図の出典リンクは県全体の転入超過率で、二県間の図とは別の指標 (リンクの文言は「県全体の」と直した)
- **変更 (2026-12-22)** 2026-12-22 照合: 9 型の多くが promotedAt 以降でまだしきい値超。12-18 以降の指摘は 2 記事だけで判定には少ない。LATEST は 12-12 集計のまま

### [RANKING-VIEW-CONSOLIDATE-FOLLOWUP-01] 見方違いのページの統合 (2026-11-25) で残した後片付けと、調査で見つけたランキングの不具合
タグ: [サイト品質] [種類:改善] [実行:対話] [起票:2026-11-25] [領域:サイト] [待ち:承認]

- **担当工程** [M] `ranking-ui-manager` RankingItemの残る2項目の利用箇所を照合し型検査の範囲を確定。
- **2026-11-30 の棚卸し**: 次の 1 段: `RankingItem` の未使用 2 項目を消して type-check を通す

- **起点**: 同じ指標の見方違いの 118 ページを親のページの計算方法 (`?norm=`) へ統合した (gsc improvement-log `RANKING-VIEW-CONSOLIDATE-01`)。範囲を絞ったので次が残った。
- **残り (統合の後片付け)**: ① 誰も書かない項目 `normalizationBasis`・`demographicAttr` を型 `RankingItem` から消し、読み手 (web・remotion・sns・correlation の約 42 ファイル) を直す。値は 2026-11-21 の SQLite 廃止で全件空になり、空のときの代わりの文字で黙って表示が壊れていた (下段のボタンの「総数・総数・総数」)。組み立ての横に `satisfies Record<keyof RankingItem, 出どころ>` を置き、誰も書かない項目を型検査で止める ② テーマ・県ページ (`data/areas/databook/template.json`)・調査ハブ (`data/surveys/editorial/editorial.json`)・ブログの台帳が転送したキーを直書きしていて、サイト内リンクが 301 を 1 回経由する。`hrefFor` はブラウザも読むので台帳を丸ごと import しない。小さな対応表を生成するか、参照を親 + 見方に書き換えるかを決める ③ R2 に残る転送したキーの AI 解説・OGP・ページカードの片付け (消す仕組みが無い) ④ CSV ダウンロードの「全ての見方」に series の列が無い
- **済み (2026-11-27・調査で見つけた不具合)**: ⑦ 見方を選んだときも選択肢の小数の桁で書くようにした。⑤ ⑥ は画面に出ない死んだ経路だったので消した (都道府県のページの市区町村の切り替え `AreaTypeToggle`・都道府県内の絞り込み `parentAreaCode`・描画ごとの市区町村の定義の R2 の読み取り)。市区町村へは `RankingAreaUnitSwitch` のリンクで移る
- **停止条件**: ③ は R2 の削除なので、対象の一覧を出してオーナーの承認を取ってから CI で行う。
- **完了条件**: ①〜④ がそれぞれ直ったか、見送りの理由が書かれている。
- **① の大半 (2026-11-30・eaaf7419d)**: `normalizationBasis`・`demographicAttr` を型 `RankingItem` と読み手 37 ファイル (web・remotion・ranking・types・sns の手順書) から消した。2 項目をつなぐだけの `RankingDisplayContext.attributes` と、書き手 `resolve-ranking-presentation.ts` の 2 か所も消した (全 workspace の型検査、web の vitest 全件 416 ファイル・3,242 件が通過)。実データの表示は変わらない。Remotion Studio の見本の副題だけ補足の文字が消える。① の残り: `satisfies Record<keyof RankingItem, …>` の検査を書く。②〜④ は未着手
- **観測 (2026-12-12・W49 週次監査 ranking-integrity)**: 所属漏れ (all.json で有効なのに category の items.json に無い) が 30 件で、W48 から 2 週続く。`generate-ranking-items` の作り直しで消えるか、category の付け忘れかを確かめる。
- **率をもう一度割る切り替え (2026-12-15 観測)**: 単位が「人（人口10万対）」の傷病別の受療率 25 指標 (`treatment-rate-*`) が `normalizationOptions` に人口10万人当たり・面積100km²当たりを持ち、本番の `/ranking/treatment-rate-asthma-inpatient` に「面積100km²当たり」が出ている。分母の型 (`denominator`) を宣言したうえで同じ選択肢を持つ公開中の指標も 33 件ある (`inpatient-rate-per-100k` など。意味があるかは未確認)。率から選択肢を外し、率に足せない検査を作る。
- **観測 (2026-12-15)** 「率をもう一度割る切り替え」は受療率 27 指標 (傷病別 25・入院と外来の総数 2) から選択肢を外し、分母を宣言した指標に換算を足せない検査を ssds-rate-no-double-normalization.test.ts に足した (develop だけ。本番はリリース後の ranking-items で消える)。残りは検査の一覧 REMAINING の 21 指標 (死亡率 4・1人当たりの歳出と県民所得など 11・人口密度 2 ほか)。1 つずつ定義を見て外し、一覧から消す。リリース後に /ranking/treatment-rate-asthma-inpatient から「面積100km²当たり」が消えたことを確かめる。
- **観測 (2026-12-15)** 「率をもう一度割る切り替え」の残り 21 指標からも選択肢を外した (develop だけ)。検査の一覧 REMAINING は空になったので消し、分母を宣言した指標が換算を持てば必ず落ちる。残りは、リリース後の ranking-items の作り直しで、本番の /ranking/treatment-rate-asthma-inpatient と /ranking/population-density-per-km2-total-area から「面積100km²当たり」が消えたことの確認だけ。
- **観測 (2026-12-15)** リリース #1380 の後、本番の /ranking/treatment-rate-asthma-inpatient と /ranking/population-density-per-km2-total-area から「面積100km²当たり」が消えたことを確かめた。「率をもう一度割る切り替え」は完了。
- **観測 (2026-12-16)** 2026-12-16 幅1280pxで表の右端「偏差値」が12px切れる(表の枠348pxに対し列の合計360px)。県の指標でも同じ。RankingDataTable の列幅か MapTableSplit の表の幅を直す。
- **観測 (2026-12-17)** ①②④と偏差値の列の切れは済み (develop)。所属漏れは全 active キーと 17 カテゴリの突合で 0 件。残り: ③ 転送済み 128 キーの R2 の ai-content.json・ogp 画像 (計 384 件) の削除の承認。item.json と values.json はテーマが使うので残す
- **変更 (2026-12-17)** ①②④と偏差値の列の切れは develop で済み。残る③は、転送済み 128 キーの R2 の ai-content.json と OGP 画像 384 件の削除で、元に戻せないのでオーナーの承認が要る
- **観測 (2026-12-25)** 2026-12-25 解説の照合中に見つけた分: ① monthly-average-actual-working-hours-female-pre2019 は副題が「女性（〜2018年）」なのに 2019 年の値まで持つ (years.to 2019)。副題か年の範囲のどちらかを直す ② 公開中の解説のうち 178 件は、指標名に付く限定 (酒類計・理容所の施設数など) が考察か FAQ に書かれていない。数字の誤りではないので直していない
- **観測 (2026-12-25)** 2026-12-25 解説を公開した 4,015 件を本番で開くと、566 件は ?norm= 付きで親の指標へ 301 転送され、抜き取り 30 件の HTML はどれもその指標自身の解説を含まなかった (画面で見方を切り替えたときの表示は未確認)。是正キュー build-ai-content-queue.mjs は転送される key も対象に数えるので、解説を使わないなら対象から外す

### [DATA-PACK-BUNDLE-01] 作り直したデータ集のパック 13 本を note の有料記事へ差し替える (数日に分ける)
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-05] [領域:商品] [待ち:ログイン]

- **担当工程** [S] `data-pack-manager` 先頭1商品で納品版と公開版の版番号・見本を照合。
- **済み (2026-11-22)**: 地図の境界を国土数値情報 N03 系から e-Stat「令和2年国勢調査 町丁・字等別境界データ」を都道府県で結合したものへ替えた (`scripts/build-prefecture-boundary.mts`。47 県・人口が国勢調査の総人口と一致)。時系列 (縦持ち CSV・指標ごとの Excel)・全指標の PowerPoint と SVG の地図の生成器を足した (`generate --id <ID> --version <V> --bundle`)。P-03 で生成して図形の数 2,350 (50 指標 × 47 県) を確かめた。オーナー決定 (11-22): 公開中の 13 本も e-Stat の境界の版へ差し替える。
- **次 (実行順)**: ① P-01〜P-11 を 1 本 1 ZIP で生成する (どれも 50MiB 未満。実測 6.3〜24.2MB) ② P-12 (161MB)・P-14 (58MB) は分野ごとにまとめて 50MiB に収める (オーナー決定 11-22「大きい分野ごとにまとめて数日で」) ③ note の添付は 1 日 10 回までなので 2〜3 日に分けて差し替える ④ 添付と無料部分の説明 (`data/note/paid-landing/`) とカタログ `data/note/articles.json` を同じ差分で直し、差し替えた日を `data/products/price-history.json` に記録する。価格は変えない。
- **注意**: 今の snapshot は納品済みの版と指標の数が違う (P-01 は 134 → 155)。固定 SHA の納品版ではなく、新しい版の生成として扱う。PowerPoint・Excel の実機での確認はしていない。境界のファイルは `.local/data-packs/_boundary/` (30 日の掃除の対象。消えたら `build-prefecture-boundary.mts` で作り直す)。Kindle の `build-cover-background.mts` も同じ境界を読むようになった。
- **完了条件**: 13 本の添付が新しい中身に替わり、カタログ・無料部分の説明・`price-history.json` が同じ差分で直っている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 11-22 オーナー決定「13 本も差し替える」
- **観測 (2026-12-22)** 2026-12-22 改訂候補 candidate-20261221T0704Z の P 系 13 件は、販売中の ZIP にひな形を足したもので、地図は境界を替える前の版のまま。この候補を差し替えに使わない (delivery-device-checks の exclusions に記録)。次: 12/30 の価格実験の判定で継続なら、_boundary を build-prefecture-boundary.mts で作り直し (30 日の掃除で消えている)、新しい境界の版にひな形を足して候補を作り直す → 実機確認 → 差し替え。停止なら作り直さずこのカードを閉じる
- **観測 (2026-12-22)** 2026-12-22 オーナー決定: 12/30 の判定をやめたので、上の「判定で継続なら」の条件は外す。地図の境界の差し替えは売れ行きを待たずに進める。ひな形の追加 (改訂版) は見直しまで足さず、販売中の中身の地図だけを替える。残り: _boundary の作り直し → 13 件の地図の再生成 → 中身の照合 → PowerPoint・Excel の実機確認 → note の添付の差し替え (1 日 10 回まで)
- **観測 (2026-12-22)** 2026-12-22 地図の作り直し済み: 販売中の 13 件の ZIP から地図の図形だけを e-Stat の国勢調査の境界へ替えた v5-20261222-boundary を作った (.claude/scripts/products/rebuild-sold-pack-maps.ts。2 回作って同じ SHA)。変わったのは PowerPoint の地図スライド・地図の PNG と SVG・SOURCES.csv と LICENSE-ja.txt の境界の 1 行だけで、data.csv・Excel・PDF はバイト単位で同じ (別のスクリプトで 13 件とも照合)。国勢調査の境界は北方領土を含まないので、地図の出典と SOURCES.csv・LICENSE に明記した。置き場は .local/data-packs/_candidates/v5-20261222-boundary と Drive の stats47/データ商品/納品候補/v5-20261222-boundary。残り: ① PowerPoint の実機確認 (P-03・P-12。同じフォルダの 確認手順.md) ② オーナー承認後に note の添付を差し替え (13 件・1 日 10 回まで) ③ 同じ差分で note-pack-deliveries.json の版と SHA・無料部分と商品ページの見本画像の地図を直す
- **観測 (2026-12-22)** 2026-12-22 差し替え候補を v5-20261222-boundary-r2 に作り直した (前の v5-20261222-boundary は使わない。PowerPoint・Excel・data.csv は両方で同じ)。追加で直したもの: SOURCES.csv の調査名・URL・加工式・注意事項を今の台帳へ (値が全県一致した指標だけ。取得日は変えない)、LICENSE-ja.txt を今の許諾範囲で作り直し、P-06・P-07 は PDF の末尾の許諾も 1 法人へ。別スクリプトで 13 件とも照合合格・2 回作って同じ SHA。記録 data/products/note-pack-boundary-rebuild-2026-12-22.json。Drive の stats47/データ商品/納品候補/v5-20261222-boundary-r2 に保管。Excel・PowerPoint の実機は未確認
- **観測 (2026-12-22)** 2026-12-22 PowerPoint と Excel の実機確認は Windows の別セッションで行う。手順書は .claude/prompts/local/data-pack-windows-check.md。結果はブランチ check/windows-office-v5r2 でこのカードへの追記として届く
- **観測 (2026-12-22)** 2026-12-22 Windows実機確認 (v5-20261222-boundary-r2)。Windows 11 Enterprise 23H2 (22631)・Microsoft 365 Apps 16.0.17830.20138 x64 (PowerPoint/Excel)。ZIP SHA-256 は P-03・P-12 とも表と一致。P-03: 1合格(オーナー目視)/2合格(Claude・47県、佐渡・淡路・沖縄本島あり)/3合格(オーナー)/4合格(Claude・1行で重なりなし)/5合格(オーナー画面操作・ClaudeもCOMで値変更が棒に反映)/6不合格(Claude: 一覧表の値列が狭く数字が2行に折れ22枚、うち16枚 s5,8,14,20,26,29,32,35,44,47,50,53,59,71,74,92 で表がスライド下端540ptを超え出典欄と重なる。s77も出典欄にかかる)/7合格(オーナー)/8合格(Claude・5シート、エラー値・文字化け0)。P-12: 1合格(オーナー)/2合格(Claude)/3合格(オーナー)/4合格(Claude)/5合格(オーナー・COMでも確認)/6不合格(Claude: s35,74,77,92 で一覧表が下端を超え出典欄と重なる、s68も数字折り返し)/7合格(オーナー)/8合格(Claude・20シート、エラー値・文字化け0)。項目外: 小数値の棒ラベルが整数に丸め表示 (P-03 s64、P-12 s7,22,40,46,49,82)、長い見出しが2行になり小見出しに接する (P-12 s9,36,78,84 等・重なりなし)。地図の県図形は47個とも選択枠が地図全体と同じ大きさ (クリック選択はオーナー確認で問題なし)。保護ビューの帯は報告なし。不合格画面は Drive の各商品フォルダに windows-check-20261222-*.png で保存。
- **観測 (2026-12-22)** 2026-12-22 Windows の不合格の原因と範囲: どれも packages/product-factory/src/generators/pptx.ts。販売中の版と r2 は地図以外のスライドがバイト単位で同じなので、不具合は販売中の版にもある。(1) 一覧表: addTableSlide の colW の値列が 0.65 インチで、小数点を含め 6 文字以上が折り返す。13 件で折り返し 116 枚、うち下端超え 98 枚・出典欄にかかる 4 枚 (この規則は Windows の P-03 17 枚と P-12 4 枚に一致)。(2) 棒の値: addBarChartSlide が dataLabelFormatCode を渡さず、pptxgenjs 4.0.1 の既定 #,##0 になる。小数を含むグラフ 215 枚/388 枚、うち違う値が同じ表示になるもの 166 枚。(3) 見出し: addTitle の fit shrink は印を付けるだけで文字を縮めない。2 行になる見出しは文字幅の概算で 199 枚 (P-14 は 90 枚)。直し方の案: 値列を 2.1 インチに広げる・小数の桁数を値から決めて書式を渡す・見出しの文字サイズを幅から計算 (概算で最小 14pt)。棒の並び (PPTX-RANK-ORDER-01) も同じファイルなので同じ版で直す。オーナーの判断待ち: 直してから差し替えるか
- **観測 (2026-12-22)** 2026-12-22 差し替え候補を v5-20261222-boundary-r3 に作り直した (r2 は使わない)。直したのは PowerPoint の 4 点だけ: 一覧表の値の列 (388 枚)・棒の値の小数の桁 (215 枚)・1 行に収まらない見出しの文字サイズ (221 枚・最小 13pt)・棒の 1 位を一番上 (388 枚)。generator (pptx.ts) と候補の台本が同じ関数を使う。2 回作って同じ SHA、r2 との差が 4 点だけであることを 13 件で照合 (不合格 0)。private Drive に SHA 一致で保管。残り: Windows での再確認 (手順書 .claude/prompts/local/data-pack-windows-check.md。結果はブランチ check/windows-office-v5r3) → オーナー承認 → note の添付の差し替え
- **観測 (2026-12-22)** 2026-12-22 Windows実機確認 (v5-20261222-boundary-r3・13件)。Windows 11 Enterprise 23H2 (22631)・Microsoft 365 Apps 16.0.17830.20138 x64 の PowerPoint。ZIP SHA-256 は13件とも packs[].sha256 と一致。A (13件すべて・ClaudeがCOMで測定): 1合格 (一覧表の下端は最大427.2pt・出典欄の上端507.6pt・セルの折り返し0)/2合格 (表紙を除く見出しはすべて1行・最小13pt)/3合格 (棒の値3,880個が元の値と一致)/4合格 (388枚すべて県名の軸が反転)。外れたスライドなし。B (P-03・P-12・P-14・Claudeが全スライドを目視): 5合格 (はみ出し・重なり・空白なし、P-14の10枚目も読める)/6不合格 (3件とも棒グラフ30枚すべてで横軸の数字がグラフの下でなく上に出る。1位は一番上で合格)。6の原因: 値の軸のラベル位置が xlTickLabelPositionLow のまま県名の軸を反転したため上に回る。P-03 s4 で保存せずに NextToAxis と High へ変えると、どちらも下に出た。同じ設定は13件388枚すべてにあるので、残り10件も同じ見込み (画像では未確認)。C (オーナーが操作): 7合格 (3件とも修復の表示なし)/8合格 (P-12 s40 でデータの編集が開き、棒と値の表示が変わる)。保護ビューの帯は報告なし。項目外: 横軸が0から始まらない棒グラフがあり差が大きく見える (P-12 s7,25,49、P-14 s49,58,73,76,82,88,91。残り10件は未調査)。不合格画面は Drive の P-03・P-12・P-14 の各フォルダに windows-check-r3-20261222-*.png で保存。
- **観測 (2026-12-22)** 2026-12-22 差し替え候補を v5-20261222-boundary-r4 に作り直した (r3 は使わない)。r3 との差は棒グラフ 388 個の値の軸の tickLblPos を low から nextTo にした 1 点だけ (13 件で照合・不合格 0・2 回作って同じ SHA)。generator も直し、反転した棒グラフで low でないことをテストに足した。private Drive に保管。残り: Windows での再確認 (手順書 .claude/prompts/local/data-pack-windows-check.md・結果は check/windows-office-v5r4) → オーナー承認 → note の添付の差し替え
- **観測 (2026-12-22)** 2026-12-22 横軸が 0 から始まらない棒グラフは 13 件で 115 枚/388 枚と数えた (軸の最小値の指定が無く PowerPoint の自動。上位 10 の最大と最小の差が最大の 1/6 未満のグラフを数えた。この規則は Windows で見つかった P-12 の 3 枚と P-14 の 7 枚に一致。ほかの商品は計算だけで画面は未確認)。P-01 9 枚 (7,13,16,19,37,40,61,64,88)・P-02 12 枚 (13,16,28,34,37,40,49,58,64,67,70,73)・P-03 0 枚・P-04 9 枚 (4,7,13,16,19,22,25,28,58)・P-05 8 枚 (4,19,34,37,40,61,64,76)・P-06 13 枚 (13,16,19,22,25,28,31,34,37,40,43,46,91)・P-07 15 枚 (19,28,40,43,49,52,55,61,64,67,70,73,85,88,91)・P-08 9 枚 (13,61,64,67,73,76,79,88,91)・P-09 14 枚 (25,28,31,34,37,49,55,58,64,67,70,73,88,91)・P-10 9 枚 (19,25,28,31,37,40,55,64,85)・P-11 7 枚 (19,31,46,49,55,61,79)・P-12 3 枚 (7,25,49)・P-14 7 枚 (49,58,73,76,82,88,91)。直し方の案: addBarChartSlide で値がすべて 0 以上なら valAxisMinVal: 0。候補に含めるかはオーナーの判断待ち
- **観測 (2026-12-22)** 2026-12-22 オーナー決定 (会話で「0から始める変更を含めて r5 を作って」): 棒グラフの横軸を 0 から始める。差し替え候補を v5-20261222-boundary-r5 に作り直した (r4 は使わない)。r4 との差は 388 個の値の軸の最小値 0 だけ (13 件で照合・不合格 0・2 回作って同じ SHA)。generator も同じ規則で、負の値があるときだけ自動。private Drive に保管。残り: Windows での再確認 (手順書 .claude/prompts/local/data-pack-windows-check.md・結果は check/windows-office-v5r5) → オーナー承認 → note の添付の差し替え
- **観測 (2026-12-22)** 2026-12-22 差し替え候補 v5-20261222-boundary-r5 の Windows 実機確認: 全項目合格。環境は Windows 11 Enterprise 10.0.22631・PowerPoint 16.0.17830.20138 (Microsoft 365・64bit)。13 の ZIP は SHA-256 が台帳と全件一致。項目 1 (13 件・棒グラフ 388 個 = P-11 が 28・ほか各 30 を COM で計測) は全部、値の軸の TickLabelPosition=4・MinimumScale=0 固定・県名の軸の ReversePlotOrder=真で、外れたスライドは 0。項目 2 (P-03・P-07・P-12・P-14 の棒グラフ各 30 枚を PowerPoint で画像に書き出して目視) は、横軸の数字がグラフの下に 0 から並び、1 位が一番上で、棒・棒の値・出典欄との重なりなし。項目 3 (同じ 4 件をダブルクリック) は修復の表示なし・保護ビューの帯も報告なし (ZIP から PowerShell で展開した写しで確認)。確かめた人: 項目 1・2 は Claude、項目 3 はオーナー。
- **観測 (2026-12-22)** 2026-12-22 r5 は Windows で全項目合格。差し替えの承認をオーナーへ依頼中 (承認前は note に触らない)。案: 1 日目に P-03 を 1 本だけ先に替えて確認し、続けて P-06・P-07・P-01・P-02・P-04・P-05・P-08・P-09 (計 9 本)、2 日目に P-10・P-11・P-12・P-14。公開中の本文の添付だけを入れ替える方式にする (publish-product-paid-update.sh は本文を全部貼り直し、別の Mac のパスを含むので使わない)。見本の地図 1 枚と『実機確認は未了』の文も r5 に合わせる。P-06・P-07 は許諾の文 2 か所も直す (承認済み)
- **観測 (2026-12-22)** オーナー承認で note の添付を v5-20261222-boundary-r5 へ差し替え開始。1 日目 9 本 (P-01〜P-09) 済み・公開後の確認 11 項目すべて合格 (記録 data/products/note-pack-attachment-replacement-2026-12-22.json)。台帳 note-pack-deliveries.json と R2 の原稿も同じ日にそろえた。残り: ① 12-23 に P-10・P-11・P-12・P-14 を同じ手順で (node .claude/scripts/note/replace-pack-attachments.mjs update → record、--report data/products/note-pack-boundary-rebuild-2026-12-22.json --root <.local のある checkout> --commit。12-22 の添付アップロードは 9 回使用済み・上限 1 日 10 回)、その後 4 本の原稿を R2 へ保存 ② 本文の説明文で新しい ZIP と合わないもの (同梱 PNG を見本と同じとする文 = P-01・03・04・05・06・07・09・10・14、SOURCES.csv の行数が境界の 1 行分多い = 13 本、P-04 の見本の説明、P-14 の「2024年版の見本として、」の 5 回重複) の直しはオーナーの承認待ち ③ 商品ページの見本画像と landing-evidence は旧版のまま。作り直すと画像の SHA が変わるので、サイトの本番反映と同じ時に products:landing:assets で作り直す ④ 購入者としての受け取りは実購入が無く未確認
- **観測 (2026-12-22)** オーナー承認で、新しい ZIP と合わない本文の説明 4 種類を直した。P-01〜P-09 は公開済み (公開後の確認 11 項目すべて合格・R2 の原稿も保存済み)。P-10・P-11・P-12・P-14 は replace-pack-attachments.mjs の update が添付と同時に直す (試し実行は 4 本とも合格)。上の残り ② はこれで済み。残りは ① の 4 本・③・④
- **観測 (2026-12-23)** 2026-12-23 に P-10・P-11・P-12・P-14 の添付を v5-20261222-boundary-r5 へ差し替え、本文の説明も同時に直した (公開後の確認 11 項目は 4 本とも合格)。これで 13 本すべて差し替え済み。台帳 note-pack-deliveries.json は Office の実機確認日 2026-12-22 で更新、R2 の原稿 4 本も公開中の本文に合わせて保存した。価格・題名・タグは変えていない。残りは上の ③ 商品ページの見本画像と landing-evidence の作り直し (サイトの本番反映と同じ時) と ④ 購入者としての受け取りの確認 (実購入が無く未確認)

### [PRODUCT-REFERRAL-MEASURE-01] note の本文リンクに計測用の UTM を付け、商品への送客を販売まで測れるようにする
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run products:sales --workspace=@stats47/product-factory -- validate] [起票:2026-11-03] [領域:商品] [待ち:ログイン]

- **担当工程** [S] `note-manager` 先頭1記事のUTMと商品IDの対応を確認。販売の推定はしない。
- **済み (2026-11-14)**: 計測コード (GA4 の `product_click`・販売台帳の `coverage`・UTM 規約 `config/inbound-utm.mjs`) は本番反映 #1272 で main に入り、実験 EXP-013 を running にした。6 週の観測は `improvements.md` の `PRODUCT-REFERRAL-OBS-01` (判定日 2026-12-26) へ引き渡した (2026-11-22)。
- **残り**: EXP-013 の対象記事だけ、note の本文リンクに UTM を付ける (`node .claude/scripts/note/update-published-navigation.mjs --slug <key>`。note の 403 が解けてから、ログインは人手。全記事を一括で変えない)。Kindle の出典ページのリンクは次の再アップロード (`KDP-K-S1-08-REUPLOAD-01`) で入る。
- **禁止**: アトリビューション分析はしない。欠測を 0 にしない。note の編集はオーナー承認の後。
- **完了条件**: EXP-013 の対象記事の本文リンクに UTM が付き、公開 API の本文で確かめた。

### [GIT-PUSH-SSH-TIMEOUT-01] 会社の Windows PC で、push の前の検査が通った後に git が exit 141 で止まり push が届かない
タグ: [インフラ・計測] [種類:不具合] [実行:windows] [起票:2026-11-16] [領域:管理]

- **担当工程** [S] `devops-runner` Windowsで次回の失敗時刻と検査終了時刻の差を確認。再送は別。
- **起点 (2026-11-16 観測)**: `git push origin <branch>` が、push の前の検査 (`pre-push-tests.mjs`、約 10 分) がすべて通った直後に exit 141 で止まり、リモートは更新されなかった。
- **[仮説]** git は検査を走らせる前に GitHub との SSH 接続を開き、約 10 分の検査の間に社内ネットワークか GitHub がその接続を切る。**検証**: ① 検査が短く済む push で 141 が出ないか ② `~/.ssh/config` の github.com に `ServerAliveInterval 30` を入れて (オーナーの了解の上) 検査ありの push が通るか。
- **次**: 仮説が支持されたら ② の設定を入れるか、検査を先に別で走らせてから push する手順を決める。支持されなければ git の trace (`GIT_TRACE=1 GIT_SSH_COMMAND="ssh -v"`) で止まる位置を見る。
- **禁止**: 検査を毎回 `--no-verify` で飛ばす運用にしない (飛ばすのはオーナーの許可のあるときだけ)。
- **完了条件**: この PC で検査ありの push が 3 回続けて届く。

### [NSM-REVENUE-INPUTS-01] 収益を日 × 商品の明細で持ち、土曜の週次レビューをスケジュール済みタスクで自動実行する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:node --test packages/ops/src/metrics/__tests__/revenue-rollup.test.mjs] [起票:2026-11-14] [領域:管理] [進行中] [期日:2026-12-26]

- **担当工程** [S] `strategy-advisor` 進行中の担当に日別売上の欠落日1日と記録元の確認結果を照会。
- **方針 (2026-11-14 オーナー決定)**: 売上は販売元のレポートの粒度のまま、日 × 商品 × 種類の明細を `data/revenue/daily/<チャネル>-<年月>.json` (台帳 `revenue.daily`・Schema 付き) に持ち、週・月・年は `revenue-rollup.mjs` の集計で作る。明細も git に置く。週次レビューはこの Mac のスケジュール済みタスク (X 返信の承認リストと同じ方式) にし、最後まで自動で進める。計画の全文は `~/.claude/plans/gentle-strolling-tide.md`。
- **済み (2026-12-02)**: 5 チャネルの明細を取る経路と過去分。週次の判定 (`product-revenue.mjs`・管理画面 `/strategy/revenue`・週次 Issue・KPI の有料購入) は明細から出し、明細が週を覆わないときだけ `revenue-history.json` に戻る。集計 `data/strategy/revenue/rollup/` と AdSense の明細の書き込みは `measurement-collect-local.sh` が毎週作る。明細の範囲: Kindle 2026-09-03〜 (「ロイヤリティの見積り」の期間指定。画面は約 90 日前までで、それより前は `sales-ledger.json` の月別の確定だけ)・楽天 2026-01-01〜・A8 2026-08-01〜 (stats47 だけの日別は取れないので、サイト別の通算 0 円を根拠に行なし)・AdSense 2026-05-24〜11-21 (08-20〜28 は旧アカウントで記録も API の鍵も無く未計測)・note 2025-12-01〜 (販売履歴。月別の合計が売上 API の締め額と一致することを確かめた)。過去分の入口は `backfill-revenue.mjs`。
- **次**:
  1. **AdSense の 11-22 以降**は、土曜の週次 CI が日別の記録を書いたあと、Mac の取得が明細へ入れる。12-05 の取得の後に `data/revenue/daily/adsense-2026-11.json` の範囲が 11-30 まで延びたことを確かめる。
  2. A8 で発生があった月は日に割れず判定不能になる。発生が出たら、案件別 (program-detail) から stats47 の分を日に割れるかを決める。あわせて、週次収益の A8 は確定額を使っていて NSM の定義 (発生額) とずれている (`weekly-revenue.mjs` の a8 の行。明細が週を覆う週は発生額に置き換わる)。
  3. スケジュール済みタスクの週次レビュー (この Mac は `stats47-weekly-review-2`) を 1 回通し、初回のトークンを `model-usage` で記録する。
- **停止条件**: パスワード・2 段階認証・CAPTCHA を自動で通さない。欠測を 0 円で埋めない。main へのマージと本番デプロイをタスクから行わない。
- **完了条件**: 管理画面のホームで週次収益と有料購入が金額と件数で出る週があり、土曜のタスクがレビューと計画の保存まで 1 回通った。
- **変更 (2026-12-17)** AdSense の明細は 11-28 まで (12-05 取得)。W50 の取得分がまだ明細に入っていない。12-19 の土曜のタスクの後に、11-30 までの延びと、レビュー・計画の保存まで通ったかを確かめる
- **観測 (2026-12-19)** 2026-12-19 W50: KPI ツリーは NSM を 1101・ok と出し、週次メトリクス要約は楽天の週の記録が 12-02 から更新されず (17 日・上限 10 日) 判定不能。楽天の認証付き取得は pass・rows=9 なのに週の収益に入らない
- **観測 (2026-12-19)** 2026-12-19 原因の切り分け: (1) 楽天の月次台帳 data/affiliate/rakuten-results.json は 12-02 観測のまま (日別明細 data/revenue/daily/rakuten-2026-12.json は 12-18 まで取れている)。collect.mjs は台帳を capture で保管庫へ送るだけで、git へ戻す restore.mjs は CI の fetch-metrics-weekly.yml が gsc にしか呼ばず、Mac の measurement-collect-local.sh の commit_records も data/affiliate を git add しない。A8 の a8-results.json も 11-29 から同じ形。直し方は fetch-metrics-weekly に rakuten・a8 の restore を足すか、commit_records に 2 台帳を足すかの判断が要る。(2) W50 の週次収益の総額を判定不能にしたのは楽天ではなく、GA4 アフィリエイトの取得 (affiliate-ga4-weekly.yml) が 12-03 に廃止されて最終観測 11-28 のまま上限 10 日を超えたため。廃止した取得元を総額の条件から外すかは収益の契約の判断
- **変更 (2026-12-22)** 2026-12-22 照合: AdSense 日別は 12-12 まで。収益総額は W50 が判定不能、楽天の観測は 12-02 のまま。12-26 の土曜実行後に確かめる

### [OPENDATA-ARCHIVE-01] e-Stat 外の原本を非公開 R2 に一度だけ固定し、共通スキーマ経由で展開する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-14] [領域:データ] [待ち:判断]

- **担当工程** [S] `open-data-curator` 代表1版の取得条件と非公開保存の可否を照合。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: CI から 403 になる J-FLEC は取得対象から外し、no-machine-access で skip する。Mac からは取らない。
- **済み (2026-12-13)**: `data/open-data/fetch/recipes.json` の J-FLEC を `skip` (no-machine-access) にした。`npm run open-data:test` 147 件 pass、`check-datasets` error 0。

- **背景**: e-Stat 外の取り込み (`.claude/scripts/themes/ingest-*.mjs` 約 50 本) がそれぞれ原典を取りに行くため、同じサイトを何度も取得・確認している。
- **済み (2026-11-14・`99bd3ce5b` ブランチ `claude/open-data-archive`)**: 段 1 の基盤 (台帳 `open-data.fetch-recipes`・`open-data.snapshots`・`open-data.expansion`、取得の型 5 種の `.claude/scripts/open-data/fetch-source.mjs`、正規化 `normalize-source.mjs`、非公開 R2 の 2 区分、workflow `open-data-source-archive.yml`)。
- **済み (2026-11-14・段 2)**: 136 件すべてに recipe があり、`--all --dry-run` で 33 件・約 4.3GB が取得可能 (失敗 0、商用可 23・不明 10)。
- **済み (2026-11-15・段 3〜4)**: 本番反映 (PR #1274) の後、`open-data-source-archive.yml` を提供元・データセット単位で 1 本ずつ起動し、31 件・1,231 ファイル・4,287MB を非公開 R2 の `open-data/raw/` へ保存した。
- **済み (2026-11-15・段 5 の宣言)**: 12 件の正規化の宣言を `recipes.json` に書いた (Codex)。
- **済み (2026-11-15・段 6)**: 正規化表 12 件から展開候補 87 件を `data/open-data/expansion.json` に記録した (Codex。)
- **済み (2026-11-15・段 6 の再判定)**: blocked 47 件を再判定し、planned 28・rejected 37・blocked 22 にした (Codex。)
- **済み (2026-11-15・段 7 の準備)**: 県ランキング 5 本の指標を isActive: false で登録した (Codex): 中学生の数学平均正答率・小学生の算数平均正答率・熱中症救急搬送人員 (人口 10 万人当たり)・自分によいところがあると思う中学生の割合・第 1 当事者が 75 歳以上の交通事故 (人口 10 万人当たり)。
- **済み (2026-11-16・段 7 の取り込みと公開の準備)**: 本番反映 (PR #1277) の後、`external-metric-ingest.yml` (ingest=open-data-rankings) で 5 本の観測値を公開 R2 の `app/stats/<key>/values.json` へ上げた (run 43772088322。)
- **残り**: (段 2 の続き) 国交 DPF の 34 件は GraphQL API で鍵 `MLIT_API_KEY` が要る。取得の型に `graphql` を足すか、ファイル URL を解決して http-file にするかを決め、オーナーが GitHub secret に鍵を登録する。法人番号・大学ポートレート・CiNii など鍵の要る API も同じく secret の登録待ち。J-FLEC は CI から 403 なので、Mac から取るか `skip` (no-machine-access) にするかを決める。(段 5 の続き) `mode=normalize` は main のコードで動くので、次の本番反映の後に `gh workflow run open-data-source-archive.yml --ref main -f mode=normalize -f target=dataset:<id> -f dry_run=false` を 12 件それぞれ起動し、正規化表を非公開 R2 へ上げる (r2-write の待機枠は 1 本だけなので、ほかの r2-write の run が無いときに 1 本ずつ)。農業集落カード (1.1GB) は正規化の上限 256MB を超えるので見送った。ほかの商用可の残りは、地点・メッシュ・面だけで県・市区町村の粒度が無い。自治体単独のデータセットは対象にしない。(段 6 の続き) 残る blocked 22 件: 交通事故の既存 SSDS 系列の差し替え (公開中のページに効くのでオーナー判断)、日曜休診・日曜営業のフラグの定義確認、NDB の割合の分母キー (同じ母集団の受診者数) の登録。(段 7 の続き・2026-11-16 オーナー決定: 2026-11-17 の反映にまとめる) isActive: true を本番へ出す反映の後に `sync-snapshots` (ranking-items・ranking-values) を回し、`sync-ranking-keys` が開く KNOWN・sitemap の PR を反映し、`purge-cdn.yml` で消してから、5 本の `/ranking/<key>` が本番で 200 を返し値が公開 R2 と一致することを確かめる。OGP も確認する。4 週後に GSC の表示・クリックを測る。残りの planned (学力の国語 2・質問紙 7・道路 3・雪の日の事故 1) は試行の結果を見て広げる。
- **停止条件**: main への反映はオーナーの指示があるまで行わない。新しい recipe の実取得は、1 件 5GB 超か合計 6GB 超ならオーナーに確認する。API 鍵の secret 登録はオーナーが行う。
- **完了条件**: 取得できる全 recipe の原本が非公開 R2 にあり、`snapshots/` の SHA と読み戻しが一致する。展開の試行 5 本が本番で 200。
- **計画**: `/Users/minamidaisuke/.claude/plans/virtual-gathering-hopper.md`
- **OPENDATA-RANKING-PILOT-01 から移した残り (2026-11-24)**: 台帳で商用可否が不明な 31 件の規約確定 / 値の無い公開中の external 指標を止める検査 / R2 push の 3 文書と `open-data-curator.md`・`ranking-publisher.md:64`・`data-provenance-standards.md:117` の記述ずれ。次の候補は管理画面 `/data/open-data`。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: main で動作・鍵の要る 34 件は別扱い
- **観測 (2026-12-24)** 2026-12-24。法人番号の全件ファイルは取得経路が無く保留、決算カードの追加は 2025 年度の公表待ち、不動産取引価格は API キーが無く保留。感染症週報の取得手順は第 44 週の URL に固定されている

### [CF-CPU-FOLLOWUP-01] Workers CPU 課金の削減の残り (ISR の本番確認・自前クローラー・課金の通知)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-21] [領域:サイト] [待ち:承認]

- **担当工程** [S] `performance-auditor` 既存の計測からISR対象1経路のCPU差を確認。
- **背景**: Cloudflare の請求は 09-15 $11.40 → 10-15 $29.02 → 11-15 $43.71 (全額が Worker `stats47` の CPU)。主因の対策はブランチ `fix/cf-cpu-isr` (`CF-CPU-ISR-01`)。目標は品質を落とさずに月 $5〜10。
- **次 (実行順)**:
  1. **済み (2026-11-21)**: #1292・#1294 で本番反映。2 回目以降が HIT になり、裏の描き直しが止まったことを本番で確かめ、smoke の ISR 検査を strict にした。効果の判定は改善ログ CF-CPU-ISR-01 (期日 11-24)。判定はオーナーの Mac の予定タスク `stats47-cpu-isr-judge` が 2026-11-24 09:00 JST に 1 回走らせる。 **2026-11-24 の実行は保留**: 反映後の snapshot (11-22・11-23) が未着で、手元の `.env.local` に Cloudflare のトークンが無い。反映前の基準は 41,062 秒/日・0.40 秒/件・CPU 約 $24/月 (改善ログに記録)。snapshot が揃ったら再判定する。
  2. 自前の品質監査クローラー: 11-20 (UTC) のフル描画 CPU の UA 1 位は `stats47-page-quality-audit/1.0` (9,564 秒・その日の 21%)。ISR 反映後の週次で同じ値を取り直し、まだ上位なら巡回の対象を「変更のあったテンプレートの代表 URL + 全 URL を週替わりで分割」に絞る案を出す (`.claude/rules/page-quality-standards.md` の担当範囲)。
  3. 送客の無いクローラー: 11-20 の `/ranking/*`・`/areas/*` で ExaSearchBot 約 1,220 秒・SirdataBot 約 510 秒・Amzn-SearchBot 約 90 秒。`robots.ts` で止めるかはオーナー判断 (Googlebot・bingbot は止めない)。
  4. **済み (2026-11-22 確認)**: 課金の通知。予算アラートは $10・$20・$30 の 3 段 (`billing_budget_alert`・メール) が既にあり、「$3 の 1 件だけ」は古い情報だった。変更なし。利用額の上限 (超えたら止める設定) はサイトが止まるので入れない。
  5. R2 (`storage.stats47.jp`) への UA `node` の GET (1 日 約 19 万件): 11-20 のパスは `app/stats/*/values.json`・`app/blog/all.json`、送信元 IP の大半は Azure・AWS の範囲 (ASN はこのプランの GraphQL で引けず未確定)。最多は IPv6 の 1 アドレス `2001:ce8:143:6d31:…` (55,560 件) は **照合済み (2026-11-22)**: オーナーの自宅回線 (eo光・`2001:ce8:143:6d31::/64`) だった。外部ではないので WAF は不要。どのローカル処理が 1 日 5.5 万回読んでいるかは未特定 (R2 の請求は $0 なので急がない)。Azure・AWS 側の残りは外部で、止めるかは R2 が課金対象になったときに決める。
  6. **オーナー作業**: CI の `CLOUDFLARE_API_TOKEN` (ダッシュボードの名前は `stats47` と見られる・未確認) に Workers Observability の読み取り権限を足す。足すまで `fetch-usage.mjs` の route 別 CPU は「取得不能」のまま (CPU 合計は取れる)。トークンの値は変わらないので GitHub Secrets の更新は不要。権限の追加はセキュリティ設定なのでエージェントは行わない。
- **停止条件**: robots の変更・WAF・予算アラートの設定はオーナー承認の後。計測なしに対策を足さない。
- **完了条件**: 2〜6 がそれぞれ「済み」か「やらない (理由)」になり、`CF-CPU-ISR-01` の判定期日 (2026-11-24) の実測が改善ログにある。
- **地図の検収（2026-12-19）** [調査記録](../../data/reviews/analyses/2026-12-19-pc-ads-and-traffic.md) で地図CPUは24時間の31.8%。広告なしの地図をGETフォームに変更。6 の権限復旧後に日次 `routeCpu.map` の取得と公開日を確認し、既存共有URL・範囲・主題の追加解除を検収。公開後14日以上の同曜日で地図・全体のCPU、URL数、HTMLとGA4を比較して改善ログへ。欠測は保留。操作が壊れたら戻す。国・UAだけで遮断しない。
- **CF-CPU-ROUTE-WEEKLY-01 を統合 (2026-11-24)**: 6 のトークンへの Observability 読み取り権限の追加で、日次 snapshot の `routeCpu.status` が `ok` になり、週次の Cloudflare の行に route 上位が出ることも確かめる (集計は `packages/ops/src/cloudflare/route-cpu.mjs` で実装済み)。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 判定「届いた」(11-23〜28 平均 23,414 秒/日、基準 41,062 から -17,648、目標 -15,000)。品質監査クローラーを週替わりに絞る。robots での遮断は保留 / 本番反映
- **統合 (2026-11-30・CF-RENDER-CPU-01・PERF-THEME-HTML-SIZE-01)**: Worker の CPU 課金を月 $5〜10 へ下げる枝を 1 枚にする。(a) 本番反映後に代表 3 route の平均 CPU を前後で比べ、下がらなければ cachedFindRankingItem の移設を判断する (計測なしに最適化しない・11-30 判断) (b) household-food-spending の HTML 2.9MB (テーマは 11-23 実測 4.7MB) を、RSC payload の指標キー別の集計から目安 900KB へ縮める
- **(CF-RENDER-CPU-01) 2026-11-30 オーナー判断 (判断表)**: 計測で下がらなければやる。理由: 停止条件「計測なしに最適化しない」。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す
- **観測 (2026-12-20)** 2026-12-20 #1451 (Cloudflare Alert 12-18 UTC): Workers CPU 179,681,892 ms/日 (しきい値 8,000 万の 2.2 倍)、R2 Class B 2,405,662/日、請求サイクルの日割り見込み $8.408 (予算 $6.29)。12-18 は 1,994 ページの公開と、12-19 にかけての財政指標の作り直しが重なった日
- **観測 (2026-12-20)** CF-CPU-URL-01を統合。12/18 UTC の記録で routeCpu は403、Zone Analytics は権限不足。CIの読み取り範囲とzone設定を確認し、再取得で当該パスのCPUが取れた後に前後比較。301・robots確認だけでは削減としない。
- **観測 (2026-12-26)** 2026-12-26 TRAFFIC-3D-01 から引き継ぎ: 記事の一覧 app/blog/all.json を 09:56 に作り直し、09:57 に ISR・CDN・Workers Cache を消したあとも、2 記事の通常 URL は旧い題を返した (R2 の一覧は新しかった)。1 本は 2 回目の消去の直後、もう 1 本は 10:12〜10:30 の間に新しくなった。[仮説] 拠点の控え (regional cache、最大 30 分)。次に記事を公開するとき、消去の直後と 31 分後の x-nextjs-cache・cf-cache-status・題を並べて確かめる

### [DIR-PLACEMENT-CLEANUP-01] 置き場の規則から外れたスクリプト・データ・設定を正しい置き場へ移す
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-11-13] [領域:管理] [待ち:承認]

- **担当工程** [S] `devops-runner` 配置違反1件の移動先と呼び出し元一覧を検証。
- **2026-11-30 の棚卸し**: 次の 1 段: data/affiliate/ledger/placements.json の移動

- **済み (2026-11-14・dc64c4830)**: scripts/ui-theme の 5 件を .claude/scripts/ui/ へ移しました。
- **残り (データ)**: contents/ai-content/ を contents/ai-content/ へ、data/affiliate/ledger/placements.json を data/affiliate/ledger/placements.json へ、.claude/config/auth-credentials.json を config/ へ移します。手順は data-storage.md の「置き場を移す手順」に従い、RETIRED に宣言します。ai-content.staging の行は planned を transient に替えます。先に .claude/todo/backlog.md で旧パスを書いた行 (data/affiliate/ledger/placements.json と .claude/config/auth-credentials.json を書いたカード) を新しいパスに直すか、「旧パス」の印を付けます。直さないと RETIRED の検査が commit を止めます。ai-content-gemini-daily.yml は旧置き場を git add します。このため develop への push から main のマージまでを数十分に収めます。
- **残り (スクリプト)**: 1 件だけのドメインを、使い道の近いドメインへまとめます。対象は adsense の oauth-setup・content-operations・db・municipalities・ranking・site・web です。instagram/ と threads/ は .claude/scripts/sns/ の下へ移します。呼び出し元の package.json・workflow・SKILL.md は同じ差分で直します。投稿の workflow は cron で動くので、push から main のマージまでを数十分に収めます。
- **残り (本番の確認)**: main のマージの後、移した workflow (publish-ai-content・ai-content-gemini-daily・Threads と Instagram の投稿) を手動起動し、新しい置き場へ読み書きすることを確かめます。
- **追補 (2026-11-14)**: `config/datasets.mjs` の `ai-content.staging` の行は planned:true のままだが、置き場は outbox である。check-datasets は planned の行に追跡ファイルが当たると error にするので、ランキング解説の公開待ち JSON を push する commit が止まる。transient に替える。
- **完了条件**: 上の置き場が無くなり、npm run check-datasets と npm run preflight:pr が通り、移した workflow が新しい置き場へ書くことを手動起動で確かめています。
- **DATA-LAYOUT-MOVE-01 から移した未決 (2026-11-24)**: SEO の日次系列 (`data/seo/rank-history/`・`selections/`) の保持期間 (`prune-state-snapshots.test.mjs` に「保持期間は未決」で宣言)。 2026-11-22 に 182 件の寿命を付けて外した: 索引 `seo.rank-history-summary` が全件のハッシュをつなぎ過去分の削除を禁じるので、寿命を付けるなら索引を縮める処理と一緒に入れる。
- **進捗 (2026-11-24・e604c688c)**: 1 本だけの `adsense/` を `google-admin/` へまとめた。instagram/ と threads/ は main の cron が名指ししているので、main への反映と同時に移す。残りのスクリプトとデータ 3 件は別の場所の変更を伴う。
- **2026-11-30 (起票候補から)**: `data/affiliate/ledger/placements.json` の ranking の右レールの記述 (「右レールの最後」「ヘッダーの下 80px」) が、11-25 の top-14 の変更と食い違ったまま。placements.json を移すときに一緒に直す
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「data/affiliate/ledger/placements.json を data/affiliate/ledger/ へ移し、呼び出し元の参照と旧パスを書いたカード行を同じ差分で直し、RETIRED に宣言する (npm run check-datasets 通過まで)」。確かめ方: git ls-files data/affiliate/ledger/placements.json が空で、npm run check-datasets が通る (データ 3 件・スクリプト・本番確認を別カードに分けた後の各完了条件)
- **観測 (2026-12-17)** 広告の枠の台帳を data/affiliate/ledger へ移し、1 本だけの置き場のスクリプト 5 本をまとめた (6dda8f064)。AI 解説の公開待ち (contents/ai-content への移動) は、main の定期実行が旧い置き場を名指ししているため枝 feat/state-r2-cutover に置いた。次の本番リリースの直前に develop へ入れる
- **変更 (2026-12-17)** 残りの移動は枝 feat/state-r2-cutover にあり、次の本番リリースの直前に develop へ入れる。リリース後に workflow 4 本を手で流して新しい置き場へ書くことを確かめる

### [POPULATION-MUNICIPAL-COVERAGE-01] 既存配信の一般世帯人員の市区町村欠落と取得表の記録を是正する
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-12] [領域:サイト] [待ち:承認]

- **担当工程** [S] `data-ingester` 一般世帯人員の欠落年度1年を原典の自治体数と照合。
- **2026-11-30 の棚卸し**: 次の 1 段: A710201 の欠落年度の照合

- **証拠**: P-01改訂用に原典0000020201から取得したA710201は2000・2015年とも1,741自治体ある。
- **次・順序**: data-ingesterが既存指標の取得条件と原典メタを照合→修正済みの共通city取得経路で欠落年度・古いmetaを再生成→地域マスタによる全件性と実際の表ID・cat01を検査→既存のR2反映手順へ渡す。別途、recipeの既存configHash互換性を保ったままcitySource単独の変更を検出できる契約を設計・検証する。P-01の入力は再取得済みなのでこの不具合の値で補完しない。
- **停止条件**: 一般世帯/総世帯や日本人/総数の定義が一致しない場合は投入しない。
- **完了条件**: 対象年度の自治体数が原典と一致し、配信メタから正しい表・条件を追跡できる。転出者の欠年は取得または原典欠測の理由を記録する。
- **変更 (2026-12-17)** 無人の処理では閉じられない: 取り込みの作り直しが要る (class impl-large)。3 回の実行 (11-28・12-05・12-13) で選ばれ続け、解消は 0 件だった
- **観測 (2026-12-17)** 配信中の一般世帯人員の市区町村数を実測した: 2000 年 1,627・2005 年 1,912・2010 年 1,913・2015 年 1,048・2020 年 1,913。原典は 2000・2015 年とも 1,741。生成は 2026-05-27 で取得条件 (recipe) が無い。次: 修正済みの取得経路で data-refresh.yml から再取得する
- **観測 (2026-12-17)** data-refresh.yml を書き込みなしで流した (run 49998442055)。今の経路なら 5 か年で 9,563 行を取れる (配信中は 8,413 行)
- **変更 (2026-12-17)** 再取得の試し実行は通った。残りは general-household-members の観測値を R2 へ上書きする承認と、その後の自治体数の照合

### [KNOWHOW-SUBSIDY-EVIDENCE-01] 有料記事「創業計画書・持続化補助金の売上の根拠を、家計調査 × e-Stat × Claude Code で作る」を 1 本出し、4 週の実売を確かめる
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:商品] [待ち:判断]

- **担当工程** [S] `note-manager` キットの4週判定とオーナー判断を確認し創業計画書の1欄を選定。
- **位置づけ**: `KNOWHOW-PRODUCT-PILOT-01` のテーマ候補 (E)。売れた唯一の系統 (e-Stat × Claude Code) を、使い道 (計画書の根拠) で切り直す。採否と順番は `SUBSIDY-EVIDENCE-STRATEGY-01`。根拠は `docs/02_実装計画/49_補助金の根拠データとAIノウハウ展開仕様.md` §5・§8。
- **読者**: 自分で申請書を書く創業予定者・小規模事業者 (仕様 §3 の A)。支援者 (B) は反応を見てから別の記事で。
- **中身**: 公庫の創業の手引の式「○km 圏内の世帯数 × 1 世帯あたり消費額 × シェア」のうち、単価の項を家計調査から出す手順。品目の選び方、使う年、52 市に無い地域の扱い (推計と明記)、出典の書き方。同梱はスクリプトと計算シート。世帯数は jSTAT MAP で出す方法を案内する (無料の公式ツール)。芯は操作の手順ではなく「どの統計のどの表を、何年の値で、どう組み合わせるか」。
- **価格**: 500〜980 円の買い切り (note)。データ集の価格の実験とは別の商品として記録する。
- **次 (実行順)**: ① 家計調査の品目別の値の世帯区分 (二人以上の世帯か総世帯か) を統計局の公式で確かめ、掛ける世帯数とそろえる ② 総務省の回答 (2025-10-10 付。参考資料の提供は書類の作成に当たらないとする趣旨) の原文を探して確かめる。見つからなければ、文例・ひな形を載せない設計のまま、商品の説明に「申請書の作成は申請者本人か行政書士」と書く ③ 原稿とスクリプトを作る ④ オーナーの承認後に公開し、4 週の閲覧・購入を販売台帳に記録する。
- **判定 (提案値)**: 続ける = 購入 3 件以上。やめる = 閲覧 300 以上で購入 0。閲覧 300 未満なら導線を足して 1 回だけ 4 週延ばす。
- **停止条件・禁止**: 「採択される」「通る」と書かない。欄にそのまま貼れる文例・埋めるだけのひな形を載せない。制度の回・締切は要領の版と確認日つきで書く (持続化 一般型 第 20 回は 2026-12-15 締切)。note への公開・価格の変更はオーナーの承認と人手のログインを経てから。
- **完了条件**: 4 週の実売 (0 件なら 0 件と、考えられる理由) が台帳にあり、続ける・直す・やめるをオーナーが決めた。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 判定の数値が決まっている・公開は別承認
- **2026-12-04 前提の変更**: ノウハウ商品はキット 1 本が本体になり、この記事は使い道別の単品の 1 つになった。使い道別の単品はキットの判定 (`EXP-015`) が出るまで作らないので、着手はその後 (`KNOWHOW-PRODUCT-PILOT-01` の 2026-12-04 の決定、事業戦略 §4.4)。判定の数値はこのカードと展開仕様 §8 が正本で、事業戦略には写していない。
- **観測 (2026-12-21)** 前提の変更 (2026-12-21 オーナー決定): キットの単品販売は取りやめ、ノウハウ商品は公務員AIノートのメンバーシップ一本 (MEMBERSHIP-LAUNCH-01)。キットの判定 (EXP-015) を待つ前提は無くなった。行き先・時期はメンバーシップの形に合わせて決め直す

### [KNOWHOW-FREE-COURSE-ENTRY-01] 無料の入口記事「統計局の講座で Excel でやった集計を、Claude Code で 5 分にする」を出し、有料記事へ流れる数を 4 週測る
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:商品] [待ち:判断]

- **担当工程** [S] `note-manager` キットの4週判定後に無料導入1本と既存導線の重複を確認。
- **2026-12-04 前提の変更**: 有料マガジンは止めるので、入口記事の行き先は e-Stat × Claude Code キットにする。

- **起点**: 統計局の「社会人のためのデータサイエンス入門」は累計 23.1 万人で、e-Stat と Excel の手作業を教えている。
- **未検証**: 既存の有料マガジン「公務員の e-Stat × Claude Code 実務ガイド」(1,480 円) は売れたのが 2 件で、この母集団に届いていない可能性がある。庁内で外部の生成 AI を使えない職員が多いなら、読者は講座を受けた個人・診断士・コンサル・研究者・記者の側に寄る。
- **中身**: 講座と同じ題材 (e-Stat の表を落として集計しグラフにする) を、手作業と Claude Code で並べて見せる。所要時間は自分で測った値だけを書く。講座の教材そのものは写さない (題材の種類を合わせるだけ)。末尾で `KNOWHOW-SUBSIDY-EVIDENCE-01` の有料記事と既存のマガジンへ 1 行ずつ案内する。
- **集客**: note の中の検索・推薦が主。stats47 の Claude Code 連載は 28 日 25 PV なので、サイトからの送客は当てにしない (事業戦略 §4.6)。
- **判定 (提案値)**: 4 週の閲覧と、有料記事へ流れた数 (note のダッシュボードの記事別の閲覧で見る)。閲覧 100 未満なら入口として成立していないので、題名と検索語を 1 回だけ変える。
- **停止条件・禁止**: 「稼げる」「誰でも」と書かない。公開はオーナーの承認後。
- **完了条件**: 4 週の閲覧と有料記事への流れが記録され、入口を続けるか・題材を変えるかを決めた。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 費用が小さい・打ち切りの基準がある
- **観測 (2026-12-21)** 前提の変更 (2026-12-21 オーナー決定): キットの単品販売は取りやめ、ノウハウ商品は公務員AIノートのメンバーシップ一本 (MEMBERSHIP-LAUNCH-01)。キットの判定 (EXP-015) を待つ前提は無くなった。行き先・時期はメンバーシップの形に合わせて決め直す

### [WINDOWS-LOCAL-GATES-01] 会社の Windows PC でだけ落ちる検査を直す (パス区切り・改行)
タグ: [インフラ・計測] [種類:不具合] [実行:windows] [起票:2026-11-10] [領域:管理]

- **担当工程** [S] `tdd-guide` 改行に依存する失敗例1件をWindowsとMacのfixtureで比較。
- **証拠 (2026-11-10)**: `apps/web/scripts/lib/__tests__/blog-fullbleed-cli.test.ts` の 2 件が、パス区切り (`\`) を `/` の正規表現で照合して落ちる
- **証拠 (2026-11-10)**: `packages/data-configs/mirror/unit-semantics.mjs` は `eol=lf` の属性が無く、作業ツリーで CRLF になって `preflight:pr` の Unit Semantics Mirror が落ちる (`git ls-files --eol` が `i/lf w/crlf`)
- **証拠 (2026-11-10)**: `apps/admin/tests/unit/agent-models.test.ts` が、期待値 `.claude/agents/broken.md` に対して区切りが逆のパスを返されて落ちる。
- **証拠 (2026-11-11)**: テーマの `evaluate-theme-experiments` の CLI テスト 7 件が、`--import` に Windows の絶対パスを渡して `ERR_UNSUPPORTED_ESM_URL_SCHEME` で落ちる (file URL にする必要がある)。`npm run theme:quality:test` は 551 件中 8 件が失敗し、残り 1 件は preview ゲートウェイの 502 のテスト
- **証拠 (2026-11-11)**: `.claude/scripts/lib/__tests__/data-refresh-scoped-workflow.test.mjs` が、`spawnSync` で `node_modules/.bin/tsx` を起動できず `status: null` で落ちる
- **観測 (2026-11-20)**: `preflight:pr` で 68 中 6 ゲートが落ちた。Year Code Mirror・Unit Semantics Mirror と、pre-commit の `r2-keys:mirror:check` は作業ツリーの CRLF で落ちる (作り直すと中身の差は 0 で通る)。Sitemap / Tag Keys・seo-meta-facts は R2 の公開 URL の取得が `TypeError: fetch failed` (会社のプロキシ)。data-refresh-scoped-workflow のテストも同日まだ `status: null`
- **観測 (2026-11-24)**: マージのコミットの pre-commit で `apps/web/scripts/lib/__tests__/blog-image-render.test.ts` が一時ファイルの削除で `EBUSY: resource busy or locked` (Windows のファイルロック) で 1 回落ち、同じ内容の再実行で通った。同日の pre-commit は 1 回 38 分かかった
- **証拠 (2026-11-12)**: `.claude/scripts/note/__tests__/attachment-dom.test.cjs` の「無料説明文の同名言及を無視し、折り返し段落のDOM先頭を選ぶ」が、生成した式に `keys Home|index($0,h)|startsWith` が無いことの検査で落ちる (読むファイルは作業ツリーで CRLF。差分の無い作業ツリーでも落ちることを段 13 の検証で確認)。Mac (改行は LF) の作業ツリーでも同じ検査で落ちる (2026-11-13 確認)。`.claude/scripts/note/editor-helpers.sh` の `ins_file` に `index($0,h)` が残っているためで、改行コードは原因ではない。Windows の件と分けて、`ins_file` を `attachment-dom.cjs` の式へ寄せるかテストを現状に合わせるかを決める
- **証拠 (2026-11-13)**: `apps/web/src/config/__tests__/gone-blog-publication.test.ts` の 3 件 (「…はslug指定でも旧原稿path指定でも再公開を拒否する」) が、変更の無い本体ツリーでも落ちる (原因は読んでいない)
- **証拠 (2026-11-13)**: `apps/web/src/__tests__/region-page-no-comparison.test.ts` の 3 件が、列挙したパス (`appareaspage.tsx`) を `/` 区切りの期待値と比べて落ちる (CF-CPU-URL-01 の作業中の vitest で観測。触っていないファイル)
- **完了条件**: この PC で `npm run preflight:pr` の該当の 2 ゲートと、`apps/web/scripts`・`apps/admin` の vitest、`npm run theme:quality:test` が通る
- **統合 (2026-11-13)**: `ADMIN-AGENT-MODELS-WIN-PATH-01` をこのカードへ統合した。 (参照: #1258)
- **確認の追加 (2026-11-13・消した `ADMIN-VITEST-TIMEOUT-01` から)**: `apps/admin/vitest.config.mts` の testTimeout と hookTimeout を 120 秒にした (`ce725a765`)。この PC で tsc や dev サーバーと並行して `npm run test --workspace apps/admin` を流し、タイムアウトが 0 件かを確かめる。
- **確認の追加 (2026-11-13・消した `ROOT-TSX-NODE-PIN-01` から)**: この PC の Node は 22.14.0 で、`.mjs` が `.ts` を直接 import すると `ERR_UNKNOWN_FILE_EXTENSION` で落ちる (型の除去が既定で有効なのは 22.18 から)。`.claude/scripts` に約 10 本ある (`ads/build-placement-map.mjs`・`estat/gen-ssds-configs.mjs`・`lib/internal-link-lint.mjs` など)。22.14 を支えるなら tsx 経由にし、支えないなら Node を上げる (オーナーが決める)。ルートの devDependencies への tsx の追加は `7f6f18db0` で済み。
- **観測 (2026-11-14・Mac)**: `attachment-dom.test.cjs` の 1 件は Mac でも落ちるので、Windows 固有ではない。
- **再観測 (2026-11-15・R2 Stage 3 batch B)**: `node --import tsx --test .claude/scripts/note/__tests__/attachment-dom.test.cjs` の同じ 1 件が `ERR_ASSERTION` (`/keys Home|index\(\$0,h\)|startsWith/` に一致) で失敗。
- **再観測 (2026-11-20・Mac)**: 同じ 1 件が同じ assert で失敗 (note のテストを packages へ移す作業中に確認。) (参照: d3ce3bac09)
- **進捗 (2026-11-24・2782b6684)**: ins_file を attachment-dom の式へ戻し、パス区切りに依存する 2 本のテストを直した。残り: note エディタでの ins_file の実地確認、admin と web/src のテスト、CRLF の 3 ゲート、spawn の件、Windows での確認。
- **進捗 (2026-11-25・630386cf4)**: `.gitattributes` に `*.mjs *.cjs *.mts *.cts` の `eol=lf` を足し、`apps/web/postcss.config.mjs` を LF にし、tsx の起動を `node --import tsx` に、agent-models のパス比較を `/` にそろえた。残り: Windows 実機での確認 (全件未実施)、`gone-blog-publication.test.ts` と `blog-image-render` の EBUSY、`apps/web/src` のテスト。
- **統合 (2026-11-30・WINDOWS-LOCAL-TEST-FAILURES-01)**: Windows の手元でだけ落ちるテスト 4 種 (時間切れ・一時パス長・空の snapshot・agent-models のパス区切り) も、このカードで CI と同じく通す。完了条件は「Windows で当該のテストと検査がすべて通る」
- **変更 (2026-12-17)** 残りは Windows の実機でしか再現しない (EBUSY・改行・起動)。Mac では region-page-no-comparison.test.ts が通り、gone-blog-publication.test.ts は無くなっている
- **観測 (2026-12-25)** 12/25 preflight:pr で 73 中 7 件が落ちた。r2-keys と year-code の鏡 4 件は作業ツリーだけ CRLF (取り直すと合格)。Sitemap / Tag Keys と seo-meta-facts は証明書とプロキシを渡すと合格。残り 1 件は main の先行 (取り込みで解消)。push 前のテスト measurement.test.mjs は python3 が Store の空コマンドで落ちたので、その場で直した
- **観測 (2026-12-25)** 12/25 data-configs の vitest で estat-table-reader.test.ts の 1 件が、期待値の /private/tmp/… が C:\private\tmp\… になって落ちたので、その場で直した。recipe.test.ts の全指標のレシピの検査は単独で 138 秒かかり、ほかの検査と並行すると 180 秒の上限で時間切れになる
- **観測 (2026-12-25)** 12/25 会社の PC で全件を流し、落ちた 6 件を直した。直した後に合格したのは theme:quality:test (583 件・失敗 0)、admin の ops-pages、web の right-rail-banner-contract。鏡の検査 4 本は、eol=lf なのに CRLF のまま残っていた 980 ファイルを LF に直して合格。apps/web の scripts 298 件は失敗 0。残り: data-refresh-scoped-workflow.test.mjs の全件の流し直し (本文を bash の引数で渡すと約 8,000 文字で切れるので、ファイルで渡す形にした。1 件約 50 秒で全体は約 38 分)、preflight:pr の通し、Node を 22.18 以上に上げるかの判断 (オーナー)
- **観測 (2026-12-25)** 12/25 packages/ops/src/themes の ingest-bridge-inspection-age・ingest-cultural-heritage・ingest-property-prices も python3 を直接起動する。この PC の python3 は Store の空コマンドなので、取り込みは動かない見込み (未実行)
- **観測 (2026-12-25)** 12/25 data-refresh-scoped-workflow.test.mjs は修正後に 58 件すべて合格 (約 52 分)。別に npm run test:claude-lib-contracts がこの PC で 532 件中 13 件落ちる (同じ一覧の CI の job は合格)。state-r2-migration.test.cjs 5 件・quality-gate.title-ng.test.mjs 6 件・quality-gate.content-followup.test.mjs 1 件・theme-weekly-workflow.test.mjs 1 件で、出ているエラーは --import への Windows の絶対パス、.ts の読み込み (Node 22.14)、パスの * が展開されないこと
- **観測 (2026-12-25)** 12/25 上の 13 件を直し、この PC で test:claude-lib-contracts (535 件と 32 件) と packages/ops/src/blog のテスト 242 件の失敗が 0 になった。前半が落ちて流れていなかった後半の 5 件と、同じ起動方法の兄弟 5 ファイルも直した。本体の不具合が 2 つあった: 記事ゲート quality-gate.mjs は C:\ の形のフォルダを slug と取り違え、背景の検査を npx で呼ぶため Windows では動かず、背景の無い記事が警告だけで通っていた。残り: themes の取り込み 3 本の python3、preflight:pr の通し、Node を 22.18 以上に上げるかの判断 (オーナー)

### [PRODUCT-LP-SHOWCASE-01] 商品の LP (サイトの商品ページと note の記事) を、1 つの画像指定から全商品へ作れる仕組みとゲートにする
タグ: [収益化] [種類:改善] [実行:対話] [検証:npx tsx apps/web/scripts/generate-product-storefront.ts --check] [起票:2026-11-10] [領域:商品] [待ち:ログイン]

- **担当工程** [S] `data-pack-manager` 1商品のLPとnote見本の差分を確認し共通画像の要件を確定。
- **済み**: 全14商品の固定販売版LPを本番に出し (PR #1252・#1258、main `0e07839fb`)、本番14LPと画像59枚のSHA256を台帳と照合した。
- **オーナー決定 (2026-11-12)**: PRICE-DATA-PACK-2026-11 による表示変更の保留を解除した。実験のstatusと価格は変えず、公開時に表示変更日を記録して価格効果の比較と混同しない。
- **残り (実行順)**:
  1. note更新: Windowsでは通信フィルターがHTTP 503を返し、別環境は今は無い (11-13 オーナー回答)。許可された環境で、既存添付を保持して分析ZIPを追加し、価格不変・有料本文保全・添付の非露出を確かめて共通release CLIへverification JSONを渡す。無料部分14本の初稿反映と、公開中の添付と固定納品版の照合も行う。添付は1日10回までで、制限が出たら翌日に回す。
  2. 保存原稿の古い価格 (P-01〜P-12) を現公開価格に同期し、private R2へ再保存する。
  3. P-01改訂案 (`products.landings` の `analysisRevision`、`products:analysis:build` / `check`) は、Excel実機確認、現行134指標版との同梱か差替えと価格の決定、改訂ZIPと原稿の非公開保全、オーナー承認後の販売版公開の順に進める。5商品の改訂案も実機と目視で確かめる。
  4. 仕組み: `figure-specs.json` に `section`・`alt`・節の `lead` を持たせてSchemaで固定し、公開してよい部分のgit写しから `generate-product-storefront.ts` が `showcase` を導出して `STANDALONE_NOTE_PRODUCTS` の手書きを消す。画像は `push-exact-r2-assets.ts --manifest` でsha256一致分だけ置き、showcase全URLのGET検査 (200・image/png・sha256) とLPの無い商品の縮小専用上限を足す。
  5. CDNの404記憶を避けるため、置く前に公開URLを読まず、不一致なら `gh workflow run purge-cdn.yml -f prefix=app/products/<slug>/showcase` で消す。この手順を `/build-data-pack` のE2と `note-image-assets.md` に書く。
  6. 許可された環境で `C:/tmp/stats47-population-research` と、Temp配下の `stats47-theme-product-check-20261113`・`stats47-product-release-20261113` だけを削除する。`.local/data-packs/P-01/analysis-20261112` は保持する。
- **停止条件・禁止**: 納品実物と説明が合わない商品は PRODUCT-PACK-CONTENT-MISMATCH-01 で解消するまで公開しない。R2書き込み・CDN消去・note更新・本番デプロイはそれぞれオーナー承認を取る。型の台帳に無い図を載せない。改訂案を販売版へ自動昇格せず、既存固定版を上書きしない。Office実機未確認を合格扱いしない。制限や削除拒否を別経路で回避しない。Kindle 13件は対象外。
- **完了条件**: 全14件のnote確認とpublished台帳・公開LPの作成例が一致し、本番画像が表示される。サイトとnoteの見本が同じspecから作られ、手書き `showcase` が0件、見本全URLのGET検査が通り、LPの無い商品の上限が0、`maxUntypedProductArticles` が下がっている (PRODUCT-SAMPLE-TYPED-01 を統合)。関連: PRODUCTS-PAGE-CONTENT-01。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: この Mac で実行できるかの確認が前提
- **観測 (2026-12-17)** PRODUCT-ANALYSIS-WIRING-01 から: 分析軸で保留のままの 11 件は products.landings の axes に理由がある。このうち取得済みの値だけで作れるのは P-03 の県間比較 (47 県×6 年) 1 件。ほかの 10 件は追加の取得が要るので、商品が売れると分かるまで手を付けない
- **観測 (2026-12-22)** 2026-12-22 照合: 本番の商品ページ 14 件は、作成例の見出し・説明・画像 (59 枚の SHA-256) が台帳と一致し、generate-product-storefront.ts --check も合格。note の公開中の無料部分には作成例が入っていない (P 系 13 本は見出し 0 件・画像は旧見本 1 枚。MUNI は見出し 1/4・画像 11 枚)。価格は 14 件一致。残りは note 14 本の無料部分の公開 (承認とログインが要る)

### [BLOG-KAKEI-PUBLISHED-FACT-FIX-01] 公開済みのビール系の記事 2 本に、出典と合わない記述がある
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-09] [領域:サイト] [待ち:承認]

- **12/20 整理** 旧2本と移管分8本の公開処理を繰り返さない。残件は下記12/17の判断を優先する。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [S] `blog-editor` 審査済み1記事の公開版と是正稿を照合し未反映箇所だけを抽出。
- **事象 (2026-11-09、下書き `beer-happoshu-liquor-tax-steps-household-response` の書き手が照合で発見)**: ① `blog:beer-vs-happoshu-shift` は「新ジャンルは家計調査で別区分」と書くが、統計局の品目分類では発泡酒の品目 (3X7) に新ジャンルを含む。
- **次**: ① 統計局の家計調査の品目分類 (用語の解説・収支項目分類) と国税庁の酒税の資料を取得して、2 本の該当箇所と照らす ② 誤りなら `/blog-revise-fix` で直し、critic を通す。
- **完了条件**: 2 本の該当箇所が公式資料と一致するか、記事の値の根拠が本文に書かれている。
- **残り (審査は通ったが残る指摘)**: ① (2026-11-09 済み・オーナー判断で題を本文の結論に合わせた。critic PASS・develop へ push 済み) ② household のコーヒー豆相場「約2倍」に出典が無い ③ household のビール値 (2019=10,720 / 2024=12,934) が beer-peak (0003343671 の月次合計 10,721 / 12,933) と 1 円ずれる (表の違いか丸めか未確認) ④ beer-vs-happoshu の焼酎との比較が一本化後も成り立つか未確認。
- **移した残り (2026-11-24・旧 BLOG-ENGEL-VALUE-MISMATCH-01)**: エンゲル係数の系の記事 (用途分類) と食料の構成比 (品目分類) で、同じ年の値が 3 通りある。どの記事がどちらの分類を使うかを並べ、本文に分類を書く。
- **観測 (2026-12-16)** 2026-12-16: オーナー承認で書き直した 9 本を公開した (製造業の愛知・医薬品・貯蓄・家計支出・通信費・国際協力ボランティア・エンゲル係数の 3 本)。8 本の run 49796784712 は、索引作りで R2 の読み取りが 1 件 409 を返して止まり、キャッシュの消去が飛んだ。8 本を指定して流し直し (run 49802588331)、409 は 3 回まで読み直すようにした
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「contents/blog/per-capita-income-gap/review.md の判定を読み、PASS なら承認用の差分一覧を作る」。確かめ方: contents/blog に per-capita-income-gap が無く本番の本文が差し替え稿と一致し、beer-peak の扱いが記録されている
- **変更 (2026-12-17)** 残るのは per-capita-income-gap (審査 PASS・未公開) の公開の承認と、beer-peak の年間値を年次表に直すかの判断。ほかの 2 本と移した 8 本は公開済み
- **観測 (2026-12-25)** 2026-12-25 家計調査の対象 (都道府県庁所在市・二人以上の世帯) を書いていない公開記事は 131 本 (前の検査の 81 本は拾い漏れがあった)。124 本は決まった 1 文を機械で足せる (64a24dc107・fix-broken-internal-links.mjs。dry-run だけで R2 は未変更)。残る 7 本は人が直す: bank-deposit-balance-shikoku-anomaly・household-survey-clothing-footwear-expenditure-prefecture (対象の違う指標が混ざる)、microwave・pocket-money-group・recreational-services-group・social-expenses-group・gasoline-consumption-quantity-vs-public-assistance (単身世帯を含まない値なのに、単身世帯で差を説明している疑い)。反映は記事内リンクの置換と同じ 1 回で行い、オーナーの承認が要る
- **観測 (2026-12-25)** 2026-12-25 上の 7 本を読んで確定。差し替え表 (broken-link-remap.json の textFixes) に 6 本を載せた: 単身世帯で差を説明していた 4 本、出典を家計調査と取り違えていた被服の 1 本 (正しくは全国家計構造調査・都道府県全域)、対象を足す gasoline-vs-public-assistance。bank-deposit は家計調査をリンクで紹介しているだけなので変えない。機械で 1 文を足すのは 126 本になった。残りは R2 への反映の承認だけ

### [MUNI-THEME-INDEX-STAGING-01] 市区町村×テーマのページを、人口の多い市から段階的に検索に出す
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-11-09] [領域:サイト] [待ち:承認]

- **担当工程** [M] `theme-portfolio-manager` 先頭の1市について公開条件とインデックス候補の差を確認。
- **拡大前の確認 (12-15)** MUNI-THEME-METRICS-01 の主題と表の照合を先に行う。全国比較の24テーマ中9テーマが4組の同一指標配列。市別ページも同じ選択関数を使う。県内ランキングの段階公開とは区別する。

- **決めてあること (2026-10-31 オーナー決定)**: 市区町村×テーマのページ (`/areas/県/cities/市/テーマ`、約 45,900) は最初 noindex・サイトマップ外で、人口の多い市から段階的に検索に出す。
- **次**: ① 最初に出す市の範囲 (人口の閾値) と 1 回の件数を決める ② その範囲だけ index・サイトマップへ入れる ③ 4 週の登録数と表示を記録してから次の範囲へ広げる。
- **停止条件**: 本番反映はオーナー承認の後。中身の薄いページ (値が少ない市) を検索に出さない。
- **完了条件**: 最初の範囲が検索に出て、4 週の登録数と表示が記録されている。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 30 万人以上の 85 市 (約 2,300 ページ) から / 本番反映
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「人口 30 万人以上の 85 市だけ index にして sitemap へ入れる判定関数と、その単体テストを手元で作る (反映はしない)」。確かめ方: 30 万人以上の 85 市のテーマページが index かつ sitemap 入りになるテストが通り、反映後に 4 週の登録数が記録されている
- **観測 (2026-12-17)** 実装済み (develop): 人口 30 万人以上の 84 市区 (2025 年の値。決定時の見積もりは 85) を apps/web/src/config/city-theme-index-stage.ts に固定し、ページの robots とサイトマップが同じ判定を読む。指標が 3 つ未満のテーマは出さない。残り: 次のリリースで反映 (承認は 2026-11-30 に済み) した後、4 週の登録数と表示を記録して次の段を決める
- **変更 (2026-12-17)** 実装は develop にある。残りは次の本番リリースと、その後 4 週の登録数と表示の記録

### [RANKING-CARD-WEBP-UNUSED-01] ランキングカードの WebP 4,918 枚の読み手を確かめ、不要なら生成と週次修復を止める
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:grep -rn "rankingThumbnailKeys" apps packages] [起票:2026-11-06] [領域:サイト] [待ち:判断]

- **担当工程** [S] `image-prompt-curator` 既存の判断と現在の参照数を照合。不可逆な削除は今回の対象外。
- **済み (2026-11-14・990e1d6b9)**: 読み手を確定した。 (参照: 15248a33e1)
- **残り (判断)**: (a) R2 の `app/ranking/<key>/thumbnail-{light,dark}.webp` と `thumbnail.json` 約 4,900 枚を削除するか。推奨は、R2 のアクセスログで 2 週間ほど外部からの取得が無いことを確かめてから削除する (根拠: コード上の読み手は無いが、外部サイトの直リンクはリポジトリからは見えない。保管費用は小さいので急がない)。(b) 経路 `ranking-card-motif` を続けるか取り下げるか。推奨は取り下げ (根拠: 絵を載せるカード画像の表示面が無く、反映の前提になる計装の対象も無い)。続ける場合は、表示面を先に決める。(c) `OGP-RANKING-CARD-BLOG-REPAIR-01` の ranking 分は、生成を止めたので閉じる。
- **完了条件**: オーナーが (a) と (b) の方針を決め、(a) で削除と決めた場合は R2 の該当キーが 404 になり、(b) で取り下げた場合は `config/image-generation-routes.json` の `ranking-card-motif` と `data/ogp/ranking-card-motif-trial.json` と ogp-image-standards.md の該当節が外れている。
- **オーナー決定 (2026-11-24)**: 推奨どおり (a) R2 アクセスログで 2 週間外部取得が無いのを確かめてから削除、(b) 経路 ranking-card-motif を取り下げ を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: R2 のアクセスログで外部取得の有無を 2 週間見る。実行 (R2 の削除) はオーナーの承認の後
- **(b) は済み (2026-11-24・a2e213f57)**: 経路 `ranking-card-motif` を `config/image-generation-routes.json` から外し、`data/ogp/ranking-card-motif-trial.json` と `ogp-image-standards.md` の「ランキングカードの絵」の節を消した。残りは (a) R2 の約 4,900 枚の削除で、2 週間のアクセスログの確認とオーナーの承認の後。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の削除。理由: 11-24 オーナー決定で (a)(b) 採用・(b) は完了

### [MUNI-SIZE-RANKING-01] 1事業所あたり出荷額の市区町村ランキングを作る
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-06] [領域:データ] [待ち:承認]

- **担当工程** [M] `ranking-expander` 事業所数の2023年の表の有無を確認。異なる年を混ぜない。
- **起点**: M01 の結論の中心の指標なのに、市区町村ランキングが無い。
- **やること**: ① 出荷額 (2023 年) と事業所数 (2024 年) の年のずれを許すかを決める ② 市区町村の値の作り方を `.claude/rules/metric-config-standards.md` の多段依存に沿って決める ③ R2 へ生成して公開する (本番の反映はオーナーの指示で) ④ 記事の案内を足す。1 人あたり出荷額の市区町村ランキングも同じ手順で判断する。
- **完了条件**: 問いの詳細の市区町村の欄にリンクが出て、本番で開ける。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 年のずれは許さず、事業所数の 2023 年があるかを確かめてから作る / 本番反映
- **2026-11-30 の確認**: 公開 R2 の manufacturing-establishments/cities.json は 2021〜2024 年 (45,903 行) で、2023 年がある。出荷額 (2023 年) と同じ年で割れる。指標の定義は 11-30 に着手
- **2026-11-30 の定義 (2351d8dbb)**: `manufacturing-shipment-amount-per-establishment-city` (出荷額 C3401 ÷ 事業所数 C3403、同じ年だけ・2021〜2023 年・百万円・isActive false) を足した。計算型の生成器を市区町村 (cities.json) に広げた (都道府県の出力は不変・テスト 4 件)。公開 R2 を読む dry-run で 2023 年 1,839 市区町村・中央値 811.4・上位は和木町・直島町・田原市、札幌市 638,286 ÷ 1,287 = 495.9 と一致。残り: ① sync-snapshots の calculated-stats で cities.json を作る ② isActive を true にして市区町村の台帳に published を足す ③ municipality-ranking ④ ranking-publisher で公開 ⑤ M01 の記事から案内。監査 (m) は市区町村だけの計算型の年の範囲をまだ見ない
- **観測 (2026-12-18)** 新着の経済構造実態調査 0004069480 全139,133行を照合。製造業計は公開1,741市町村のうち事業所数1,726、出荷額が数値1,669、非数値57、該当行なし15。2024年調査の事業所数は2024年6月1日、出荷額は2023年中。分母の年問題は残る。異年比を公開せず、まず既存市版の産業内訳と同期間の金額同士（粗付加価値額等）の定義を検証。data/reviews/analyses/2026-12-18-regional-coverage.md 参照。
- **観測 (2026-12-18)** 市区町村版の候補 5 件 (data/estat/ssds-city-coverage/decisions.json) の現状 (2026-12-18)。卸売業事業所数 C350201・小売業事業所数 C350202・小売業従業者数 C350302 は表 0000020203 の 2021 年・1,741 市区町村で、市の定義は未作成。標準財政規模の 2 系列 (表 0000020204 の D2213 と 表 0000020304 の #D02213) は、表の写しで 15,304 行すべての地域・年・値が一致し (差 0・片側だけの行 0)、単位も千円で同じ。同じ値なので片方を統合済みにし、既存の standard-financial-scale-municipal (isActive:false・years 2022 のみ) を 2023 年度まで広げるのが次の手。表の定義文 (一次資料) の確認は未実施
- **観測 (2026-12-18)** 経済構造実態調査 (製造業事業所調査) の 3 表の取得仕様を実物で確かめた (2026-12-18・getMetaInfo と getStatsData 8 回)。3 表とも time・area・tab の軸が無く、軸は cat01 (表章項目) と cat02 (複合軸) だけ。年と地域は cat02 のコードではなく名称に入る: 0004069480 と 0004069479 は「時間_年_地域コード_地域名_産業コード_産業名」、0004069458 は「時間_年_品目_品目名_地域_地域名」で順序が違う。市区町村を持つのは 0004069480 だけ (5 桁の地域 1,898 = 市区町村 1,704 + 政令市の区と東京 23 区 194。全コードが市区町村マスタにある。親の市と区は別行で、足すと二重)。0004069479 (細分類 548) と 0004069458 (品目 1,782) は県のみ。取り方: cdCat02 は 100 コードまでしか受けないので、cdCat01 を 4 項目 (事業所数 000004080010・従業者数 …040・製造品出荷額等 …070・粗付加価値額 …080) に絞って 1 回で取り (82,220 行)、名称を _ で分けて産業 00 かつ地域 5 桁の行を残す。単位は名称の【】内で万円 (既存は百万円)。記号は X (秘匿) だけで、出荷額と粗付加価値額は数値 1,841・秘匿 57・行なし 15。実値: 豊田市 23211 は事業所 928・従業者 118,520・出荷額 2,052,538,641 万円・粗付加価値額 530,219,735 万円。既存との突き合わせ: 事業所数は manufacturing-establishments (2024) と 1,898 件すべて一致するので新しく持たない。出荷額は既存 manufacturing-shipment-amount の 2023 年と同じ年だが完全一致は 6/1,841 件 (差の中央値 0.72%・最大 4.7 倍)、従業者数も一致 62/1,898 件で、差の原因は未確認。どちらを正とするか決まるまで同じキーに入れない。新しく持つ価値があるのは粗付加価値額と付加価値率 (同じ表・同じ期間どうしの比)、従業者 30 人以上の事業所数、産業中分類別。1 事業所当たり出荷額は時点の違う数 (出荷額 2023 年中 ÷ 事業所数 2024-06-01) で割ることになるので定義が未確定。足りない仕組み: 現行の areaAxis は 47 県専用 (packages/data-configs/src/types.ts:133-142) で、複合軸の名称を年・地域・産業に分けて市区町村コードへ写す取り込みが無い。別件: 既存 manufacturing-shipment-amount の定義の years は 1975〜2024 だが、R2 の市区町村の値は 1980〜2023 年で 2024 年が無い (県の側は未確認)
- **観測 (2026-12-24)** 2026-12-24。定義を isActive: true にした (同じ年どうしで割る・2021〜2023年)。市区町村の台帳は candidate のまま。R2 の生成と公開は CONTENT-WEEK-RELEASE-01 で行う
- **観測 (2026-12-24)** 市区町村の台帳を published にし、本番の /municipalities/ranking/manufacturing-shipment-amount-per-establishment-city が 200 を返すのを確認した (PR #1496)。残りは M01 の記事と問いの詳細からの案内

### [CONTENT-TYPE-FIT-01] 型に合っていない記事の処置を決めて反映する
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [検証:npm run content-types:check] [起票:2026-11-06] [領域:サイト] [待ち:承認]

- **担当工程** [S] `blog-editor` 型不一致の先頭1記事で修正か再分類かを決定。
- **起点**: 2026-11-06 に全コンテンツを 4 型へ振り分け、機械の止めとルールを入れた (`.claude/rules/content-type-standards.md`)。
- **決定済み (撤去 3 本・実行待ち)**: `annual-sunshine-duration-vs-auto-liability-insurance-amount`・`shumai-consumption-expenditure-vs-jr-freight-shipment`・`road-length-per-km2-vs-residential-building-starts`。残す決定は 3 本。
- **やること**: ① 撤去 3 本の実行をオーナーに確認し、`GONE_BLOG_SLUGS` の手順で反映する (本文は `archive-blog-articles.mjs` で退避してから) ② 統合 9 本・書き直し 23 本の処置を決め、`decisions` に書く ③ note の用途別商品とサービスの型 (題名から仮置き) を確定する ④ URL の規則で参照型にした 420 本のうち、題名に「なぜ」を含む 187 本を参照型のままにしてよいかを確認する ⑤ 2026-10-28 以降に公開した相関の記事は、計測が 28 日を超えた週の `content-types:fit` で改めて判定する。
- **完了条件**: `/site/blog`が 0 件で、決定が台帳にあり、note の仮置きが確定している。
- **追補 (2026-11-22)**: `check-content-types` が「個別の指定の宛先が無い」6 件を出す (blog: general-hospital-bed-occupancy-rate・inpatient-rate-aging-burden・software-engineer-income-gap・telework-gap-tokyo-6x・total-fertility-rate・wheat-flour-consumption-food-culture-gap)。pre-commit は通る (warning)。指定を消すか宛先を足す。
- **進捗 (2026-11-24・a092b10e4)**: 宛先の無い個別指定 6 件を外した (6 本とも記事台帳で gone・転送済み)。`content-types:check` の宛先なしは 0 件。撤去・統合・書き直しの処置は判断待ちのまま。
- **2026-11-30 オーナー判断 (判断表)**: 実行。理由: 決定済み・実行待ち
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「type-fit-review.json の retire 7・merge 7 を承認用の表 (理由つき) にする」。確かめ方: decisions が提案 43 件全てを覆い、note の仮置きの型が確定している
- **観測 (2026-12-17)** REFERENCE-EXPANSION-BLOG-01 から引き継ぐ下書き 2 本の扱いを、43 件の判断と一緒に決める。household-spending-debt-propensity-gap は 3 指標に共通する年が無い (負債現在高は 2019 年だけ、消費支出は 2019 年が無い)。electricity-generation-manufacturing-establishments-gap は 2 指標の相関が相関 snapshot に無い。どちらも published:false で本文に数値は無い
- **観測 (2026-12-17)** 撤去 3 本は本番で 410 を確認 (済み)。書き直し 23 件のうち 22 件は検査の見落としで、倍率の差・最も多い県・言い切れないという断りを数えるよう直した。W49 の計測で作り直し、残る案は撤去 10・統合 8・書き直し 1 (rice-harvest-volume-prefecture-gap。28 日で表示 7,459・クリック 50)。note の型は理由つきで全件確定、題名に「なぜ」を含む参照型は規約で参照型のままと決まっている
- **観測 (2026-12-17)** 判断の案 (オーナーの承認待ち): 撤去 = 空港数と農林水産投資・空港数と福祉施設・警察職の給与と体育施設・パンと大学卒・ガソリンと母子世帯の就業・道路総延長と農業従事者・まぐろと入院・空き家と民生委員 の 8 本。どれも 28 日以上の計測でクリック 0・表示 6 以下で、読者の問いが無い。統合 = 牛肉と未婚の 2 本は片方 (beef-unmarried-ratio) を残して他方を転送、外国人宿泊 2 本は overnight-guests-inbound-recovery へ、最低賃金 1000 円は breakthrough へ、桃は peach-expenditure-ranking へ、まぐろと医療費は tuna-medical-expense へ、不健康期間は healthy-life-expectancy-male-female-gap へ転送。職種の 2 本 (engineer-vs-professions-income・system-consultant-income-ranking) は実数の順位記事なので撤去せず 1 本にまとめる
- **観測 (2026-12-17)** 米の収穫量の記事 (28 日で 7,459 表示・50 クリック) の差し替え稿を 2025 年産の値で contents/blog/rice-harvest-volume-prefecture-gap に置いた (published: false・blocker 0)。雪解け水・平野・気候が必然という断定を外し、収穫量の差は作付面積でほぼ決まる (相関係数 0.997) までを書いた。公開は米の 3 指標の 2019〜2025 年の値を R2 へ反映した後 (次の本番リリースの後)
- **変更 (2026-12-17)** 実装できる残りは無い。オーナーが決めるのは、型に合わない記事の処置の案 (統合・取り下げ) と、持ち越した下書き 2 本と米の差し替え稿の公開

### [ANALYSIS-CYCLE-01] 問いの分析・図・記事・審査・公開後の評価を、視点の層で自動に回す
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npm run issues:check] [起票:2026-11-06] [領域:サイト] [待ち:承認]

- **担当工程** [S] `analysis-critic` 1つの問いで反証条件と公開後に確かめる値を照合。
- **2026-11-30 の棚卸し**: 次の 1 段: 値が 1 つだけの図を止める機械検査

- **設計**: `analyses.json` に工程の状態と視点の台帳を持ち、視点の層 (問いの固定・データの定義・分解・頑健性・基準比較・反例と地理・言えないこと・図の読み方) ごとに「結果」か「対象外の理由」を必須にする。結論を見ない点検役が先に確かめる項目を出し、機械で止められる項目は検査へ移し、公開後の計測を問いの台帳へ戻す。
- **済み**: `analysis-viewpoints.json`・`npm run analysis:check`・`analysis-critic`・実行役 `npm run analysis:run` (`/run-analysis`) を入れ、M01・H01 を最終審査の手前まで通した。
- **次 (順に)**:
  1. 図の割り当てを「主張 1 件に 1 枚」から「読者が 1 枚で読む比較ごとに 1 枚」へ変え、値が 1 つだけの図・同じ行を分けた図を機械で止める。頑健性の確認は 1 枚にまとめる (試行で数字 1 つの棒が 18 枚並んだ)。
  2. M01 の分析スクリプトを付加価値まで広げ直す (付加価値を主にする方針はオーナー決定)。再現すべき値: 人口 3 万人以上 754 町、付加価値の段差の人の厚み 88.8/68.0/75.1、一番上の段差の 95% の幅 67〜82、全体の分散 70.5/12.1/17.3、付加価値率の中央値 0.21、全規模センサスと 2024 年の比 1.74/1.10、1980→2020 の順位相関 0.70 と上位残留 116/182、2000→2023 の事業所 0.67 倍と出荷額 1.12 倍、3 万人未満 850 町の 70.3/68.4/65.0。町ごとの行も出力に持たせる。1980・2000 の出荷額は合併前の行で県の合計の検算が 1.9〜3.1% ずれるので別名で読む。
  3. `npm run analysis:run -- --analysis analysis:M01-factory-size --plan-figures --rewrite --direction "主な物差しは付加価値..."` で改稿の小包を作り article-writer へ渡す。
  4. 公開済みの M01・H01 の台帳の工程を `published` にする (11-07 に本番 200 を確認済み)。
- **残りの穴**:
  - `regenerate-blog-svgs.yml` を `dry_run=false` で流すと、`chartType` を持つ分析の図 (`-lines.json`・`-scatter.json`) の 4:5 の図が旧形式で上書きされうる (コードの読み取りで確認・未実行)。生成器が `data-image-template` 付きの図を飛ばすようにする。
  - 賃貸用など空き家の種類別の率の分母を指標定義に宣言する (賃貸用とその他の合計が空き家率を超える町が 10 ある)。
  - 散布図に、曲線の関係を示す区分ごとの中央値の線を足せるようにする (H01 の賃貸用以外の図)。
  - 新しい問いから台帳の行と spec を作る工程が無い。分析スクリプトを Codex が新規に書く経路は未検証。NotebookLM の経路 (`--notebooks`) は未実行。1 次審査の Codex は 1 回 30〜40 万トークン (キャッシュ込み) で、読むファイルを絞れば減らせる。反証の必須試験を複数の問いで測る (fixture `__tests__/fixtures/m01-before.json`)。
- **止まる場面**: 設計の確認・公開の判断。
- **完了の判定**: 新しい問いが、人の指示なしで下書きと審査まで進み、`published: false` で止まる。M01 の失敗を再現した入力で、書く前に止まる。
- **進捗 (2026-11-25・b9ee463249)**: M01・H01 の工程を `published` へ進めた (本番の 2 ページが 200)。残り 1〜3 と `evaluated` への進行は未着手。
- **次 1 の機械検査 (2026-11-30・67b558fc5)**: `analysis-cycle-core.mjs` に `FIG-SINGLE-VALUE` (棒の図が描く値が 1 つだけ) と `FIG-SPLIT-ROWS` (同じ分析の棒の図が同じ行・分類・単位を分けて描く) を足した。図の工程以降で止まる (analysis のテスト 90 件通過、analysis:check・issues:check とも pass。M01・H01 は掛からない)。残り: 図の割り当てを「比較ごとに 1 枚」へ変える本体。M01 の図 3 枚は台帳に `chart` が無く検査の対象外なので、割り当てを直すときに `chart` を必須にするかを決める
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「`FIG-SPLIT` を満たす割り当て (比較ごとに 1 枚) を M01 の台帳で試す」。確かめ方: 新しい問いが人の指示なしで published:false の下書きと審査まで進む (カードの完了判定)
- **観測 (2026-12-17)** 次に回す問いの順は data/reviews/analyses/2026-12-17-issue-first-ten.md (M10・B03・A01 が先頭)。F10 は救命率の指標、D03 は職業構成の指標が先に要る
- **観測 (2026-12-17)** 次の 1 (図の割り当て) を比較ごとに 1 枚へ変えた。図の枚数が比較の数を超える・頑健性が 2 枚以上に割れる・chart が無い図は、台帳へ入れる前に止まる (analysis-figure-plan-core.mjs)。M01 は主張 5 件と頑健性が 3 枚にまとまる。残りの穴だった、一括の描き直しが分析の図を旧形式で上書きする問題もふさいだ (analysis-figure-guard.mjs)。残り: M01 の付加価値への広げ直しと改稿 (次の 2・3)、新しい問い M10 で書く前に止まるか・下書きまで進むかの通し
- **観測 (2026-12-17)** M10・B03・C02 を通そうとして、値の年で止まった。M10 は米の収穫量の公開値が 2019 年のまま (取り直した値は承認待ち)、B03 は 2025 年国勢調査の市区町村の値が次のリリース後、C02 は市区町村の刑法犯認知件数が 2008 年で収集終了。優先順の表を実際の年に直した。M01 の付加価値版は、市区町村の付加価値を指標として持っていないので取り込みが先
- **変更 (2026-12-17)** 先頭の問い M10 は米の収穫量 (2020〜2025 年) の R2 反映の承認、次の B03 はリリース後の国勢調査 2025 の取り直しを待つ。古い年で書くと反映の後に書き直しになる
- **観測 (2026-12-17)** 公開済みの M01 の図は R2 にしか無いので、台帳の chart と図の中身を git の中だけでは照合できない。M01 を書き直すときに一緒に直す

### [NOTE-PLAYWRIGHT-DIALOG-CRASH-01] note 公開中の Playwright 起動スクリプトがダイアログ処理の競合でブラウザごと落ちる
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-11-05] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-manager` 次回の操作前にダイアログ処理の競合をローカルの模擬画面で再現。
- **済み (2026-11-14・0905a8308)**: 専用プロファイルを CDP 付きで起動する `.claude/scripts/note/launch-note-cdp.mjs` を足し、`Page.handleJavaScriptDialog: No dialog is showing` だけを無視してほかの例外では終了するようにした。
- **残り**: ① オーナーが note の題名なしの下書き `n0ae79d01a60b` と `nbb8ef52bd1ff` を削除する。② 次に note を公開するとき、`node .claude/scripts/note/launch-note-cdp.mjs` で起動して `NOTE_BU_CDP` を付けて公開し、起動スクリプトが最後まで終了しないことを確かめる (実際の専用プロファイルでの起動はログインが要るので未確認)。
- **止まっている理由**: どちらも note へのログインが要り、下書きの削除はオーナーの操作である。
- **残り (追補・2026-11-14)**: `.claude/scripts/note/note-publish-lib.sh` の 8 行目の `NBU()` は Profile 5 を固定で開き `NOTE_BU_CDP` を読まないので、`publish-kakei-one.sh` が使う `np_install_publish_guard` と `np_update_published_hashtags` は、CDP で起動した専用プロファイルではなく Profile 5 を操作する。
- **完了条件**: 2 本の下書きが note の下書き一覧に無く、launch-note-cdp.mjs 経由の公開が 1 回、ブラウザの終了なしで終わり、その公開の報告に `PUBLISH_RECORD: pushed <sha>` の行がある。
- **進捗 (2026-11-24・2ee65602e)**: NBU() が NOTE_BU_CDP を読むようにした (偽の browser-use で両方の分岐を確認)。残りは専用プロファイルでの公開 1 回と下書き 2 本の削除で、どちらもオーナーと note へのログインが要る。
- **2026-11-30 (オーナー指示)**: note のログインを専用プロファイルと refresh-session の保存済み state (キーチェーン) に一本化する。`launchContext` が `.local/playwright-note-state.json` を読み込み、Profile 5 に依存する公開・更新・カバー・指標の経路をなくす。実装は branch `wave2/note-auth` の担当が作業中

### [BUZZ-MAP-CONTENT-ROLLOUT-01] バズ地図の候補160件がブログ・note・SNSにほとんど展開されていない
タグ: [SNS・マーケ] [種類:改善] [実行:対話] [起票:2026-11-02] [領域:チャネル] [待ち:承認]

- **担当工程** [S] `trend-scout` 候補1件の検索記録と既存着地の有無を照合。
- **実測 (2026-11-02)**: `data/sns/buzz-map-catalog.json` の curated 160 件のうち、着地先が実在するのは15件（ブログ7・ランキング2・テーマ4ほか）。
- **① 台帳の作り直し (2026-11-02 済)**: `generatedAt` 2026-11-02。curated 160件の着地先は live 15件のままで、変化は気候4件 (blocked→needs-content) だけ。型 A〜F・flow は型台帳の「地図（実際の形）」に統合済み (`buzz-map-standards.md` §1)。
- **② 候補 (2026-11-02 選定・オーナー判断待ち)**: P0・`feasibility=now`・ライセンス allowed・記事なしから2本。
  - ブログ: `children-more-than-elderly-muni`「15歳未満が65歳以上より多い街」。R2 `cities.json` で実測すると該当自治体は 1980年1,776 → 2000年375 → 2010年45 → 2015年14 → 2020年6（長久手市・新宮町・粕屋町・南風原町・御蔵島村・小笠原村）→ 2025年0。二値1枚ではなく年ごとの地図（型B=塗りの時系列）で「消えるまで」を見せる構成にする。**2025年値は別表 `0004065933` の補完なので、定義の連続性を確かめるまで「0になった」と書かない。**
  - note: 食の東西境界（`natto-east-west-boundary`・`udon-soba-territory`・`mayonnaise-vs-sauce`・`meat-preference-map`）の4枚を1記事に。家計調査は県庁所在市の値（都道府県単位の `values.json` のみ、市区町村データなし）。
- **次・実行順**: ③オーナーが2本の採否を決める → ブログは2025年値の定義確認 → 地図生成 → 記事、note は4枚の地図 → 記事 ④下書き11件の投稿可否を決める（予約・投稿は承認後）。
- **停止条件**: ライセンス `review-required` の候補（26件）は確認前に公開しない。投稿・公開・R2 反映はオーナー承認後。
- **完了条件**: 候補台帳が最新の公開物で判定し直され、P0 候補のうち少なくとも1件がブログまたは note の記事として公開され、その地図画像が SNS に投稿されている。
- **2026-11-30 オーナー判断 (判断表)**: ブログのみ。理由: note は定義の連続性が未確認
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「完了条件をブログ 1 本に直し、2025 年値 (表 0004065933) と国勢調査の定義の連続性を確かめる」。確かめ方: ブログ 1 本が公開され市区町村ランキングに出る
- **観測 (2026-12-17)** 2025 年値の定義を確かめた。表 0004065933 は年齢不詳を除く原数値で、2020 年以前と同じ定義 (data/metrics/young-population-ratio.ts の注記)。政令市の区を除く市区町村で 15 歳未満が 65 歳以上より多いのは、1980 年 1,673・1990 年 1,255・2000 年 328・2010 年 43・2015 年 13・2020 年 6・2025 年 0。カードの ② の件数 (1,776・375・45・14) は区を数に入れていたので、記事にはこの件数を使う。次は地図と記事の下書き (note は 11-30 の判断で行わない)
- **観測 (2026-12-17)** 記事の下書きを contents/blog/children-more-than-elderly-muni に置いた (published: false・blocker 0)。前の行の件数の訂正: 東京都特別区部の合計行が 1 件混ざっていた。正しくは母数 1,741 で 1980 年 1,672・1985 年 1,585・1990 年 1,254 (1995 年以降は同じ)。逆転の人数の内訳は高齢者の増加 66.3%・子どもの減少 33.7%。残りは critic の審査と公開の承認
- **変更 (2026-12-17)** 11-30 にブログだけ進めると決まり、下書きと図 3 枚ができた。残りは blog-critic の審査とオーナーの公開の承認

### [IMAGE-PUBLISHER-REMOVAL-01] 統計画像の生成経路から発行元表記（stats47・stats47.jp）を外し、地図をタイル・実形状の2型へ寄せる
タグ: [SNS・マーケ] [種類:改善] [実行:対話] [起票:2026-11-02] [領域:チャネル] [待ち:判断]

- **担当工程** [S] `image-prompt-curator` 画像テンプレート1種で発行元文字列が残る経路を検出。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 予約中の Instagram カルーセル素材を、発行元表記を外した画像で作り直し、前後を目で比べてから R2 を差し替える (R2 の上書きを承認)。X の予約済みの差し替えはオーナーの操作が別に要る。
- **2026-11-30 の棚卸し**: 次の 1 段: DataCard.tsx の発行元表記 4 か所を外す

- **済み (2026-11-02・2026-11-10)**: ランキングカード (`all47-svg.ts`)、増減タイル、タイル地図の共通化、バズマップの描画器と spec 生成から発行元を外し、`all47-svg.test.ts` と `tile-change.test.ts` が `assertMinimalChartCopy` を掛けている。
- **済み (2026-11-14・a6334be28)**: X の編集カード (`.claude/scripts/sns/lib/ranking-story-card.ts` の 3 レイアウト) と IG シリーズ共通のフッター (`ig-series/IgSeriesFooter.tsx`。)
- **残り (実装)**: `apps/remotion/src/features/data-cards/DataCard.tsx` の 4 か所 (ヘッダーの「stats47」と、家計レシート・県の図鑑・IG スライドのフッターの「stats47.jp」) を外し、`render-data-card.ts` が作る household-receipt・area-atlas・rank-routes の出力に `assertMinimalChartCopy` 相当の検査を掛ける。変更の前後の画像を保存して目で確かめる。
- **残り (実装・カードの一覧に無かった経路)**: `ranking-instagram/CoverSlide.tsx`、`shared/components/maps/{ChoroplethMapStill,TileGridMapScene}.tsx`、`shared/components/tables/{RankingTable,RankingTableSlide}.tsx`、`area-profile-instagram`、`compare-instagram`、`geo-x/GeoInsightCard.tsx` に `SITE.domain` の描画が残る。今も使う経路 (X の tile-map・Geo の画像・IG のランキングカルーセル) から順に外し、過去画像の再現だけに使う旧コンポジションは対象外と決めて記録する。`BarChartRaceScene.tsx` は描画結果を見て発行元の有無を確かめる。
- **残り (判断)**: (1) 予約中の IG カルーセル素材を再レンダーして R2 を差し替えるか。推奨は差し替える。根拠は、予約の本文・日時・ID を変えずに画像だけを替えられ、決定後に出る投稿へ発行元入りの画像が出続けるのを止められること。(2) 旧画像で予約済みの X 12 件を差し替えるか。X の予約操作が要るのでオーナーの判断を待つ。(3) 地図カルーセルで塗り分けと上位・下位の 2 枚がタイル地図で重なる点を統合するか。
- **停止条件**: 予約中投稿の差し替えで本文・日時・ID が変わる場合と、公開済み投稿の素材を上書きする場合は止める。
- **完了条件**: 今も使う生成経路の可視テキストに発行元が無く、各経路の出力に `assertMinimalChartCopy` 相当の検査が掛かり、予約中の素材の扱いが決まって記録されている。
- **進捗 (2026-11-24・e936389a9)**: データカード・X のタイル地図・Geo の画像・IG のランキングカルーセルから発行元を外した (remotion の vitest 88 件)。残り: 発行元が残る経路 7 本、変更前後の画像の目視、予約中の素材の扱い (判断)。DataCard の表紙の「スワイプして」は画像内の文言の契約 (`chart-image-copy.md`) に反している。
- **進捗 (2026-11-25・7513777c6)**: RankingTable の空き枠のドメイン表示と ThumbHookMap のバッジを外した (DataCard の 4 か所と 3 型の検査は e936389a9 で済み)。残り: `CTASlide`・`ReelLastPage`・`SiteIntro` (CTA・導入の画面) に発行元を残すかの判断、`BarChartRaceScene`、変更前後の画像の目視、予約済みの IG・X の素材の差し替え。

- **進捗 (2026-12-14)**: `BarChartRaceScene` は発行元を描かない (コードに stats47・SITE の文字列が無く、`BarChartRace-InstagramReel` のフレーム 200 の静止画にも題名・期間・棒・値・年度・単位以外の文字が無い)。変更なし。**予約中の素材は 0 件**: `data/sns/posts.json` の instagram は posted 225・deleted 59 で scheduled・draft は 0 (最終 2026-12-05)、IG の週次予定表の最新は w44 (10-26)、`ig-posted-log.jsonl` の最終行は 10-26。X の予約 88 件は X 上で削除済み (35ddde6cb)、IG の下書き 14 件は取り消し済み (1589b3654)。したがって判断 (1) の再レンダーと R2 の差し替え、判断 (2) の X 12 件の差し替えは対象が無く、行わない (SNS の投稿は停止中)。R2 の SNS 素材の置き場は読んでいない。**残り (オーナーの判断)**: `CTASlide`・`ReelLastPage`・`SiteIntro` (CTA・導入の画面) に発行元を残すか、判断 (3) の地図カルーセルの統合。どちらも SNS の投稿を再開するときに決めればよい。補足: 手元の Remotion の静止画は同梱の headless shell が起動タイムアウトし、`--browser-executable` に Chrome を渡すと描けた。
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「今も使う経路かを決め (旧 composition は対象外と記録)、使うものだけ assertMinimalChartCopy を掛ける」。確かめ方: 残す経路の可視テキストに発行元が無く、対象外の経路が記録されている
- **観測 (2026-12-17)** 今も使う 8 ファイルのソースに発行元を書かないことをテスト (publisher-source-guard.test.ts) で固定した。area-profile-instagram と compare-instagram は Studio のプレビューでしか使わない旧 composition なので対象外と決めた。残りはオーナーの判断だけ: ① CTA と導入の画面 (CTASlide・ReelLastPage・SiteIntro) に発行元を残すか (推奨は残す。統計の画像ではなく案内の画面のため) ② 地図カルーセルで塗り分けとタイル地図が重なる 2 枚を統合するか
- **変更 (2026-12-17)** 実装と検査は済み。残りは CTA・導入画面に発行元を残すかと、地図カルーセルの統合の 2 点のオーナー判断
### [REMOTION-RSPACK-WIN-01] Windows で Remotion の描画が rspack のネイティブ部品欠落で起動しない
タグ: [インフラ・計測] [種類:不具合] [実行:windows] [起票:2026-11-02] [領域:チャネル]

- **担当工程** [S] `sns-renderer` Windowsで最小構成1件の描画ログを依存バージョンと照合。
- **証拠 (2026-11-02)**: `npx remotion still` が `@rspack/binding` の `requireNative` で `MODULE_NOT_FOUND`。
- **次**: 親と同版の lock metadata（resolved・integrity・cpu/os）を足して `npm install` し、`npx remotion still src/index.ts RankingInstagram-Cover` が通ることを確かめる。依存の変更は他の作業と排他（`local-environment.md`「検証コマンドの粒度」）。
- **完了条件**: この PC で Remotion の静止画が描け、Mac の lock 再生成で項目が消えないことを確認した。

### [INCOME-SOURCES-LEDGER-01] stats47 の AdSense と KDP の月次受取を vault の収入台帳に載せ、給与以外の収入源の比率に入れる
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-30] [領域:管理] [待ち:ログイン]

- **担当工程** [S] `strategy-advisor` 受取1か月の記録と既存台帳の対象月を照合し重複を判定。
- **2026-12-04 前提の変更**: 収入源の中心は AdSense。KDP は既刊の記録だけにする。

- **起点 (2026-10-30 オーナー)**: 「複数の収入源を持ちたい」。
- **読者の課題／HARM**: 本カードは収益の計測 (M: Money は運営者自身の判断材料)。新しい打ち手ではない。KDP を増やすかの判断は既存の `KDP-EXPANSION-01`、doboku-note 分は doboku-note の DN-0920 が持つ。
- **次 (実行順)**:
  ① AdSense の月次の確定収益 (支払いレポート) を取得する経路を決める (管理画面の手動 export か、既存の計測の段に足すか)。
  ② KDP の月次レポートを ASIN で stats47 分と doboku-note 分に分ける (`products:sales` の台帳と突き合わせる)。
  ③ 月 1 回、①②の確定額を vault の収入台帳へ渡す (種別 `AdSense入金` を足すかは vault の家計SSOT の規約に従う。台帳の編集は vault 側の `kakei-curator` / `/log-kakei` の経路で行う)。
- **停止条件・禁止**: 見込み額・未確定額を確定として渡さない。欠測の月を 0 円にしない。
- **完了条件**: 直近 3 か月の AdSense と stats47 分の KDP の確定受取が vault の収入台帳にあり、給与以外の収入に占める stats47 の比率を月次で出せる。
- **観測 (2026-12-18)** 2026-12-18: AdSense のホームに「銀行の詳細：お支払い方法を追加してください」と出ており、支払いの受け取りの設定が済んでいない (残高 ¥4,258)。登録はオーナーが自分で行う。登録が済むまで確定受取は発生しない
- **観測 (2026-12-18)** 2026-12-18 (同日の訂正): 上の「支払いの受け取りの設定が済んでいない」は古い。オーナーが AdSense (pub-9055416085403520) の支払い用の銀行口座を登録し、いまは少額のテスト入金の確認待ち。テスト入金の確認が済むまで確定受取は発生しない

### [BLOG-QUESTION-ANSWER-01] 「〜が最も少ない県はどこ」の質問形の検索に、答えを冒頭に置いた記事で応える
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト] [待ち:承認]

- **担当工程** [S] `blog-seo-strategist` 質問型1語と既存記事の冒頭を比較し改稿候補を特定。
- **12-15 再確認** `rg '^病院数が最も少ない都道府県はどこ,' data/gsc/snapshots/2026-W{45,49}/queries.csv` は1,873表示・7.14位→2表示・7.50位。サイト内の表示減だけでは市場需要の減少は断定できない。承認済みの試作では一般病院と病院全体を区別。12-19 に類似語と既存ページの着地を確認し、観測が少ない場合は量産の根拠にしない。

- **証拠 (GSC 2026-W42 のクエリ・`data/gsc/snapshots/2026-W42/queries.csv`)**: 「病院数が最も少ない都道府県はどこ」1,869 表示をはじめ、病院が少ない県を問う言い回しが 12 通りで計約 7,800 表示ある。
- **案**: 答え (県名・値・順位) を冒頭 1 文に置き、人口あたりで並べ替えると順位が逆転するか、を本文の主題にする型を作る。AI の概要表示で答えだけ取られても、人口あたりの逆転と図は記事に来ないと分からない構成にする。headless の型ガイド (`ARCHETYPE_GUIDE`) に足し、トピックは GSC の質問形クエリから決定的に拾う。
- **次**: ① 一般病院数と人口 10 万人あたりの一般病院数で 1 本書き、4 週の表示とクリックを記録する ② 質問形クエリを抽出するスクリプトを topic-queue の入力に足すかを、その結果で決める。
- **完了条件**: 1 本が公開され、4 週の GSC 実測が記録され、型を広げるか決まっている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 「病院が少ない県」の 12 通りで約 7,800 表示
- **観測 (2026-12-17)** 病院数が最も少ない県の記事 (fewest-hospitals-prefecture) を develop へ出し、R2 への公開を流した (run 50009973712)。URL が開くのは次のリリースの後 (本番の記事の一覧に無い新しい URL は 410 になる)。リリースの 28 日後に GSC の表示とクリックを読む
- **変更 (2026-12-17)** 新しい URL は次の本番リリースで開く。開いた日から 28 日後に GSC で効果を読む
- **観測 (2026-12-20)** 2026-12-20 Muse #1369: 記事の冒頭に結論 (1〜3 位・対象年) を置く案を「答えを冒頭 1 文に置く型」の候補にする (更新日は PR #1383 で対応済み、著者の表示は BRAND-PROBLEM-FRAMING-FOLLOWUP-01 待ち)。#1447: 「分母を変えると 1 位が変わる」シリーズは「人口当たりで並べ替えると順位が逆転するか」の型と同じなので、1 本目の題材の案にする

### [BLOG-RELEASE-CALENDAR-FOLLOWUP-01] 公表暦で見つかった年次更新待ちの取り込みと、国勢調査の集計ごとの公表
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-14] [領域:サイト] [待ち:承認]

- **12/20 整理** 旧取込の経緯は履歴参照。国勢調査は更新のあった系列だけを対象にする。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [S] `estat-researcher` 公表暦の先頭1表を最新の記録年と照合し欠年を特定。
- **1**: 公表暦 (`74137ea77`) の releaseDue に、公表済みなのに年次を更新していない指標が 94 件出ている (賃金構造基本統計 37・学校基本調査 18・人口動態 18 など)。調査ごとに e-Stat から取り込み、R2 の観測値を新しい年へ上げる (R2 の書き込みはオーナーの承認後)。
- **2**: 国勢調査は通勤・就業の指標の早すぎる検出を避けるため、最後の基本集計 (2020 年調査では 2022 年 7 月) で数えている。人口と世帯だけの指標は、人口等基本集計の公表 (2025 年調査は 2026-09-29) から約 1 年検出が遅れる。調査の公表を集計ごとに分け、指標がどの集計から来るかを持たせる。
- **完了条件**: 1 は releaseDue の件数が 0 か、残す理由が調査ごとに書いてある。2 は人口と世帯の指標が人口等基本集計の公表日で検出され、テストで固定してある。
- **観測 (2026-12-17)** 22 指標の年を広げた (develop): 国勢調査 2025 年が 5 (単独世帯・核家族・65 歳以上単独の割合・一般世帯数・1 世帯当たり人員)、人口動態 2024 年が婚姻・離婚の件数、家計調査 2025 年が 8、その計算値が 2、消費者物価の前年比 2025 年が 5。どれも過去の年の 47 県一致で確かめた。足さない 5 指標: 婚姻率・離婚率と社会増減率は新しい表の定義が違い過去の値と合わない (社会増減率は 2018 年に 3/47 しか一致しない)、一般世帯数の対全国比と外国人 10 万対は 2 表の合成が要る。前の行の表 0002070001 は月次、0004023601 は家計調査の品目分類で誤り。正しくは 0002070003 と 0004052037
- **観測 (2026-12-17)** 年少・老年・従属人口指数にも令和7年国勢調査の 2025 年を足した (3 区分の割合の比。2005〜2022 年の照合の差は最大 0.2〜0.8 で、照合に使った割合の丸めの幅)。更新待ち 113 指標のうち 23 が定義の上で解消。残り 90 の理由: 賃金構造 30 と学校基本調査 15・学校保健 5・医療施設 10・県民経済計算 3 は e-Stat に新しい年の県別の表が無い、人口動態 19 のうち 2024 年まで入れた 9 は 2025 年の表が未収録・残り 10 は率の分母の定義が合う表が無い、人口推計と国勢調査の残り 4 は消防と通信の原典が 2023 年まで、国勢調査 2 と社会増減率 1 は前の行の理由、ネクタイの支出 1 は 2025 年の表を照合すれば足せる
- **観測 (2026-12-17)** 前の行の訂正 (表の最新年を取得して確かめた): 消防 2 指標は社会・人口統計体系の最新が 2022 年、携帯電話と公害苦情は 2023 年、ネクタイの支出は表 0003348239 の最新が 2024 年で、どれも今は足せる年が無い。これで残り 90 指標すべてに理由が付いた
- **変更 (2026-12-17)** 定義の変更は終わり、足せない指標には理由が付いた。残りは次の本番リリースの後に data-refresh.yml を対象の指標で流して R2 へ反映すること (R2 の上書きは 11-30 に承認済み、リリースは未承認)
- **観測 (2026-12-20)** 2026-12-20 Muse 由来の公表の知らせ: #1397 令和7年国勢調査の移動人口集計 (2026-12-18 公表) で、令和2年の第1表を使う章 five-year-residence を 2025 年へ上げ、県の純移動率のランキングにできるか確かめる; #1401 特許行政年次報告書の表 0003398336 に 2025 年分が足された (12-18) ので patent-application-count など (years.to 2024) を 2025 年へ広げる; #1414 有効求人倍率 (active-job-opening-ratio・0000010206) が 2022 年で止まっているので、一般職業紹介状況の就業地別・月次の表に替えられるかと賃金 0003426933 の新しい年を確かめる; #1416 漁業の経営体 (fishery-management-orgs ほか) が 2003 年で止まっているので漁業センサス 00500210 の 2018・2023 年で延ばせるか確かめる; #1405 公表日に順位が動いた県を定点で観測する記事の候補; #1443 公表日の速報 (国勢調査 2027-01-22・03・05 に同じ URL を当日更新し、lastmod は実際に更新したときだけ変える)
- **観測 (2026-12-20)** 2026-12-20 e-Stat で確かめた (estat-researcher): 意匠・商標の出願件数は表 0003398336 で 2025 年まで延ばせる (同じ分類コード)。特許の出願件数は 2025 年の全国値が 237,169 から 287,582 (+21%) で、集計の基準が変わっていないかを確かめるまで延ばさない。5 年前の常住地は令和7年の表 0004069897 で 2025 年があるが、東京の同じコード 00213 が 928,211 から 1,434,410 で、コードの意味が同じかを確かめてから表を替える。有効求人倍率は e-Stat API に都道府県別の代わりの表が無い (厚労省の一般職業紹介状況は別の取得経路が要る)。漁業の個人経営体は 0002144687 で 2008〜2023 年の調査年があるが、単位が経営体 (指標は世帯) で内陸 8 県の扱いを決める必要がある。漁業管理組織は 2008 年以降は定義が違い、延ばせない
- **観測 (2026-12-20)** 2026-12-20 追加の確認 (estat-researcher): 特許の出願件数は表 0003398336 の注 (筆頭出願人住所・PCT 国内移行の数え方) に基準の変更の記載が無いが、東京だけ 131,223 から 181,597 (+38%) で大阪・愛知は横ばい。jpo.go.jp は自動の取得で 403 になるので、ブラウザで特許行政年次報告書 2026 年版の本文を読んで理由を確かめるまで延ばさない。5 年前の常住地は 0004069897 が不詳補完値の参考表で令和2年の原数値の表と種類が違う。原数値の表 0004069856 (00213 他県から・001 現住所) なら東京 916,195 で令和2年 928,211 と続くので、こちらで延ばす。年ごとに表 ID を持てるかを定義側で確かめる。令和7年国勢調査の不詳補完値と原数値の取り違えを止める検査は未確認
- **観測 (2026-12-20)** 2026-12-20 5 年前の常住地を 2025 年へ延ばすのは保留: 定義の EstatSource は statsDataId を 1 つしか持てず (packages/data-configs/src/types.ts)、令和2年の 0003447398 と令和7年の原数値の表 0004069856 を年で切り替えられない。進めるなら (a) 年ごとに表を持てる項目を型と取り込みに足す か (b) 2025 年だけの別の指標を作る。不詳補完値の表 0004069897 は使わない

### [CHART-TYPE-ROLLOUT-01] 統計の図を種類ごとに 1 つの型から作り、サイト・note・SNS で同じ型を使う
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-04] [領域:サイト] [待ち:承認]

- **担当工程** [S] `chart-author` 同一の棒グラフ1件で3媒体の単位・出典の差を比較。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 家計調査の図 (generate-kakei-charts) を共通の型へ移す。先に見本の画像をオーナーに見せてから移す。

- **ゴール (2026-11-05 オーナー決定)**: 統計の図は種類ごとに 1 つの型から作り、サイト・note・SNS で同じ型を使い、型から外れた図は機械が止める。公開中の記事の差し替え (`NOTE-FIGURE-ROLLOUT-01`) と記事の修正 (`NOTE-FIGURE-FIX-01`) は含めない。
- **オーナー決定**: レーダー・サンキー・ウォーターフォールも型として持つ (2026-11-06。台帳は `image-templates.json` の `fit`)。動画はランキングのショートとバーチャートレースだけ残す (2026-11-06、`sns-content-standards.md` §2-4)。棒は上位と下位のカード 1 つ、タイル地図は都道府県だけ、地図は都道府県版と市区町村版、組み合わせはコード図、月別はグループ棒の型を使い、市区町村の図は `AreaScope` を必ず持つ (2026-11-05)。
- **済み**: 全 15 種の見本がオーナー確認を通り、`generate-article-charts.ts` は全て型で描き `--validate` が型外を止める。
- **残り**:
  - `generate-kakei-charts` を型へ移す。見せ方が変わるのでオーナーの判断が要る。
  - Instagram の `CorrelationScatterSlide`・`RankingTableSlide`、`render-article-pilot.ts`・`quick-still --layout` の試作の経路、Kindle の `ranking-databook.ts` を型へ移す。
  - 箱ひげの見本を管理画面の型の見本へ登録する (PNG は非公開 R2 へ置くので Mac で行う)。
  - 使われなくなった svg-builder の関数と `blog-svg-chart-standards.md` の説明を削除する。
  - 型から外れた図を止める検査を全媒体へ広げる。散布図の `audit-chart-axes.ts` は名前に scatter を含む図しか見ていない。
  - 残りの動画を静止画と同じ土台へ載せる (未着手)。
  - 地図の色の解決 (`choropleth.ts`・`choropleth-diverging.ts`・動画ごとの配色) の重複を別に扱う。配色の台帳を通すと公開画像が変わる。
  - 旧い棒・タイル地図・散布図の残りを同じ段階で扱うかは、オーナーの判断を待つ。
  - 配色の台帳がサイトの地図へ届くのは、main マージ後に `item.json` を作り直してから (main マージは未実施)。
- **未確認**: 変更後の動画と SNS 画像の見た目。Mac で `RankingInstagram-Table`・`MigrationFlow-Reel` を描いて確かめ、動画のコマを確認ページの見本に足す (`npm run review-videos --workspace remotion`)。バーチャートレースの値は 5 桁まで出るので、桁数の上限はオーナーの見た目の確認で決める。
- **棚卸し (2026-11-05)**: 公開中のブログの図 2,127 枚のうち型の印が無いのは 492 枚 (旧い棒 175・要点カードと工程図 124・折れ線 86・五分位の棒 59 ほか)。公開中の図の差し替えは `regenerate-blog-svgs.yml` を動かすまで起きない。負の値を含む棒 (`isSignedBar`) は型が未対応。
- **止まる場面**: 型の見本の確認と main へのデプロイ。
- **完了条件**: ① 図の種類ごとに型が 1 つあり、管理画面で見本を確かめられる ② 各媒体の生成処理がその型を使い、旧い描画処理が残っていない ③ 新しく作る図が型から外れると検査で止まる。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: Instagram 系は後回し、型外を止める検査を先に / なし
- **観測 (2026-12-12・#1295 の SNS 画像の週次確認)**: Instagram の型で、地域の範囲の注記 (東京都＝都区部) と「順位は高低で良し悪しではない」が画像に出ず本文にしか無い。カードの注記が 1 文字だけ次の行に残る折り返し、項目 3 件のスライドで下半分が空く余白も出る。SNS 再開時に Instagram の型を直すとき、注記の欄と折り返しの規則を型に持たせる。
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「型外を止める検査 (audit-chart-axes.ts) を散布図以外の名前へ広げる」。確かめ方: 完了条件 ①②③ のうち ③ (型外を止める検査) だけ先に満たす
- **観測 (2026-12-17)** 完了条件 ③ のブログ分を実装した。型から外れた図を公開前の検査で止め、公開中の旧形式は縮小専用の一覧 (blog.non-template-charts・27 枚) だけ通す。公開中の 981 記事・図 2,533 枚を実測すると旧形式は 28 枚・19 記事 (11-29 は 230 枚)。残りは散布図以外の軸の検査 (apps/admin/scripts/audit-chart-axes.ts) と、Instagram・Kindle・家計の図
- **観測 (2026-12-17)** 散布図の縦軸の名前が桁の多い目盛りに重なる不具合は、描く側を f0a2ba1ea で直した。公開中の散布図 213 枚のうち 58 枚 (53 記事) は古い図のままで、regenerate-blog-svgs.yml で描き直せば消える (試し実行 49995144531 で重なり 0 枚)。公開記事の図の上書きなのでオーナーの承認を待つ
- **観測 (2026-12-17)** 折れ線の値の検査を足した (audit-chart-axes.ts)。県名・47 県の平均・合計・中央値の線を指標の値と照らす。公開中の指標付きの折れ線で照らすと 1 枚が誤り (低出生体重の平均が 1993 年 76.1、正しくは 69.4) で、直した原稿を送り箱に置いた (公開は承認待ち)。旧形式の一覧は 27 枚から 10 枚へ縮めた。指標の鍵を持たない折れ線 (e-Stat 直取りの約 100 枚) は照らせない。残りは Instagram・Kindle・家計の図で、Instagram はオーナーが後回しと決めている
- **観測 (2026-12-17)** 使われなくなった旧い描画を削除した (svg-builder のレーダー・積み上げ棒と、棒を旧形式 960×404 へ戻す台本 rerender-ranking-columns.mts。約 1,000 行)。大きさの検査の案内も、型から描き直す手順に変えた。散布図の rerender-scatter-canonical.mts は週次の検査が使うので残した
- **観測 (2026-12-17)** 低出生体重の改稿は blog-critic が PASS。題名の「なぜ」に答えていない指摘を直した。残りは、公開中の散布図 53 記事の描き直しと低出生体重の差し替えの承認、家計の図の見せ方の判断、後回しと決まっている Instagram
- **変更 (2026-12-17)** 散布図 53 記事の描き直し (公開中の図の上書き) と低出生体重の記事の差し替えの承認、家計の図を型へ移すかの判断を待つ
- **観測 (2026-12-24)** 12/24 タイル地図のライト版で、最小の段のタイル (沖縄) が枠線なしで背景に溶けて見えず、神奈川のラベルが「神奈」になる。記事 municipality-industry-concentration の manufacturing-top-share-map.svg で観測。共通の描画 (packages/svg-builder/src/charts/choropleth.ts) 側の直しが要る
- **観測 (2026-12-25)** 2026-12-25 型の制約で残した 3 点: 散布図は市名を描けず、県庁所在市の値 (家計調査) でも県名になる (savings-rate-gap・tuition-expenditure-ranking は本文に注記)。折れ線の始点のラベルが線に重なる (savings-rate-trend)。散布図の出典で「家計調査」が 2 回出る。散布図の labelPoints は優先の指定で、近い点と重なる県は描かれず本文に出る県へ回る (名前と点の対応は正しい)
- **観測 (2026-12-25)** 2026-12-25 記事のランキング図は data の value から順位を付け直すので、値を丸めて保存すると公式と違う同点が出る (small-business-dominance-map の 3 枚。公式は小数 2 桁、保存は 1 桁)。差し替え稿 41 本の図 42 枚を公式の順位と照合し、読者に見えるずれはこの 3 枚だけだった。公開中の記事の図は未照合。quality-gate に、rankingKey を持つ図の値と R2 の値の桁を照合する検査を足す
- **観測 (2026-12-25)** 2026-12-25 small-business-dominance-map の 3 枚は公式の小数 2 桁に戻して直した。計算で作った指標の図 5 枚 (business-tax・elderly-share-of-single・it-workers・it-workplace・nights-per-guest) は、表示の桁で同じ値を「同点」と出す。誤りではないが、丸める前の値で並べる方式にそろえるかを決める

### [BRAND-PROBLEM-FRAMING-FOLLOWUP-01] 「元県庁職員」を外した訴求の差し替えで残った後片付けと、本番への反映
タグ: [コンテンツ品質] [種類:改善] [実行:ユーザー] [起票:2026-12-02] [領域:商品] [待ち:判断]

- **担当工程** [S] `strategy-advisor` 変更待ちのプロフィール1箇所を承認済み訴求と照合。
- **起点 (2026-12-02 オーナー決定)**: 訴求を経歴から課題解決へ移した (memory `feedback_brand_problem_not_career`)。SNS の bio 3 つ・note 自己紹介記事 (`pinned-intro`) のタイトルと表紙・サイトの肩書きと体験記への導線・正本ドキュメントは差し替え済み (サイトの変更は main に未反映)。
- **2. 旧 renderer 用の文言**: `.claude/scripts/note/catalog/cover-designs.ts` の `NOTE_COVER_COPY['pinned-intro'].subline` と `generate-cover-refresh.ts` の intro の `detail` に「元県庁職員がつくった統計サイト」が残る。直しても他記事の制作仕様の SHA と validate を壊さないと確かめてから直す。
- **3. 制作内容を CLI から直す入口が無い**: 副題の保存は管理画面専用 (`saveCoverProduction` は server-only) で、今回は `updateCoverLedger` を直接呼ぶ使い捨てのスクリプトで代えた。同じ変更がまた要るなら `note:cover-production` に保存のサブコマンドを足す。
- **4. 触らなかったもの (判断待ち)**: 自己紹介記事のハッシュタグ「#県庁職員」など、X の固定ポスト (実物は「claude codeを使って２週間で作成しました。」で、正本の文案と違う)、X と note のヘッダー画像 (旧デザイン)。
- **完了条件**: 2〜4 を直すか見送るかが決まる。サイトの変更が main に出て、本番の `/about` と運営者カードに「元県庁職員」が無いことを確かめる。

### [NOTE-OWNER-ACTIONS-01] note の画面でオーナーだけができる操作と判断をまとめて済ませる
タグ: [コンテンツ品質] [種類:改善] [実行:ユーザー] [起票:2026-11-13] [領域:チャネル] [待ち:判断]

- **担当工程** [S] `note-manager` オーナー操作の先頭1件を個別カードに照合し二重依頼を除外。
- **2026-12-04 前提の変更**: 有料マガジンは止めるので、マガジンを作る項目は進めない。

- **起点 (2026-11-13)**: note の下書きの削除・マガジンの作成と記事の追加・下書きを捨てるか公開するかの判断が 5 枚のカードに散っていたので 1 枚に集めた。
- **1. 残った下書きを削除する**:
  - 題名なしの `n0ae79d01a60b`・`nbb8ef52bd1ff` (2026-11-05 の公開中にブラウザが落ちて残った)。
  - 空・途中の `n6c6e1708a2a1`・`n7f3aa1bb55b8`・`nb2b302a56c8c`・`n706d8699fcd7` ほか (教材の note 92 本の公開で失敗した回の残り。下書き一覧で公開済みの記事と照合してから消す)。
  - 公開済みの `c-kita-kanto-fiscal` (https://note.com/stats47/n/n56eb35145c32) に付いた未公開の下書き (2026-11-13 夜、`http://` → `https://` の更新の送信が終わらずに残った。公開版は変わっていない)。編集画面で下書きを破棄する。記事は消さない。
- **2. 下書きを捨てるか公開するかを決める**:
  - `recovered-n144d350fc14e` (沖縄の出生率): 以前から未公開の下書きがあり、目次の設定が公開版と違うので更新の道具が止まる。旧文言のカードが 4 枚残っている。
  - ハッシュタグの置き換えで止まっている 6 件 (詳細は `NOTE-HASHTAG-ROLLOUT-20261003`): 有料 2 件は対象外になった (`paid-n92b846280d1a` は 2026-12-04 に削除、`paid-nfe2c65e669a8` は台帳に無い)。無料 `recovered-n03e45e40d3a7`・`n144d350fc14e`・`n3908e5981967`・`n48dff1df249f` は編集画面で下書きを破棄する。あわせて、エディタがリンクカードの行き先を旧ブログ URL の転送先へ書き換えるのを許すかを決める。
- **3. マガジンを作り、記事を追加する**:
  - 「都道府県ランキング｜情報通信」(`s47-ict`) を作り、URL を `data/note/magazines.json` の `noteUrl` に記録する (Claude へ URL を伝えれば台帳は直す)。`b-ref-prc-a20`・`b-ref-prc-a24` を追加する。API での作成は 201 が返っても一覧に現れなかった (カバー画像が必須の可能性。未検証)。「国際・外国人」(`s47-international`) も作るかを決める。
  - `a-annual-paid-leave-11-days-or-more-ratio`・`a-manufacturing-industry-annual-income` を、台帳が期待するマガジン `m4709a61adf77` へ追加する (11-07 の回遊監査の `missing_magazine_membership` 2 件)。
- **4. 指標を足すかを決める**: `b-ref-dev-a05`・`a09`・`a15`・`a40` は、問いが求める指標 (子育て世帯の貧困率・通学時間と進学率・最新年の貯蓄・自家用車で通う人の割合) が無く、答えの一部を「このデータでは判断できない」としたまま公開した。
- **別のカードで決めるもの**: 同じ記事が別 URL に複数回公開されている 8 組は `NOTE-PUBLISHED-DUPLICATES-DECISION-01`。
- **完了条件**: 1〜3 の操作が済み、`npm run weekly:audits -- --only note-circulation` で `missing_magazine_membership` が 0 件、ハッシュタグの `--audit-only` で `draft_blocked` が 0 件。4 は決めた内容を、足すなら指標のカードに、足さないならこの行の削除で記録する。
- **4. 指標を足すか決める (2026-11-24・旧 REFERENCE-EXPANSION-NOTE-01 の ③)**: `b-ref-dev-a05`・`a09`・`a15`・`a40` は問いが求める指標 (子育て世帯の貧困率・通学時間と進学率・最新年の貯蓄・自家用車で通う人の割合) が無く、答えの一部を「このデータでは判断できない」としたまま公開した。
- **観測 (2026-12-19)** 2026-12-19 週次監査: note-product-cards が FAIL 31 件 (有料noteカードの更新が未適用 21・家計調査の有料記事 n554a047cf5be を指すカードが無い 10。12-12 も 31 件で同じ)。note-circulation は errors 0 / warnings 127 で gate が落ちる (サイトへのリンク 343/360・関連 note 322/360・マガジン 207/360、12-12 も 127)。どちらも公開中の note 記事の編集が要るので承認と note の画面の操作待ち。ログ .local/weekly-audits/2026-12-19/note-{product-cards,circulation}.log

### [NOTE-FIGURE-ROLLOUT-01] 公開中の note 記事の図を共通の型へ差し替える
タグ: [コンテンツ品質] [種類:改善] [実行:別環境] [起票:2026-11-05] [領域:チャネル] [待ち:ログイン] [待ち:判断]

- **担当工程** [S] `note-manager` 未公開の下書き2件と県民所得の値を照合し本文修正の可否をオーナーへ確認。
- **分割順** 本文と値の照合 → 下書きの判断 → 1本の試験 → 承認された範囲。一度に1工程だけ進め、検証結果を同じIDに戻す。
- **本文と数値の食い違い (2026-12-04 観測、`npm run note:figures` が出す。変更の前後で同じ 2 件)**: `a-kakei-yamagata` の本文「山形…42 位」が data では 4 位 (utilities-expenditure-ratio-multi-person-households 2024)、`b-kakei-advancement-employment` の本文「秋田…27.1%」が data の 49.4% と 1.8 倍違う (high-school-advancement-rate 2023)。本文と data のどちらが正しいかを出典で確かめ、本文なら直して update する。
- **道具**: `update-note-body-figures.mjs` が公開版の本文の画像だけを替える (文章・カード・タグ・カバーは変えない)。有料記事は止める。
- **制約**: 会社の PC では Node からの note API が i-FILTER で止まる (503「ブロックされました」)。ブラウザの経路へ付け替えるかは未決なので Mac で実行する。2026-11-13 の切り分け (実測): 503 の出どころは Playwright の直接リクエスト (`ctx.request`) だった。同じ公開 API の GET が、プロキシ指定なしの `ctx.request` では 503「ブロックされました」、`proxy: { server: HTTPS_PROXY }` を付けると 200、ブラウザのページ内 `fetch` は元から 200。`lib/note-session.mjs` の `launchContext` が `HTTPS_PROXY` のある環境でだけ context にプロキシを渡すように直し、会社の PC から本文のリンク置換 4 本を公開できた (`NOTE-CIRCULATION-LINK-FIX-01`)。同じ夜の続きの 3 本は、編集画面が開かない・更新の送信が終わらない失敗で止まった (読み戻しでも接続タイムアウトが出ており、通信が不安定だった。原因がプロキシ経由のブラウザの遅さか一時的な不調かは未確認)。素の Node `fetch` で読む箇所は、memory `proxy-preload-for-fetch-scripts` の preload と `NODE_EXTRA_CA_CERTS` を付けて流す。
- **次 (Mac で実行。更新はオーナー承認済み)**: `git pull` のあと、次の順に行う。
  1. `npm run note:session:check` で口座が stats47 と確かめる。
  2. `node .claude/scripts/note/update-note-body-figures.mjs --key a-maximum-temperature` で dry-run し、画像 3 枚だけが変わると確かめる。
  3. 同じコマンドに `--commit` を付けて更新する。`UPDATED` と 4 項目の検査の成功を確かめる。
  4. https://note.com/stats47/n/n91e96edf3950 をスマホ幅で開き、3 枚の表示と文字の読みやすさを確かめる。
  5. 正本を入れ替える: `npm run note:article -- checkout a-maximum-temperature` → `node .claude/scripts/note/render-ranking-images.mjs a-maximum-temperature` → `npm run note:article -- save a-maximum-temperature`。
  6. 問題があれば旧画像へ戻す。旧 URL は本文の 3 枚 `1785758058-E56siOjDtpzWauISgHe3knN0.png`・`1785758073-0DMrteVW2nJZR4AIU3d87aBO.png`・`1785758089-gziOwk519uFJ7KEAvBspbjh0.png` (`https://assets.st-note.com/img/` の下)。
  7. 見え方が良ければ、残りのランキング記事へ広げる前にオーナーへ確認する。
- **完了条件**: 型にできるランキング記事の公開版の図が新しい型になり、更新後のページを確かめた。対象と本数は最高気温の結果を見てオーナーと決める。
- **進捗 (2026-12-02 続き)**: 止めた 7 本のうち 5 本を直した。照合の文の形が違った 2 本 (`recovered-n04d95ae14bc1`・`recovered-nf962c6702b93`) と地域別の画像が無いゴルフ (`recovered-n5ced125edb74`) は、固定コピーの 1 位・最下位が本文と一致することを確かめてから見出しで枠を決めて差し替えた。総人口と人口密度の 2 指標の `recovered-ncbed56eb7c3d` は本文の重複ではなかった (定型文の繰り返しを検査が拾った) ので、2 指標分の図を差し替え、固定コピー 2 つを正本に保存した (人口密度の単位は指標定義と同じ「人」。分母 1km²当たりは題名と `denominator` が持つ規約: unit-semantics-standards §4。いったん「人/km²」で出した図は 12-02 に「人」へ差し替え直した)。`a-general-households` は本文が 2 回入っていたので、R2 の正本と一致する前半を残し、後半から「次に読む」の節だけを付け直してから図を差し替えた。**残り 2 本**: `recovered-n48dff1df249f` (日曜大工) は未公開の下書きがあり止めた (`recovered-n36624f1c4134` と同じくオーナーが note で下書きを決める)。`recovered-n80e58a01f660` (1人当たり県民所得 2020 年度) は本文の値 (東京都 5,214・沖縄県 2,167 千円) が今の R2 (5,204・2,179) と違う (県民経済計算の改訂とみられる) ので、図だけ新しい値にすると本文と食い違うため差し替えない。本文の数値ごと直すかはオーナーが決める。
- 保留分は recovered-n36624f1c4134 の下書きも確認。家計等243枚はNOTE-BODY-QUALITY-PILOT-01で型を選んだ後。段落の分断候補91本は目視・判断待ち。回収分は旧画像を参照するR2のdraft.mdとの整合も確認する。

### [NOTE-PUBLISHED-AUDIT-01] note 公開記事の採点を、意味の確認と修正までつなぐ
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-11] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-critic` 低評価の公開記事1本で修正点を1つ特定し編集へ渡す。
- **済み**: 採点 `npm run note:published:audit` (週次の上限 `.claude/config/note-published-baseline.json`)・手順書 `/remediate-note-published` を作り、旧文言のカードを 4 本反映した (`72bb33359`・`56bf179db`。)
- **オーナー決定 (2026-11-11)**: 「元データ」カードは行き先を変えず、文言を「関連するデータを手元で使う」に変える。商品が収録する指標を台帳に持たせる案は見送り、必要になれば足す。
- **今の数字 (2026-11-11)**: 公開 439 本・違反なし 222 本・59 点以下 20 本。旧文言のカード 102 本、型で作り直せる画像 8 本、`chart-data.json` が無く作り直せない画像 95 本、意味の確認 23 本。
- **次 (この順)**:
  1. `OGP-RANKING-CARD-BLOG-REPAIR-01` の②で、リンクカードの台帳 (`data/ogp/link-card-rollout.json`) を今の配信物で検証し直す。台帳が古く OGP 画像 1,606 種の SHA が違うので、記事の更新が公開後の検証で `FAIL` と出る。検証を緩めない。
  2. 測り直してから `/remediate-note-published dataset-card-wording 10` を流す (1 日 10 本まで・毎回 dry-run の差分を見る)。進み具合は採点の `source_card_unverifiable` の本数で追う。
  3. 道具が `FAIL` と出した記事は、公開 API (`https://note.com/api/v3/notes/<noteId>`) の `body` に新しい文言があり `has_draft` が false かを必ず確かめる。
  4. 画像は、先に `NOTE-FIGURE-ROLLOUT-01` の試行 1 本 (`a-maximum-temperature`) でスマホ幅の見え方をオーナーが見る。次に `ranking-image-type` の 8 本。95 本は R2 の値 (`app/stats/<key>/values.json`) と記事の年から `chart-data.json` を作る手順を先に足す (`.claude/rules/note-image-assets.md` の契約 3。年を読めない記事と 47 県がそろわない指標は対象外として一覧に残す)。値の誤りは `NOTE-FIGURE-FIX-01` の道具で直す。
  5. 意味の確認 23 本は、点数が低く閲覧の多い記事から週の上限を決め、`note-critic` に該当段落と 47 県の値だけを渡す。
- **オーナーが決める**:
  - `recovered-n144d350fc14e` (沖縄の出生率) は未公開の下書きがあり道具が止まる。下書きを捨てるか公開するかを note の画面で決める。
  - 県民所得の記事 (n80e58a01f660) の本文: 「中部 9 県のうち 7 県が全国平均を上回る」は 6 県が正しい。「全国平均 2,833 千円」は単純平均。「2023 年の TSMC 進出」は年の根拠が未確認。記事は 2020 年度で、サイトは 2021 年度を出している。
  - `s47-economy` の「このテーマのデータ」カードが P-01 を指している。P-02 へ替えるかを決める (`data/note/magazines.json` の `paidProductId`)。
  - タグは中央値 99 個 (上限 100)。意図した運用かを決め、違うなら採点の項目に足す。有料記事 98 本は本文が API に出ず型の寸法を測っていない。
- **道具の癖**: `update-published-navigation.mjs` は途中で止まると下書きが残り、次の実行が止まる。文言の置き換えは dry-run の `wouldRewriteDatasetWording` で見る。
- **完了条件**: 採点が週次で更新され、59 点以下の記事が 0 本になり、「元データ」カードの扱いが決まって台帳で確かめられる。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 台帳の再検証と dry-run の差分確認つき
- **観測 (2026-12-19)** 2026-12-19 週次監査 note-published が 360 本中 231 本を取得できず台帳を更新しなかった (取得の故障)。ログ .local/weekly-audits/2026-12-19/note-published.log

### [PPTX-RANK-ORDER-01] 商品パックの PowerPoint で「上位 10」の棒グラフの 1 位が一番下に並ぶ
タグ: [収益化] [種類:不具合] [実行:対話] [検証:npm run test:run --workspace=@stats47/product-factory] [起票:2026-10-28] [領域:商品] [待ち:ログイン]

- **担当工程** [S] `data-pack-manager` 1商品の上位10図を元表の先頭行と照合し順位を確認。
- **済み (2026-11-14・b7cbbab2c)**: addBarChartSlide にカテゴリ軸の反転 (maxMin) と値軸を下に固定する指定を足し、単一指標とデータブックの出力でテストを固定した。
- **残り**: 13 パック (P-01〜P-12・P-14) の product.pptx を再生成し、Microsoft 365 PowerPoint で 1 位が一番上に並び、値軸が下に残ることを目視で確かめる。その後、note の有料記事の添付 ZIP を新しい版に差し替える (添付は 1 日 10 回まで。`project_note_attachment_upload_limits`)。
- **停止条件**: 添付の差し替えは有料商品の納品物を変えるのでオーナー承認の後。
- **完了条件**: 13 パックの PowerPoint で 1 位が一番上に並び、note の添付が新しい版に替わっている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 修正は b7cbbab2c で済み・差し替えはパック 13 本と同じ作業
- **観測 (2026-12-22)** 2026-12-22 差し替え候補 v5-20261222-boundary-r2 も 13 件すべてで 1 位が一番下のまま (販売中の PowerPoint から地図だけを替えたため。県名の軸が minMax)。DATA-PACK-BUNDLE-01 の表・値・見出しの直しと同じ版で直す案をオーナーへ出した
- **観測 (2026-12-22)** 2026-12-22 差し替え候補 v5-20261222-boundary-r3 の 13 件 388 個の棒グラフで 1 位を一番上にした (軸の XML は今の generator の出力と一致)。残りは Windows の PowerPoint での目視と note の添付の差し替えで、DATA-PACK-BUNDLE-01 と同時に行う

### [MEDIA-CODE-IMAGE-REFERENCE-01] 画像台帳でコード例の画像記法を配信画像として数えない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-27] [領域:サイト] [待ち:ログイン]

- **担当工程** [S] `image-prompt-curator` 対象記事1件のコード例を除きHTMLと画像台帳を照合。
- **済み (2026-11-14・`687ec20e9`)**: inlineSvgReferences がフェンス付き・インラインのコード内の svg を数えなくなり、実際の埋込 SVG の start/end/sha256/bytes/line は元の本文基準のまま保たれる。
- **残り (R2 の認証が要る)**: `/blog/cc-estat-03-population-bar` の画像の台帳を `sync-web-image-inventory.mjs` で再生成し、本番 HTML の img の集合と照合する。
- **完了条件**: 対象記事の台帳が本番 HTML の img の集合と一致する。

### [STRATEGY-GATE-TABLE-01] 事業戦略 §5 のゲート表6行の通過・未達を管理画面に並べる
タグ: [収益化] [種類:改善] [実行:sweep] [検証:npm run test -w apps/admin] [起票:2026-10-27] [領域:戦略] [待ち:判断]

- **担当工程** [S] `strategy-advisor` 判断後にゲート1行の判定元と管理画面の値を比較。
- **済み (2026-11-14・43aba4052)**: `/strategy/status` の「今週の判断」に事業戦略 §5 のゲート表6行を「通過・未達・判定元なし」で並べた。
- **残り (判断)**: トラフィック拡大の行は、何をもって通過とするかが未決なので「判定元なし」のままである。選択肢は、(a) 事業戦略 §6の T1〜T4 の表の閾値と KPI `site-pageviews` (`data/measurement-cycle/latest.json`) を比べて現在の段階を出す判定関数を `.claude/scripts/metrics/lib/` に作り、画面はその結果を読む、(b) この行は手順の規則であって通過・未達を持たないと決め、「判定元なし」を恒久の表示にする、の2つ。推奨は (a) で、根拠は、閾値 (月3万・10万・30万・100万 PV) と 28日 PV の実測がどちらも既に記録されており、判定関数を画面の外に置けばカードの禁止事項 (画面側で判定を作らない) を守れるからである。ただし「通過」をどの段階の達成とするかはオーナーが決める。
- **残り (判断)**: pilot ボードに合格・撤退の基準の列を出す (追記③)。基準がどの pilot カードにも事業戦略にも書かれていないので、オーナーが pilot ごとの合格・撤退の基準を決め、`data/business/experiments.json の pilot 欄` に項目を足すか事業戦略に書く。画面はそれを読むだけにする。
- **残り**: 商品横展開と B2B基盤の行は `STRATEGY-GATE-ADMIN-PILOT-01` が判定元を作ったら、`apps/admin/lib/strategy-gates.ts` の `SOURCES` の2行をその判定につなぐ。
- **完了条件**: トラフィック拡大・商品横展開・B2B基盤の3行が判定元を持つか、持たないことがオーナーの決定として記録されている。pilot ボードの各行に合格・撤退の基準が出て、基準が台帳に無い pilot は「基準なし」と表示されるテストがある。
- **2026-11-30 オーナー判断 (判断表)**: (a)。理由: 閾値と 28 日 PV が記録済み
- **2026-11-30 (f81a52ac3)**: ゲート表の 3 行に判定元をつないだ (テスト 5 件・admin の vitest 619 件通過)。実データでは、トラフィック拡大は未達 (W47 のクリック 3,401 / 4,000)、商品横展開は未達 (pilot 6 件すべてに停止基準が無い)。残り: オーナーの判断 3 点。①どの T 段階を通過とするか (`TRAFFIC_PASS_PHASE` は null) ②B2B 基盤に判定元を置かないことを決定として記録するか ③pilot ごとの合格・撤退の基準

### [ADSENSE-OVERLAY-AB-01] 全画面広告だけを外す単独テストを開始し、収益と読みやすさを判定する
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-28] [領域:広告] [待ち:ログイン] [期日:2026-12-28]

- **担当工程** [S] `growth-orchestrator` 観測終了を確認済み。開始予約と実験台帳の照合に限り、重複実行しない。
- **オーナー決定（2026-12-19）** #1354 を優先。PC左サイドレールは同日終了しオリジナル選択済み。再開しない。設定・終了結果・比較条件は `data/adsense/experiments.json`、観測根拠と過去の判断は `data/improvement/adsense-improvement/improvement-log.md` の同ID。配信確認は ADSENSE-DESKTOP-AUTOADS-01、スマホの除外は ADSENSE-AUTO-TOP-CLS-01 で追跡。
- **開始前** 12-20までの MUNI-PRODUCT-CARD-EFFECT-01 の観測終了を確認。12-21 09:00 JST に当該MacのCodexで開始処理を1回予約した（Google側は未開始）。Claude・手動操作とも作成前に管理画面の実施中一覧と台帳のIDを照合し重複を避ける。未認証・実験の重複・設定差分・観測延長なら開始せず記録。12-21を過ぎていたら日程を再確認。
- **実行順** stats47.jp の「最適化 → テスト」で全画面のみオフ、アンカーなど他設定固定、対象50%、当該テストの自動適用オフ。サイトへの直接適用はしない。実施中表示とIDを記録。12-28中間確認、1-03までの14日間を1-04に評価。不足時は1-11まで延長。Googleの表示期間満了を待たず結果を確認する。
- **停止・完了** 出典の書き換えや操作妨害は即停止。台帳の基準で両群収益・ページRPM、GA4国内閲覧、CLS・LCP、同時変更の有無を確認。アンカーとCookie帯の重なりも実広告で再確認。判定不能なら元設定。採否をオーナー確認後、終了結果と設定を記録し、恒久方針変更時は事業戦略 §4.1 に反映。
- **週次の検証** `npm run metrics:adsense-impact` と収益画面が同じ試験台帳から判定する。実験の両群は Google 画面で確認できた期間・値だけを trial.evidence に記録。日別データの遅延やPSIの欠測では採否を保留。終了後の次候補は国内PCのランキング本文枠。国別の同一枠で2週そろうまで配置を変更しない。
- **国内PCと海外の切り分け** `data/reviews/analyses/2026-12-19-pc-ads-and-traffic.md`  に沿い、週次の `data/ga4/snapshots/<週>/traffic-watch.json` を確認。次の確定週は訪日・農業・パンの表示と順位、日照時間の同一語CTRを再確認。表示減だけで改題しない。国内は本文と右上を比較し、全画面試験・観測終了まで先読みも固定。海外は中国PC・英国モバイルの直接・未設定と市区町村PVを同曜日で再確認。地図の負荷は CF-CPU-FOLLOWUP-01 へ。欠測時は保留。結果を広告改善ログに残し、全画面の両群判定には使わない。
- **関連未確認** ブログ段落内の広告枠による hydration 警告が本番でも出るかを確認する。
- **観測 (2026-12-22)** 2026-12-22 照合: 12-21 の予約実行は AdSense がログイン画面になり開始を見送った (記録は未マージの a3a6296bc・codex/overlay-1221)。推奨は再認証して 12-28〜1-10、1-11 判定。オーナー判断待ち
- **観測 (2026-12-22)** 2026-12-22 オーナー決定: 開始を 12-28 に延ばし 1-10 まで 14 日、1-11 判定 (不足なら 1-18 まで)。試験台帳の日付を更新。開始には AdSense の再ログインが要り、12-28 の開始処理の予約は未設定
- **変更 (2026-12-22)** 2026-12-22 オーナー決定で 12-28〜1-10 に日程を変更

### [TRACKED-SECRET-FILE-CHECK-01] 秘密情報らしい名前の追跡ファイル 2 本に、本物の秘密が入っていないかを確かめる
タグ: [インフラ・計測] [種類:不具合] [実行:ユーザー] [起票:2026-10-26] [領域:管理] [待ち:判断]

- **担当工程** [S] `devops-runner` オーナーが対象2本の確認結果のみを記録。値は表示しない。
- **事象 (2026-10-26・GITIGNORE-AUDIT-01 の点検)**: `.claude/config/auth-credentials.json` と `apps/web/.env.development` が git で追跡されている。
- **次 (オーナー)**: 2 本を開き、パスワード・API キー・トークンの値そのものが入っていないかを確かめる。名前・置き場所・期限だけなら問題なし。値が入っていたら、その鍵を失効・再発行し、ファイルから値を抜いて追跡を続けるか ignore するかを決める。
- **完了条件**: 2 本に秘密の値が無いことを確かめた、または入っていた鍵を失効させて値を取り除いた。

### [OGP-RANKING-CARD-BLOG-REPAIR-01] ranking カード画像の残り 1,459 件の作り直しと、ブログ OGP の週次自動修復を止めている 1 記事の背景記録を直す
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-26] [領域:サイト] [待ち:承認]

- **担当工程** [S] `image-prompt-curator` 未生成の先頭キー1件で現行の読取先と必要サイズを確認。
- **2026-11-30 の棚卸し**: 次の 1 段: 週次の OGP 監査の失敗ログ (run 42295351706) を読む

- **済み**: ランキングカードWebPは読み手が無かったので生成・週次修復・監査を止め (`990e1d6b9`、2026-11-14)、ranking分の作り直しは不要になった。
- **残り1 (ブログOGP)**: `app/blog/aging-rate-akita-vs-okinawa/ogp/generation.json` に `stats47-sha256` が無く、「R2 AI背景画像契約がmanifestと一致しません」でブログ全体の週次自動修復が止まる。この1記事の背景の記録を正す。
- **残り2 (リンクカード台帳のずれ)**: 2026-11-11 の実測で、台帳 (`data/ogp/link-card-rollout.json`・`link-card-sites-NNN.json`) の site-ogp 3,197種のうち1,606種が配信物のSHAと違い、1,591種が同じ。`record-site` はどのworkflowからも呼ばれず、週次の作り直しで台帳が置き去りになる。このためnote更新の道具が `Verified source image bytes changed` で失敗を表示する。2026-12-04 にも観測: 削除済み記事のカード外し 113 本のうち 55 本がこの表示で終わった (本文の書き換えと本文・価格・有料ライン・タグの検査は通った後の、最後の画像照合だけが失敗。公開 API で 110 本が想定どおりの本文と確認)。
  - 先に `gh run view 42295351706 --log-failed` で週次OGP image audit の失敗 (10-30 run 41122877579・11-06) の中身を読む。
  - `link-card-production.ts` に `resync-site [--dry-run] [--limit N]` を足す。git台帳だけを書き、配信中のmanifestを `manifestKey` ごとに1回取り、`kind`・`schemaVersion`・`variant: "ogp"` の `key` が `imageKey` と同じかを確かめる。違うentryだけ `?v=<sha256>` で画像を取り、SHAと1200×630を確かめてから `sitePublication` を書き換え、1件でも合わなければ一覧を出してexit 1にする。
  - runを確かめられない記録に `runUrl` を書かない。`runUrl` を任意にし `source: "live-manifest"` と `generatedAt` を持たせる案で、`Entry`・`link-card-ledger.mjs`・`.d.mts`・`runUrl` の読み手を同じ差分で直す。テストは `.claude/scripts/ogp/__tests__/` に足す。
  - `quality-suite-weekly.yml` の作り直しの後に同じサブコマンドを流し、台帳の差分をdevelopへ書き戻す。
  - そのあとnoteの残り102本を流す。台帳のSHAが変わると `s47_ogp` の版も変わり、本文のカードURLが書き換わる前提で差分を見る。
- **保留 (2026-11-11 オーナー判断)**: 別セッションの台帳整理が済んでから②を始める。再開時は `data/ogp/` と `.claude/scripts/ogp/lib/link-card-ledger.mjs` の形が変わっていないか先に確かめる。
- **確かめ方**: `--dry-run` の件数が11-11の実測 (違う1,606・同じ1,591) と大きく違わない。書いた後に `node .claude/scripts/note/update-published-navigation.mjs --slug recovered-n581a1409b2c9` (dry-run) を流し、トップ・`/ranking/final-education-university-graduate-school-ratio`・`/blog/university-advancement-capacity` のカードで公開後の検証が落ちない。
- **完了条件**: ブログのサムネイル工程が週次で成功し、リンクカード台帳が配信物と一致している (ranking分の条件は `990e1d6b9` で不要になった)。
- **2026-11-30 の確認**: 11-28 の週次監査 (run 46084997983) の欠落は ranking-ogp の 1 件 (commercial-and-neighborhood-commercial-area-ratio) だけ。11-30 に本番の og:image を GET すると 200 (last-modified 10-30)。手元の監査は R2 のランキング一覧を持たず 30 件しか調べられないので再現できない。12-05 の週次監査で同じ 1 件が残るかを見る。残れば監査が probe する URL と og:image の URL の違いを調べる
- **2026-12-03 の観測**: `quality-suite-weekly.yml` は 5 回続けて失敗している (最後の成功 2026-10-25)。11-28 の run 46084997983 も段「OGP image audit (self-heal)」が exit 1 で落ちた。`/ops/workflows` の「cron の異常」に出る。
- **観測 (2026-12-16)** 2026-12-16: 残り 1 は解消済みだった (12-07 と 12-12 の週次で OGP の監査と自己修復が success。12-12 は全 974 件で更新必要 0 件)。残り 2 は保留条件の台帳整理が 11-22 までに終わっていたので実装した。link-card-production.ts に resync-site を足し、配信中の生成記録と git の台帳を突き合わせて違うものだけ画像の SHA と 1200×630 を確かめて書き換える。dry-run は 3,197 種のうち違い 3,186・同じ 11 (11-11 の 1,606 より多い。その後もランキング画像の作り直しが続いたため)、書き込みは失敗 0 件、先頭 400 種の再照合は全件一致。週次の OGP の段で自動で流して develop へ書き戻す (main 反映後から効く)。残り: note の公開記事の本文のカードを新しい画像の版へ更新する (残り 102 本。外部への書き込みなのでオーナーの承認が要る)
- **変更 (2026-12-16)** 台帳の同期は済み。残りの note の公開記事 102 本の本文のカード更新は外部への書き込みなのでオーナーの承認が要る
- **観測 (2026-12-20)** 2026-12-20 #1394 (OGP Alert 12-18): 週次の自動修復のあとも ranking-ogp の R2 の画像が 1,444 件欠ける (例 employees-mining-quarrying。storage.stats47.jp/app/ogp/ranking/<key>.png が 404)。12-18 に公開を広げたランキングの分の可能性があり、欠落の key と公開日の突き合わせが要る
- **観測 (2026-12-23)** 12/23 に generate-ogp-images (ranking、上限 500) を 1 回流した時点で、作り直しの対象は 1,821 件・残り 1,321 件。上限 500 の回は古い画像から先に取るので新しいページが後回しになる。新しい 195 ページの分は ranking_keys の名指しで作り終えた

### [BLOG-AUTOMOTIVE-BIRTHDEATH-FOLLOWUP-01] 自動車産業の記事の題名と中身のずれ、出生と死亡の記事に残る critic の MAJOR 6 件を直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-26] [領域:サイト] [待ち:承認]

- **担当工程** [S] `blog-editor` 審査済み原稿と配信版で製造業の背景と図の年を突合。図の原典はMANUFACTURING-ZONE-CHART-LINEAGE-01に集約。
- **検索対象** /blog/automotive-industry-transformation-map
- **2026-11-30 の棚卸し**: 次の 1 段: 図を 2024 年へ更新して critic の審査

- **済み (2026-11-25)**: 2 記事の書き直しを送り箱に published:false で置いた (quality-gate blocker 0・ci-factual-gate 通過・blog-critic PASS)。automotive は輸送用機械の県別出荷額の指標が R2 に無いので、題名と説明を全業種合計の製造品出荷額に合わせた (`79e44458b`)。birth-death は出典を R2 で確かめられない全国値 (出生率 1.20・人口置換水準・50歳時未婚割合・婚外子 2% 台・初婚年齢) を削って県別の値に置き換え、婚姻率と出生率の散布図を足し、本番で 410 の `/correlation` リンクを外した (`ba34bdb9e`)。
- **公開 (2026-11-25)**: 2 本をオーナー承認で再公開し、本番の h1 が新版になったことを確かめた (run 45503927335)。birth-death はこれで完了。
- **残り (automotive の続き)**: 背景画像 `assets/blog/article-backgrounds/automotive-industry-transformation-map.jpg` が自動車の絵柄のまま。critic の MAJOR 2 件 (図と本文が 2023 年のまま。R2 には 2024 年があり 2 位が大阪に替わる / `/blog/manufacturing-aichi-dominance` と第 1 節が重なる) は再公開の前か後に直す。
- **(旧) automotive-industry-transformation-map**: 輸送用機械の県別の図 4 枚を e-Stat から取り直せず外し、全業種合計の製造品出荷額で書き直したため、本文に自動車の数値が無く、題名「自動車産業の県別勢力図」とずれる。CI の app id で輸送用機械の県別出荷額を取り直すか、題名と背景画像を作り直すかを決める。
- **birth-death-gap-decline**: critic の MAJOR が 6 件残る。うち 2 件は全国値 1.20・50 歳時未婚割合・婚外子 2% 台の出典が R2 に無く未確認。
- **完了条件**: 2 記事で上の点が解消し、`quality-gate.mjs` が blocker 0・critic PASS。
- **観測 (2026-12-16)** 2026-12-16: 自動車の記事を、題名どおり自動車の中身で書き直した (題「愛知の自動車、差がつくのは完成車より部品」・2024 年・図 5 枚)。送り箱 contents/blog/automotive-industry-transformation-map (published: false)、審査 PASS・blocker 0。再公開はオーナーの承認待ち。
- **変更 (2026-12-16)** 差し替え稿ができた。公開してよいかをオーナーが決める
- **観測 (2026-12-25)** 2026-12-25 出生と死亡の記事を、出生率 2024 年 (東京 0.96・沖縄 1.54) と母の年齢 2024 年へ更新した差し替え稿を feat/traffic-3d-1225 の contents/blog/birth-death-gap-decline に置いた (published: false・審査 PASS)。残りは公開の承認

### [NOTE-INS-IMG-HEADING-PLACEMENT-01] ins_img が見出し直前の段落をアンカーにすると画像が見出し直後へずれる
タグ: [種類:不具合] [実行:対話] [起票:2026-09-16] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-manager` 見出し直前の段落1例で挿入位置をローカルに再現。
- **owner**: 未定
- **問題**: `.claude/scripts/note/editor-helpers.sh` の `ins_img` は、アンカー段落の「次の `<p id=>`/`<li>`」を挿入位置にするため、アンカー段落の直後が見出しだと画像が見出しの直後 (1 ブロック先) にずれる。2026-09-16 に b-kakei-* 8 本で `audit-note-figure-split.mjs` の misplaced 14 枚として発覚 (正しい画像なので公開は維持)。
- **試して失敗した案**: アンカー段落自身をクリックして段落末尾で Enter する変更は `b-kakei-necktie-decline` で misplaced が 1→2 に悪化して撤回した (原因未特定)。
- **次**: `BU state` の生ダンプ (`/tmp/ns.txt`) を見出し前後の段落で目視してから awk の抽出条件を組み直す。ライブの note エディタで最低3パターン (見出し直前 / 見出し無し / リスト直前) を実地検証してから全 note 記事へ展開する。
- **禁止**: ライブ DOM の実物を見ずに正規表現だけを推測で直さない (今回の失敗の再発)。
- **完了条件**: 見出し直前アンカーを含む記事で `audit-note-figure-split.mjs` の misplaced が 0。

### [YEARFORMAT-REFLECT-01] 年表記を直した 410 指標を R2 と記事・AI 解説・書籍へ反映する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:データ] [待ち:承認]

- **担当工程** [S] `snapshot-exporter` 修正済み1指標の年表記を配信JSONと記事で照合。
- **背景**: 2026-10-21 に 410 指標の `yearFormat` を fiscal → calendar に直した (develop のコミット `06316dc21`・`a21c4586a`・`5e72aa59a`。)
- **次**: ① main へマージした後、変わった指標の `ranking-values` を作り直す (`gh workflow run sync-snapshots.yml --ref main -f only=ranking-values -f ranking_keys=<最大50件>` を分けて実行するか、月次の data-refresh を待つ)。数件を curl で読み、`yearName` が「年」で終わることを確かめる。② 公開済みのブログ・ランキングの AI 解説 (`app/ranking/<key>/ai-content.json`)・note・Kindle の本文で、これらの指標に「◯年度」と書いた箇所を洗い出し、出典の期間に合わせて直す (ブログは公開記事の差し替えになるのでまとめて 1 回)。
- **観測 (2026-11-14)**: 公開 R2 の values.json で、暦年の `annual-income-per-household`・`consumption-expenditure-multi-person-households-per-month`・`penal-code-offenses-recognized-per-1000`・`certified-childcare-center-count-per-100k-0-5` の yearName がまだ「YYYY年度」だった。
- **完了条件**: 410 指標の R2 の `yearName` が「年」で終わり、本文の「年度」表記の食い違いが 0 件か、直さない理由が記録されている。
- **統合 (2026-10-26 オーナー判断): `BLOG-FISCAL-YEAR-LABEL-REGEN-01`** 年度の指標なのに図の見出しが「YYYY年」になっている公開済み 193 記事を作り直す
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 5 行のうち 3 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[BLOG-FISCAL-YEAR-LABEL-REGEN-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次**: ② 296 件の data JSON と図を作り直し、ブログの公開経路 (contents/blog → CI → R2) で出す。
  - **完了条件**: 年度の指標を使う公開記事で、図の見出しが「YYYY年度」になっている (件数を再集計して 0 件)。
- **範囲の追加 (2026-11-14)**: `d8db2df63` で calendar に直した 12 指標も対象に足す。表示 (「◯年度」から「◯年」) は R2 の再生成後に変わる。これらを「◯年度」と書いているブログ・note・商品の本文があるかは調べていない。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 (作り直せる生成物)。理由: 公開 R2 に年度の表記が残る
- **R2 は済み (2026-11-30 確認)**: 4 コミットで直した 422 ファイルのうち、今も calendar で有効な 386 指標は公開 R2 の `app/ranking/<key>/values.json` の yearName に「年度」が 0 件。市区町村の 4 指標 (`app/municipalities/ranking/<key>/values.json`) も「年」。確認は 1 件ずつ curl して yearName を数えた。残りは ② の本文 (ブログ・AI 解説・note・Kindle) の「年度」表記の洗い出しと、統合した図の見出しの作り直し (193 記事)
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「公開 R2 に残る yearName 「年度」を 410 指標分一括で数える (curl か ranking-values の走査) 結果と、本文側の洗い出し件数をカードへ書く」。確かめ方: 410 指標の R2 yearName の「年度」誤りが 0 件で、本文の食い違いが 0 件か理由付き記録
- **観測 (2026-12-17)** annual-minimum-relative-humidity を年度から暦年に直した (develop)。公開 R2 の yearName は次の取り直しまで年度のまま
- **観測 (2026-12-17)** 公開中の 977 記事を、使う指標の yearFormat と本文の書き方で照らした。食い違いは 115 本 (暦年の指標だけの記事が「◯年度」と書く 29 本・年度の指標だけの記事が「◯年」としか書かない 86 本)。公開前の検査 YEAR_SUFFIX_MISMATCH (figure-year-lint.mjs の lintBodyYearSuffix) を足し、新しい記事と直した記事では図と本文の書き方の食い違いを知らせる。図の見出し 193 記事は 12-14 までの描き直しで済み
- **変更 (2026-12-17)** 残りは公開中の 115 記事の本文の「年」と「年度」を指標の定義にそろえる上書き (正本の公開)。片方の書き方だけなので機械で置き換え、critic ではなく差分の目視で確かめる。承認が出たら 115 本をまとめて公開する

### [NOTE-HOWTO-SERIES-01] 操作手順の連載 (H シリーズ) の 1・2 本目を書いて公開する
タグ: [SNS・マーケ] [種類:制作] [実行:対話] [起票:2026-10-17] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-manager` QGISの第3稿で表紙と審査状況を確認し、未完了の工程だけを進める。
- **企画**: `docs/30_note記事企画/backlog/H-howto-maps-data.md` (8 本)。
- **済み (〜2026-10-28)**: H-02 (CSV 文字化け) は公開済み (https://note.com/stats47/n/nc884a0a01b71)。
- **#3 QGIS (`h-howto-qgis-choropleth`) 原稿完成・未公開 (台帳 status draft)**: 画面 10 枚と原稿を R2 に保存済み。**残り**: ① カバーを Codex imagegen で作る (`.claude/rules/note-image-assets.md` の制作 ID 経路) ② note-critic ③ 新規公開 (`publish-new-note.sh` は Mac の Chrome Profile 5 前提)。公開後は H シリーズの基準 (28 日で閲覧 190 以上) で有料の続き (港湾・人口増減・財政の地図) を作るか決める。
- **完了条件**: 2 本が公開され (済み)、28 日の閲覧・note 内の表示・stats47 への送客を記録した。0 件なら 0 件と書く。QGIS の記事は note-critic が PASS してから、公開をオーナーが判断する。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 原稿完成・残りは表紙と審査
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「Codex imagegen でカバーを作る (制作 ID NCI-00506)」。確かめ方: note-critic が PASS し、台帳 status が published
- **観測 (2026-12-17)** note-critic は REVISE。指摘 (画面 2 枚に写った利用者名・境界の出典・地図が東西に広がる説明・出典の記入例) を直して R2 へ保存した。配布する KML・GeoJSON の出典も直した (次のリリースで反映)。残りは、表紙の生成 (制作内容は NCI-00506 に保存済み。Codex の画像生成が回数の上限で待ち) と、note へのログインが要る公開
- **観測 (2026-12-17)** 表紙を生成し、原寸と幅 320px の審査を通して登録した (NCI-00506)。残りは note へのログインが要る公開だけ
- **変更 (2026-12-17)** QGIS の記事は原稿・画像・表紙・審査の指摘の反映まで済み。残りは note にログインした Mac の Chrome からの公開 (2026-11-30 承認済み)

### [BING-WEBMASTER-READ-01] Bing検索表示とページ別順位の週次取得を接続する
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-12-19] [領域:サイト]

- **担当工程** [S] `ga4-analyst` オーナー設定後の Bing 週次記録を照合する。
- **オーナーの作業** [API の対象範囲](https://learn.microsoft.com/bingwebmaster/getting-access) を確認。キーはユーザー単位で他の確認済みサイトにも使えるため、許容できる場合だけ GitHub Actions のリポジトリシークレット `BING_WEBMASTER_API_KEY` に登録。チャット・git に値を貼らない。既存キーを失効させない。
- **検収** workflow 変更が既定ブランチに反映された後、次の週次実行で `data/ga4/snapshots/<週>/traffic-watch.json` の bing.site が両週7日分、bing.pages が対象ページだけであることを管理画面と突合する。対象違い・欠測時は保留し、GA4の国内PC入口と海外集計は継続。連携しない場合は手動比較に決めた理由を残す。

### [GSC-USER-ACTIONS-01] Cloudflare のトークンに Googlebot の集計を読む権限を足す
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-11-11] [領域:サイト] [期日:2026-12-19]

- **担当工程** [S] `gsc-analyst` オーナー操作の翌日に、Googlebot の集計が記録されたかを確認。
- **オーナーの作業 (約 3 分)**: Cloudflare の「API トークン」の画面で、トークン「stats47」に「ゾーン / Analytics / 読み取り」(対象 stats47.jp) を足す。トークンの値は変わらないので、ほかの設定は触らない。
- **観測（2026-12-19）** 12月17日分のCIは成功してもZone Analyticsの取得は権限不足。権限はオーナーだけが変更し、値を渡さない。日次データはR2へ移行したので管理画面の警告消失だけで完了にしない。
- **完了条件** 翌日の取得後に `npm run state:pull -- cloudflare/snapshots` を実行し、`data/cloudflare/live/snapshots/<日付>.json` で googlebot.status が ok かつ集計値があることを確認。国別HTMLは同じファイルの `html.status` が ok で site と map を確認。経路別CPUの権限は CF-CPU-FOLLOWUP-01 の6。再確認の手順は `data/reviews/analyses/2026-12-19-pc-ads-and-traffic.md` に記録。
- **観測 (2026-12-22)** 2026-12-22 照合: 日次 run 50928024623 は success だが Googlebot の集計は zone.analytics.read の権限不足。推奨はトークン stats47 に Analytics 読み取りを足す (オーナー作業)

### [GSC-CRAWL-WASTE-01] Google のクロールがページ本体以外に使われている分を確かめて止める
タグ: [インフラ・計測] [種類:改善] [実行:対話] [期日:2026-12-19] [起票:2026-11-11] [領域:サイト] [待ち:ログイン]

- **担当工程** [S] `gsc-analyst` 記録された1週のクロール内訳と変更日を照合。不明分は別に集計。
- **分割順** 未登録URLの分類 → クロール内訳 → 変更ごとの4週判定。一度に1工程だけ進め、検証結果を同じIDに戻す。
- **済み**: 「その他のファイル形式」の正体を Server Action の POST と確定し、テーマの POST を初回描画で渡す形にし (PR #1249)、Geo の分析ページを GET (`/api/geo/analysis/`・robots で Allow) に替え、`storage.stats47.jp/robots.txt` を置いた (PR #1250・run 42958691869)。
- **基準値 (デプロイ前)**: Cloudflare GraphQL で UA に Googlebot を含む 2026-11-10T00:41Z〜11-11T00:41Z の 24 時間の POST は 285 件で、比べるのは県×テーマ 254 件とテーマ 8 件の計 262 件 (Geo の 23 件は除く)。GSC のクロール統計 (直近 90 日・11-09 更新) は 34 万リクエスト中 HTML 36%・その他のファイル形式 30%・平均応答 1,500ms。
- **次 (この順)**:
  1. (期限 2026-11-18) デプロイ後 24 時間の Googlebot の POST を同じクエリで数え、262 件と比べる。再現: ダッシュボードにログインしたブラウザで `/api/v4/graphql` に `userAgent_like: "%Googlebot%"`・dimensions `clientRequestHTTPMethodName, clientRequestPath` を投げる (CI なら `.claude/scripts/cloudflare/fetch-usage.mjs` の `gql` と同じ形)。CI のトークンに Zone の Analytics 読み取りを足すのはオーナー (`[実行:ユーザー]`)。足すまでは手元のトークンで数える。
  2. (期限 2026-11-18) `/ranking/abandoned-cultivated-land-area` で KML・GeoJSON ボタンを押し、ファイルが保存されるかを確かめる。
  3. (期限 2026-11-18) storage の robots.txt の反映後も OGP 画像・ブログの図が 200 のままで、市区町村ランキングの Dataset (contentUrl の values.json) がリッチリザルトテストで読めるかを確かめる。Allow が効かなければ robots.txt を直し `publish-storage-robots.yml` を流し直す。
  4. 反映から 4 週後に、GSC のクロール統計「その他のファイル形式」の例に反映日以後の県×テーマ・テーマの URL が出なくなったかを読み、効果観測 (送信済み「検出 - 未登録」1,134 件・HTML 比率) を `improvements.md` の別 ID へ引き渡す。
  5. ダウンロード API を Disallow に戻すかを、`GSC-ROBOTS-INDEXED-01` の 23 件が 0 になった後に決める。
  6. キャッシュに無いときの応答 (TTFB 2.4〜3.1 秒) と HTML の大きさ (0.5〜1.0MB) を減らす案を、テンプレート別の実測から 1 つ選ぶ。Tiered Cache が Workers の cache で効くかは公式文書で確かめる (設定の変更はオーナーの承認後)。共通のサイドバーとヘッダー (約 116.5KB) と HTML 900KB 超のページは、やるなら `ui-reviewer` に案を出させる。 **追補 (2026-12-05)**: PSI の実ユーザーの 28 日 (`/ranking/total-population`・スマホ) も TTFB 2.5 秒・FCP 3 秒で、lab の TTFB 10ms (キャッシュに当たった回) との差が大きい。
- **見送り**: `GeoLayerExplorer` で県を切り替えたときの `fetchGeoLayerAction` の POST は、利用者の操作時だけなので変えない。
- **根拠の扱い**: Google「大規模サイトのクロール予算管理」(developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget) は着手時に読み直してアクセス日を書く。
- **停止条件・禁止**: 画像のクロールを止めない。Dataset 構造化データの検証を壊さない。R2・本番への反映は別途指示で行う。
- 未登録例の確認（12/19）。代替ページの増加は `?norm=` 付きのランキング URL (robots.txt で Allow・canonical は元の URL。1 件だけ確認) によるという仮説。**検証**: 12-12 の取得の後、GSC「代替ページ」の例の URL を書き出して型ごとに数える。**期日**: 2026-12-19。`?norm=` が過半なら仮説を支持し、robots.txt の `Allow: /ranking/*?norm=*` を外すかをこのカードで決める。過半でなければ例の型から原因を調べ直す。
- **未登録の診断 (2026-12-12)**: 本番のサイトマップ 13,782 件を実測し (市区町村・Geo・タグは全件、他は 60 件ずつ)、どの型も 200・index・自分への canonical で、サイトマップとページの食い違いは無かった。12-10 の URL 検査 500 件では、未登録の大半がランキングの「検出 - 未登録」144 件と「Google が知らない」48 件で、48 件はすべてサイトマップとカテゴリのページのリンクに載っている。GSC API の sitemaps.list は 12-11 に読み込み済みで送信 9,552 件 (実物 13,782 件)。同日、地図の描画データ `/api/geo/history/`・`/api/mf-topo/` を robots.txt で許可した (インフラの変遷と人口移動の地図を Google の描画に出すため)。**[仮説]** ランキングの表がサーバーの HTML に 10 行しか出さない (`RankingDataTable` の `maxRows={10}`、本番の非スクリプト部分に県名 24/47) ことが、ランキングのページの巡回の優先度を下げている。ランキングのページは変えない決定 (2026-12) なので、変えるかはオーナーが決める。**検証**: 次の週次の URL 検査で、ランキングの「検出 - 未登録」の割合 (12-10: 144/203) を読む。**期日** 2026-12-26。割合が下がらなければ、表の全行を HTML に出す案をオーナーに出す。
- **12-12 の対応 (同日)**: オーナーの決定で、ランキングの表を 47 県とも HTML に描く変更を入れた (`5afa71c01`。見た目は同じ高さの枠の中でスクロール。localhost でスクリプトを除いた表の HTML に県名 47/47)。ブログのサイトマップの更新日を書き直した日に変えた (`7aca101c1`。974 本中 363 本で公開日より新しい)。本番のランキング 7,934 件 (市区町村を含む) を実測し、表の行が 0 のページは 0 件 (行が 10 未満は昆布・ほたての漁獲量の 2 件で、獲れる県が少ないだけ)。**残り**: (a) この 2 件と地図の robots.txt の本番反映 (develop の push と main へのリリースにオーナーの許可が要る)。(b) 反映から 4 週後 (**期日 2027-01-09**) の URL 検査で、ランキングの「検出 - 未登録」の割合 (12-10: 144/203) を読み、効果の観測は improvement-triage に渡す。下がらなければ仮説を棄却し、ランキングへの内部リンクの案へ移る。(c) 週次計測 `fetch-metrics-weekly.yml` の 12-12 (土 01:00 JST) の定期実行が起動していない (GitHub の run 一覧に 12-11 15:00 UTC 以降の実行が無い)。手動起動にはオーナーの許可が要る。(d) ランキングの lastmod は観測値の更新日だけで、解説 (AI コンテンツ) の更新を反映しない。反映するかは未判断
- **完了条件**: 止めると決めたものが robots / 実装に入り、11-18 期限の 3 点の確認を記録し、効果観測が `improvements.md` の別 ID へ引き渡されている。
- **観測 (2026-12-22)** 2026-12-22 照合: robots.txt と values.json・GeoJSON API は想定どおり。POST 件数は権限不足で未取得。代替ページは W51 で 4,390 件だが URL の例が保存されていない

### [DEPS-RENOVATE-01] Renovate GitHub App をインストールし、最初の月曜の翌日に PR が出ることを確かめる
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [検証:gh pr list --state all --search "author:app/renovate"] [起票:2026-10-13] [待ち:承認] [領域:管理]

- **担当工程** [S] `devops-runner` 導入後に初回の更新対象とPR数を確認。インストールはオーナー。
- **背景**: improvements.md の期限 (2026-10-12) を超過し、改善台帳の上限 10 件を塞いでいたため、オーナー指示で 2026-10-13 に active から外した。効果は未確定 (effect ラベルなし)。
- **実測**: renovate.json はあるが未稼働。
- **次 (オーナー)**: GitHub App のインストール。DEPS-MAJOR-SECURITY-01 は Dependabot security alerts で解消済みなので緊急度は低い。
- **観測 (2026-12-05)**: Dependabot の警告 #259 (`glob`・深刻度 中) は、警告が既定のブランチ main の `package-lock.json` (glob 13.0.6) を見るので開いたまま。develop は `a75570232` で 14.0.7 に上げ済みで、次の本番反映で閉じる見込み。閉じなければ `gh api repos/uruhayato373/stats47/dependabot/alerts/259` で状態を確かめる。
- **完了条件**: インストール後の最初の月曜 (renovate.json の schedule は月曜 6 時前) の翌日に、上の検証コマンドで 1 件以上。無ければオーナーへ再依頼する。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 外部設定(GitHub App)。理由: renovate.json あり・緊急度は低い

### [R2-STORAGE-01] doboku-note-archive (8.98GB) の保持方針を決め、R2 容量の無料枠 (10GB) 超過に対処する
タグ: [インフラ・計測] [種類:意思決定] [実行:ユーザー] [起票:2026-10-13] [待ち:承認] [領域:管理]

- **担当工程** [S] `r2-publisher` 保持方針の決定を確認。別サイトのデータには操作しない。
- **背景**: improvements.md の期限 (2026-10-12) を超過し、上限 10 件を塞いでいたため、オーナー指示で 2026-10-13 に active から外した。効果は未確定 (effect ラベルなし)。保持方針が決まるまで想定効果値を置けない。
- **実測**: `data/cloudflare/history.csv` の r2_storage_gb は 09-07 23.007 → 09-26 33.368 → 10-02 33.338 → 10-09 33.635 GB (直近 2 週は +0.27GB)。再現: `awk -F, '$1>="2026-09-26"{print $1,$13}' data/cloudflare/history.csv`。
- **次 (オーナー)**: doboku-note-archive の保持方針 (許容か削減か) を決める。
- **完了条件**: 削減なら削除量を根拠に `[target: -N GB]` と `[kpi: operating-cost]` 付きの別行で improvements.md に起票する。許容なら理由と見直し期日を cloudflare-cost-improvement の詳細ログに書く。
- **決定 (2026-10-26 オーナー)**: 削減する。次: `r2-maintenance.yml` の `mode: du` (dry-run) で doboku-note-archive の内訳を取り、削減範囲の案と削減量を出してオーナーが範囲を承認する。承認後に `[target: -N GB]` 付きの行を improvements.md へ起票する (このカードはそのとき削除)。
- **2026-11-30 の確認**: 前提の容量が古い。11-28 の `data/cloudflare/history.csv` は合計 100.7GB (stats47 バケット 81.68GB・doboku-note-archive 9.11GB)。archive を消しても無料枠 10GB は超えたまま。r2-maintenance の最終実行は 11-16 で archive の内訳は無い
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 削減の前に archive の内訳 (du) を取る。無料枠 10GB 超えは archive だけでは解消しない (stats47 は 81.68GB) / R2 正本
- **2026-11-30 の是正 (オーナー承認)**: `r2-maintenance.yml` の du (run 46353277734) で、stats47 バケット約 79GB のうち古いビルドの ISR キャッシュ (`incremental-cache/<ビルド ID>/`) が 7 世代・48.37GB と分かった。isr-generations で新しい 3 世代を残し、古い 4 世代 (11-25〜11-26・22,459 件・23.68GB) を削除した (run 46355312827)。削除の後に本番のトップ・ランキング・ブログが 200。残り: ① 世代の削除を定期にするか (今は手で起動) ② gis/mlit-ksj/ の 13.35GB ③ doboku-note-archive 9.11GB。無料枠 10GB はこれだけでは下回らない

### [BLOG-MOBILE-READABILITY-01] 長い分析記事をスマホで読める長さと形にし、目次・広告の間隔を記事の長さに合わせる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-18] [領域:サイト] [待ち:承認]

- **担当工程** [S] `blog-editor` 長文記事1本の最初の図までの距離と目次位置を測定。
- **背景 (2026-11-18 オーナーがスマホで読んだ感想)**: `/blog/capital-city-buying-patterns-47` (2026-11-09 公開) の箇条書きと段落が長く読みにくい、画像が出ていない気がする、文字数が多い、広告をもう少し置ける、目次を開閉できる UI にできないか。
- **実測 (2026-11-18・幅 375px の内蔵ブラウザ)**: ページの高さ 21,868px (画面 27 枚分)。本文の地の文 約 8,900 字 (型 Q の目安 2,400〜3,200 字の約 3 倍)、見出し 10 本。段落 39 個は中央値 207 字・上位 1 割 262 字・最大 377 字で、本文の幅 293px・16px では 1 段落が中央値で約 12 行、最大で約 21 行。箇条書き 15 項目は中央値 86 字・最大 178 字。目次は 10 項目で高さ 330px。広告の段は 4 つ (y = 5,283 / 9,663 / 14,592 / 19,760、各 332px) で、間隔は 4,400〜5,100px (画面 5〜6 枚)。図 5 枚は R2 で 200 を返し中身も正しい (スマホの UA と Referer の curl で確認) が、内蔵ブラウザでは別の記事の図も読み込めず、実機で表示されるかは未確認。図のうち 3 枚は表示の高さが 183px で、スマホでは小さい。保存された PDF に図が無いのは、遅延読み込みの画像を表示前に保存した可能性もある。
- **済み (2026-11-18)**: 図はオーナーのスマホで表示された (内蔵ブラウザで読めなかったのはブラウザ側の制限)。
- **次 (実行順)**: ② 記事を 2 本に分ける。核の答え (差の約 8 割は量) を 3,000 字前後に縮め、似た買い方の市のまとまりの分析を別記事にする。手法の検証は「データについて」へ寄せる。公開済み記事の改稿 = R2 の本文の上書きなのでオーナーの承認を取ってから。③ 段落 200 字超・箇条書き 1 項目 80 字超を `quality-gate.mjs` の警告にする案は、先に公開済み記事での該当件数を数えて境界を決める (`blog-quality-standards.md`「ゲートを足す前にコーパスで該当率を測る」)。④ 目次は見出し 6 本以上の記事だけ、先頭の数項目を見せて「すべて表示」で開く形にする (`ArticleTableOfContents.tsx`。記事カードの中に枠を作らない規則は守る)。⑤ 広告の段の数を見出しの数 (最大 3) ではなく本文の長さで決める案 (`ad-row-positions.ts` の `adRowTargets`) は、② で記事を縮めた後に、ほかの長い記事の間隔を測ってから判断する。
- **停止条件・禁止**: 記事の改稿と分割はオーナーの承認なしに R2 へ出さない。広告を増やす変更は事業戦略 (`docs/00_プロジェクト管理/02_事業戦略.md`) の配置の方針と照らす。
- **完了条件**: 記事が 2 本に分かれて公開され、核の記事の地の文が 3,500 字以下。目次の開閉が見出し 6 本以上の記事で動く (localhost で確認)。
- **進捗 (2026-11-24・e022c2b30)**: ④ の目次の開閉は 3184754ed で入っていたので、テストで固定した。③ を公開 R2 の 861 本で測った: 200 字を超える段落は 16,938 中 2,503 (14.8%・67.0% の記事にある)、80 字を超える箇条書きは 4,620 中 478 (10.3%・19.7% の記事)。閾値は未決。記事の分割と再公開は承認待ち。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開・R2 正本の上書き。理由: 地の文約 8,900 字で目安の約 3 倍
- **観測 (2026-12-17)** 記事は 2 本に分けて R2 に公開した。核の記事は本番で 200。分けた先の capital-city-food-pattern-clusters-47 は、本番の middleware が持つ記事の一覧 (sitemap-blog-entries.ts) に無いので 410 のまま (cf-cache-status: MISS で確認。キャッシュではない)。次のリリースで開く
- **変更 (2026-12-17)** 新しい URL は次の本番リリースで開く。リリース後に 200 を確かめて完了にする。それまで核の記事から分けた先へのリンクは 410
- **観測 (2026-12-25)** TRAFFIC-3D-01 / P1 12/26。麺類と子育てで答え→根拠表→地域の流れを検証し、遷移先の表・図・見出し・アンカーを保つ。既存の実験期間を照合し、記事分割によるPV増を目的にしない。

### [CONTENT-FOLLOWUP-01] 記事・図・計測に残る不具合 (第 4 波の実行で見つけた分)
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-14] [領域:サイト] [待ち:承認]

- **12/20 整理** 検査側の別年・順位・相関・内部リンク・図の年の誤検知、⑫の登録は対応済み。差し替えの要否を最新版に照らして再確認し、承認前に公開しない。旧版の図・係数、リンク残り2記事、重複整理、S1-02 の照合も含む。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [M] `blog-editor` population-declineの是正対象1件を原典と突合し是正キューに照合。
- **分割順** 記事を1本ずつ是正 → 誤検査を1型ずつ再現 → 図と計測は別担当へ。一度に1工程だけ進め、検証結果を同じIDに戻す。
- **残り (ブログの是正)**: population-decline-land-price-divergence の本文は、review.md (PASS・2026-09-05) が記録した SHA-256 と一致しない。blog-critic で審査し直し、review.md を更新する。是正キューの telework-gap-tokyo-6x は 2026-06-21 から in-progress のまま、contents/blog に原稿が無い。是正キューから外すか、原稿を書いて進めるかを決める。source.json が kind: derived で year を持たない図だけの記事は、図の年の古さの検出から漏れる。図の年を記録させるか、検出側で記事データの year を読むようにする。
- **残り (背景)**: 送り箱の 5 記事 (adult-sandals・avg-salary-police・bedding-group・dried-udon-soba・elderly-welfare-expenditure の各 prefecture-gap 系) には、git に記事固有の背景が無い。公開フラグを立てる前に、Codex で背景を作って git に置く。
- **残り (観測)**: 次の本番反映の後、週次 GA4 の nav-click-surfaces.csv から unlabeled × api の行が消えることを確かめる。正規化 snapshot の生成ログに「時刻を引き継いだ=」の行が出て、変わっていない分が送られていないことを確かめる。
- **完了条件**: 2・3 の対象記事を是正キューか該当カードで扱っている。境界商品の判断結果が台帳に反映されている。観測の 2 点が実測で確かめられている。
- **移した残り (2026-11-24・旧 PRODUCT-SALES-READINESS-01)**: Kindle S2-01 旧版のレビューで、ランキングの公開本文に誤りが見つかったまま残る (DID 可住地分母、死亡率と件数、従属人口指数と就労者、都道府県率の合算、単純平均と全国値、相関からの因果・算術の誤り)。原典で計算し直し、ランキングの解説の担当 (ranking-content-author) へ直しを渡す。
- **UI-FIX-BLOG-ARTICLE-20261011 から受けた 3 件 (2026-11-24・週次 UI の指摘の owner)**: ① 2050 年の Geo 記事の本文に出る運用用語「保存則」を読者向けの言葉にする ② child-height-regional-gap の図のデータの欠け ③ cc-estat-04-aging-heatmap の図の文字。どれも R2 の article.md の改稿と再公開が要る。
- energy-demand-stackedの調査紐付けはsurvey-curatorへ。境界商品の基準は反映済み。
- **統合対象** BLOG-SCATTER-LABEL-SIDE-01 KINDLE-K-S1-02-RESEARCH-CYCLE-01
- **観測 (2026-12-17)** BLOG-SCATTER-LABEL-SIDE-01 から: 散布図 213 枚のうち healthy-life-expectancy-male-female-gap の石川県と pachinko-shop-density-per-10k-vs-dependent-population-index の鹿児島県で、県名の角が隣の点の縁に触れる (読めるので優先度は低い)。次に散布図の型を触るときに、県名と点の間に 2px の余白を足して描き直す
- **観測 (2026-12-17)** KINDLE-K-S1-02-RESEARCH-CYCLE-01 から (本は進めないので、元のブログ記事との照合だけを引き継ぐ): S1-02 は食品の支出・購入数量と調査対象都市を元記事の本文・図まで照合する。次の冊で直す箇所: 03 高齢単身の分母・通勤流入と移住、04 介護必要数と不足数・化学工業と医薬品・相談窓口の時間、05 大学収容力と入学定員・保育利用率と希望充足率、06 財政指標の控除/平均期間・目的別と性質別、07 宿泊施設範囲/人泊と人数・国籍から嗜好の断定、08 供給契約と世帯普及率、09 産業出荷/利益/用水効率、10 火災地震合算/強度率の労働時間分母、11 行動者率/稼働率、12 有業者/雇用者。部分校訂だけで章全体を合格にしない。
- **観測 (2026-12-17)** 今日の時点で残るのは、公開記事の差し替えが要るもの (図の年を本文に書く 45 記事・行き止まりのリンク 2 記事・型から作っていない図)、身長の 2 記事を統合するかの判断、2050 年の Geo 記事の公開。どれも記事の上書きか公開なので承認が要る
- **変更 (2026-12-17)** 残りは公開中の記事の差し替え・統合・公開だけで、どれもオーナーの承認が要る。検査と生成の側の直しは済み
- **観測 (2026-12-17)** 公開中の鶏肉の記事の「7,300g以上」は 7,299.6g の丸めで正しくは以上でない。食の 3 品の記事の「西日本の県は熊本だけ」も要確認。どちらも差し替えのときに直す
- **観測 (2026-12-17)** #1355 の原因を全記事の図 979 件で探し、同じ食い違いがもう 1 件あった: 公開中の prefectural-debt-future-burden の図 data/burden-score-top-bottom は、見出しが「将来負担スコア 上位10・下位10」なのに、絵と source.json は地方債現在高の割合 (local-debt-current-ratio、2026-06-23 生成)。次: 本文の将来負担スコアの定義から図を作り直し、審査の後に公開の承認を取る。完了条件: 図・データ・source.json・本文の上位が一致する
- **観測 (2026-12-17)** 市区町村ランキング manufacturing-shipment-amount の解説と FAQ (R2 の ai-content.json) が、対象を「従業者4人以上の事業所」と書いている。2021 年以降の値は全事業所が対象。次: 解説と FAQ の該当の文だけを直し、R2 の上書きの承認を取る
- **観測 (2026-12-19)** 2026-12-19 週次監査 blog-remediation の chart-axes が 0 → 4。公開中の散布図 4 枚に source.json の axes が無い (fiscal-strength-vs-current-balance-municipal/fiscal-strength-vs-current-balance-scatter・manufacturing-strength-factory-size/workforce-productivity-scatter・vacant-houses-population-decline の population-vs-abandoned-vacancy-scatter と population-vs-rental-vacancy-scatter)。ほかに low-birthweight-rate-prefecture-gap の時系列の図 1 枚が指標の今の値と違う。直すには generate-article-charts で作り直して R2 の記事データを上書きする (承認が要る)。再現: npx tsx .claude/scripts/blog/audit-chart-axes.ts
- **観測 (2026-12-22)** 2026-12-22 図の年の更新 (refresh-chart-year) で見つけた穴: (1) 図の source.json の rankingKey が本文・alt の指標と違っても止まらない (中華そばの図が生うどん・そば、労働生産性の図が出荷額の総額。2本とも修正済み)。alt と label の照合を quality-gate に足す。(2) 取り直した値の unit が元の data の unit と違っても元の unit を残す (実収入が 80,398万円 と表示。修正済み)。rebuildChartData で unit の不一致を止める。(3) 本文に残る「[仮説]」「実データ」「data」と、書き手向けの制約文を gate が検出しない
- **観測 (2026-12-22)** 2026-12-22 本文の機械検査 STATS_TABLE_UNVERIFIED が、e-Gov の法令 URL の番号 (laws.e-gov.go.jp/law/333CO0000000189) の数字10桁を統計表 ID と取り違えて止める。geo-school-distance-children は法令へのリンクを外して回避した。URL の中の番号を対象から外す
- **観測 (2026-12-22)** 2026-12-22: 浸水の記事 geo-flood-zone-hospitals-schools の順位図が、県ごとに年度の違う浸水想定区域データをまとめて「2025年」と示す。本文では断り済み。図の年の表示を複数年度に対応させる。
- **観測 (2026-12-23)** 2026-12-23 地域の比較ページの残りのエラー表示を直した (本番反映済み: PR #1487・main 0bc920498・sync-snapshots only=page-components の run 51351961724)。古い番号の図は登録済みの指標へ付け替え、県内総生産と1人当たり県民所得は平成23年基準 (2006〜2018年度) と題に書いた。上下水道は軸の上限100を東京都の値が超えていた。財政の2枚は年を足した指標 (ops.retained) を引き当てから外していた。平均年収の数値カード4枚は指標キーを読めなかった。外した図は6枚: cmp-ict-internet・cmp-mining-sales・cmp-mining-net-value・cmp-mining-land-price・kpi-mining-land-price (指標が410か、いまの値が無い) と cmp-mining-industry-mix (生の表を読む経路が無い)。手元で17分野ともエラー表示0。番号が引けない図はテスト (fetch-estat-data-r2-compat.test.ts) で止まる。本番の確認 (12-23 23:12): 17分野とも200で、図のエラー表示は反映前の19件 (雇用10・経済4・鉱工業2・社会保障2・エネルギー1) から0件。HbA1cのページの注記 (78.5%・青森県56.4%・石川県88.1%) も表示を確認
- **観測 (2026-12-24)** 2026-12-24。記事 avg-height-high-school-2nd-male・home-ownership-rate-ranking・treatment-rate-hypertension-outpatient-prefecture-gap に根拠の無い原因の説明がある。次の指標候補は個人企業の後継者・中学校の完全給食率・農地集積率。問い 118 件のうち新しい記事 57 件は topic-queue に登録しただけで未執筆
- **観測 (2026-12-25)** ブログの共有用画像 (ogp.png) で、題の折り返しの行頭に「、」が来る。day-time-population-ratio-vs-penal-code-offenses-recognized と general-hospital-avg-length-of-stay-vs-general-hospital-bed の2枚で確認。折り返しに行頭禁則が無い。
- **観測 (2026-12-25)** 共有用画像の行頭の読点を直した (LinkCardOgp の折り返しを break-word に。テストは link-card-preview.test.ts)。公開中の題で測ると、行頭の崩れはブログ 117 本・ランキング 124 件、数字の途中の改行など折り返しが変わるのはブログ 67 本・ランキング 77 件。残りは画像の作り直し。main へ出してから generate-ogp-images (blog・external_only) を流す。先に作り直すと、main の古い描画で動く土曜の週次修復が元へ戻す。部品の変更で全種類が作り直しの対象になるが、折り返しの変わらない画像は同じバイトになる (灯油の記事で確認)。
- **観測 (2026-12-25)** TRAFFIC-3D-01 A2: 図の題と描いた指標が食い違う公開記事が8本あり、差し替え稿を用意した (7ab9514993)。公開前の検査はこの食い違いを止めない。図の設定の指標キーと題・本文の指標名を照合する検査を quality-gate に足す。県の単純平均を「全国平均」と書く誤りも検査に掛からず、occupation-income-gap-pilot-vs-careworker・truck-driver-2024-crisis・working-hours-overtime-gap に残る。truck-driver-2024-crisis は図の元データが無く値を確かめられない。証拠 data/reviews/analyses/2026-12-25-article-audit.md
- **観測 (2026-12-25)** 公開中の junior-high-school-students-count-prefecture-gap は、中学生の出生年の説明が誤っている (12〜15 年ほど前に生まれた 3 学年分が正しい)。直した稿を contents/blog に非公開で用意した。公開の上書きはオーナーの承認待ち
- **観測 (2026-12-25)** 2026-12-25 差し替え稿の審査で見つけた検査の不足: (1) quality-gate の VALUE_MISMATCH が、県内の構成比や人口千人当たりの値を別の指標と突き合わせて誤検知する (foreign-residents 3件・junior-high-school-students-count 6件) (2) 法令の URL の末尾を統計表 ID と読んで blocker にする (3) 図の代わりの文と実物の食い違い、全病床と一般病床の取り違えは機械で見ていない (4) blog-critic.md は前回の指摘が未解消なら REVISE、critic-review-protocol.md は BLOCK がなければ PASS で、MAJOR の扱いが違う
- **観測 (2026-12-25)** 2026-12-25 記事の是正で見つけた道具の不足: (1) 図の画像内の出典が、年ごとの補完元 (supplementalSources) を反映しない。food-price-regional-2026 と高齢単身世帯の 2025 年の値が「社会・人口統計体系」と出る (2) quality-gate の CORRELATION_MISMATCH が、図とは別の指標の相関を書いた文にも出る (nursing-care-shortage-2040・prefectural-debt-future-burden・small-business-dominance-map・chinese-noodles・energy・general-bed) (3) 散布図の型に、中央値や区分の境界線を引く設定が無い (annual-precipitation-rainy-season-gap)
- **観測 (2026-12-25)** 2026-12-25 5 月から止まっていた記事構造の検査 (data/blog/structure-audit.json) を公開中 1,049 本で作り直した。違反は 64 本で、多くは案内の囲みの連続。直しは fix-source-link-placement.mjs (決定的) で、R2 の反映は承認後。chart-audit.json は 9/5 のまま (図の SVG 全件が要る。作り直しは audit-chart-quality.mjs)
- **観測 (2026-12-25)** 共有用画像の折り返しの修正を本番へ反映 (PR #1500) し、ブログ全 1,045 本の画像を作り直した (run 51716965950・51717490447・51719821397・51722394952)。61 本で、公開中の画像と新しい描き方の画像の一致を確認。残り: (1) household-spending-before-after-inflation は題が 6 行になり上の帯に触れる。link-card-copy.ts に短い見出しを足す (全種類の画像が作り直しの対象になるので、次に部品を変えるときにまとめる)。(2) ランキングの画像は週次の自動修復で 500 件ずつ入れ替わる。
- **観測 (2026-12-25)** 折り返しの変わるランキングの共有用画像 188 件を作り直した (run 51724371137・51724777254・51725209539・51725503267)。公開中 5,253 件の実際の題で測ると、行頭・行末の崩れは 160 件、数字の途中の改行などは 28 件 (前の 124 件・77 件は内部の指標名で数えた値)。188 件とも生成記録と公開画像の SHA が一致。残りのランキングは折り返しが変わらないので急がない。別の不具合: 同梱の Noto Sans JP に ₂ の字形が無く、CO₂ の題が四角に化ける。ランキング 6 件 (regional-*co2-emissions-estimate) とブログ 3 件 (food-manufacturing-establishments-vs-regional-transport-co2・manufacturing-shipment-amount-vs-regional-industry-co2・regional-co2-emissions-estimate-prefecture-gap)。直すには描く前に ₂ を 2 に置き換えて main へ出し、9 件だけ作り直す。household-spending-before-after-inflation の短い見出しも同じ変更にまとめる。
- **観測 (2026-12-25)** CO₂ の文字化け (画像の中だけ下付き数字を普通の数字に) と、household-spending-before-after-inflation の短い見出しを develop に入れ、10 枚を手元で描いて確認した。本番は未反映。次のリリースの後に generate-ogp-images を 2 回流す: type=blog external_only=true slugs=food-manufacturing-establishments-vs-regional-transport-co2,manufacturing-shipment-amount-vs-regional-industry-co2,regional-co2-emissions-estimate-prefecture-gap,household-spending-before-after-inflation と、type=ranking ranking_keys=regional-co2-emissions-estimate,regional-household-co2-emissions-estimate,regional-industry-co2-emissions-estimate,regional-transport-co2-emissions-estimate,regional-business-co2-emissions-estimate,regional-waste-co2-emissions-estimate (どちらも apply=true)。リリース前に流しても直らない。
- **観測 (2026-12-25)** 2026-12-25 quality-gate の VALUE_MISMATCH と CORRELATION_MISMATCH の誤検知を、さらに 5 本 (nursing・debt・road・it・heating) で確認。図に無い相関と、単位の違う値 (万人と人口千人当たり) を別の図と照合している
- **観測 (2026-12-25)** 共有用画像の不具合は完了。PR #1501 を本番へ反映し、CO₂ の 9 枚と household-spending-before-after-inflation を作り直した (run 51733717505・51734126178)。公開中の 10 枚を目で確かめ、文字化けもはみ出しも無い。
- **観測 (2026-12-25)** 2026-12-25 政令指定都市の「他市区町村への通勤者数」(commuters-to-other-municipalities、社会・人口統計体系 F2705) が、地域ページの通勤の流れ (app/city-flow) と 20 市すべてで合わない。横浜市は 1,080,277 人と 621,078 人。[仮説] 前者は市内の別の区への通勤を含む。検証: 国勢調査 0003454524 の横浜市の区どうしの就業者数を足し、差の 459,199 人と一致するか見る。一致したら指標の note に範囲を書く
- **観測 (2026-12-25)** 2026-12-25 図の共通描画で、横軸の「1月〜12月」の月の字が落ちて「1〜12」になる (accommodation-peak-month-by-prefecture の図で観測)
- **観測 (2026-12-25)** 2026-12-25 都道府県の財政力指数 (fiscal-strength-index-prefecture) は小数 5 桁で表示され、図も 5 桁になる。桁を減らすかは市区町村側と表示をそろえて決める
- **観測 (2026-12-25)** 2026-12-25 2023・2024 年度の財政指標の図のデータを fetch-ranking-data-r2.mjs で取り直すと、出典が総務省の決算カードでなく社会・人口統計体系になる。指標定義の years ごとの source を読ませる。今の記事 3 本 (local-government-debt-burden・fiscal-self-reliance-gap・local-finance-theme-overview) は図のデータの source を手で直した
- **観測 (2026-12-25)** 2026-12-25 agricultural-employment-population の値は 2015-02-01 現在 (2014 年度) だが、暦年の指標として「2014年」と表示される
- **観測 (2026-12-25)** 2026-12-25 article-factual-check.mjs は地図の図 (*-map.json) の順位を索引せず、地図の指標の順位を本文に書くと別の指標と照らして RANK_MISMATCH になる (food-consumption-prefecture-battle)
- **観測 (2026-12-25)** 2026-12-25 household-ratio-main-earner-employee-commute-90min の単位「普通世帯千世帯対」が%と読み違えられ、記事が 10 倍の値を載せた。表示の単位を見直す。同じ指標の埼玉県の時系列は 1993 年 68.2・1998 年 116.2・2003 年 88.4・2008 年 48.6・2018 年 38 と大きく動くので、推移に使う前に原典で確かめる
- **観測 (2026-12-25)** 2026-12-25 順位の図は、表示する値から順位を付ける。値を丸めて持たせた図は、丸めて同じになった県が同順位になり、本文の順位と食い違う (semiconductor-electronics-regional-map の大阪府と静岡県)。図のデータは丸める前の値で持たせる。あわせて data/metrics/manufacturing-shipment-amount.ts の「2021年以降は全事業所」は、個人経営を除く点と合わない
- **観測 (2026-12-25)** 2026-12-25 妻の平均初婚年齢 (average-age-of-first-marriage-wife) は 2023 年で止まっている。厚生労働省は 2024 年と 2025 年の都道府県別の値を公表しているので、取り込みを検討する
- **観測 (2026-12-25)** 2026-12-25 品質ゲートは、県を除いて計算した相関係数を散布図全体の値と照らして CORRELATION_MISMATCH を出す (出生率の記事で 3 件の誤検知)。図のデータを先に 2 桁へ丸めると、描画の丸めと重なって値がずれる (高知県 0.6487 が 0.7 と表示)
- **観測 (2026-12-26)** 2026-12-26 TRAFFIC-3D-01 から引き継ぎ: 単位「普通世帯千世帯対」を%と取り違える誤りは、読めた公開記事 1,070 本では long-commute-telework-potential だけだった (訂正済み)。読めなかった 20 本は未確認。R2 の article.md を読み直し、同じ単位の指標を%と書いていないかを見る

### [CI-TOOLING-FOLLOWUP-04] CI の run の無駄と名前のずれ (2026-11-22 の全体の洗い出しで見つけた分)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:サイト] [待ち:判断]

- **12/20 整理** CodeQL の起動重複・起動条件の整合、estat 検査、依存検査、復旧手順の同期、アフィリエイトの週次停止は処理済み。残る事項は以下。
- もしも・afb の認証失効の扱いを決める。投稿用の固定パスは再開前に共通ディレクトリで解決する。preview-theme-release の #77 は状態を確認し、判断を残す。
- ビルド時間・見本画像・監査の所要時間を次の CI で比較。差分更新と定期全件処理、Next キャッシュの是非、main 先行の検査と毎朝ブラウザが開く事象を確認する。過去の worktree や失敗をそのまま再実行しない。
- CI の修正後、該当の run と PR の必須チェックが緑であることを確認。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [S] `devops-runner` 不要な起動1例でイベントと条件式の差を特定。
- **索引の作り直し**: `blog-auto-publish.yml` は 1 run で 515 秒 (18.9 分の 27%)。11-09 は 7 時間で 8 run。差分だけ更新できるかを索引の作り方で確かめ、できなければ同時期の push を 1 回にまとめる。
- **完了条件**: 3 項目それぞれに、直した結果か残す理由が書いてある。
- **変更 (2026-12-17)** 直せる項目は終わった。残りは、ブログの索引 (1 回 515 秒) を公開した記事の分だけ更新するかの決定だけ。差分だけにすると、記事の外で変わった値 (指標の最新年など) が次の全件更新まで索引に載らない。推奨は、公開のたびは差分、日に 1 回だけ全件
- **観測 (2026-12-18)** 2026-12-18: CodeQL の #80 と #104 を直した (終了タグの空白と、入れ子のタグの取りこぼし。テスト 19 件通過)。指摘が閉じるのは main に入って解析が走った後。残りは #77 (preview-theme-release.mjs の fetch) の扱いだけ
- **観測 (2026-12-18)** 2026-12-18: ③ の旧ユーザー名の固定パスは投稿スクリプト 4 本のほかに、A8 の提携確認 (scout-asp の a8-browser.ts・login.mjs、packages/ops/src/ads/lib/asp-browser-base.mjs) と note の公開の sh 5 本にもある (git grep -n minamidaisuke)。この Mac mini では /Users/minamidaisuke が /Users/mini への symlink なので今は動く。別の Mac や symlink を消したときに専用プロファイルを見失うので、投稿の再開か Mac の移行の前に、main checkout を git の共通ディレクトリから求める形へまとめて直す
- **観測 (2026-12-18)** 2026-12-18 棚卸しの所見: (1) develop の検査 (develop-quality-gate.yml) は contract-steps.mjs で PR の contract-tests job だけを写し、static-gates の Ops Package Tests・test job の recipe.ts カバレッジ・build job は develop に無い。今日 PR で 4 回落ちた原因の構造。contract-steps.mjs の対象 job を複数にする (2) 値の取り込みの起動が 1 回落ちると拾う定期実行が無い (data-refresh.yml の schedule は 2026-11-05 から停止)。configHash が R2 と違う指標を週次で自動選択で起動する見張りを足すか、schedule を再開する (3) SKILL の primary_agent とエージェントの担当表の一致を見る検査が無い (expand-indicators は data-ingester を名乗るが担当表に無い)
- **観測 (2026-12-19)** 2026-12-19 オーナー決定: 上限を超えた 2 ファイル (related-articles.csv W50・color-policies/policies.json) を repo-hygiene-baseline に足してリリースを通す。恒久の直し (色の方針の分割か R2 への移動、関連記事の計測の集計) が済んだら一覧から外す。週次の csv は週ごとに別のパスになるので、W51 でも同じ指摘が出る見込み
- **観測 (2026-12-19)** 2026-12-19 PR #1406: 先頭が [skip ci] の記録コミット (0745d719b) のとき、pr-skip-ci-head-guard は pr-quality-check を workflow_dispatch で起動した (run 50437934187)。ただし workflow_dispatch の run が同じ SHA に Code Quality Check の成功を 2 本付けても (check run 155634239250・155639651810)、PR は BLOCKED のままで gh pr merge が通らなかった。branch protection の必須は contexts ["Code Quality Check"]・app_id 15368、strict false、レビュー必須なし。12-18 の #1392・12-19 の #1395 も、マージできたのは pull_request で起動した run が通ったあとだった。guard の冒頭の「起動した run は…手で push し直さなくてもマージできる」は実 CI では成り立っていない。再現: gh api repos/uruhayato373/stats47/pulls/1406 -q .mergeable_state。別件: 手動の dispatch を重ねると同じ concurrency の枠で先の run が打ち切られる (12-19 に私が 1 回起こした)
- **観測 (2026-12-19)** 2026-12-19 ISR の保存版を消しても旧版が残る: purge-cdn.yml に isr_routes を足し (d1a5c7358)、県のランキング 2 ページの R2 の保存版を消した (run 50465815966・削除 2・失敗 0)。31 分後に Workers Cache を消し直しても (2 回目の run) 2 ページは x-nextjs-cache: HIT のまま「最新 2022年度」。@opennextjs/cloudflare 1.20.19 の regional-cache.js の putToCache は long-lived の控えの寿命を entry.value.revalidate (ランキングは 86400 秒) にし、控えに当たると store から読み直して控えを更新するだけで、store に無いときは控えを残す。purge-cdn.yml と open-next.config.ts の注記「控えは最大 30 分」は revalidate を持つページには当たらない。即時に出すにはデプロイで buildId を変えるしかない。直す候補: ① 注記の訂正 ② defaultLongLivedTtlSec ではなく revalidate が効くことを踏まえ、データの作り直しの後の反映をデプロイか revalidate の短縮に寄せるかを決める
- **観測 (2026-12-20)** 2026-12-20 子エージェントの worktree で: metrics:regen-derived の最後の分析パックの段が e-Stat の STATUS=100 (appId が無い) で止まる。新しい worktree には apps/web・apps/admin の node_modules が無く、全体の type-check が環境の理由で落ちる。worktree で動かす子エージェントには、この 2 段を手元の作業ツリーで回す前提を brief に書く
- **観測 (2026-12-20)** 2026-12-20 worktree で apps/web の tsc が TS2688 で落ちる原因: apps/web/tsconfig.json の typeRoots が ../../node_modules/@types 固定で、.claude/worktrees/* の入れ子では親の node_modules を辿れない (再現: worktree 内で cd apps/web && npx tsc --noEmit)
- **観測 (2026-12-20)** 2026-12-20 PR #1454 のデプロイ run 50580305785 は本番の経路の確認だけが落ちた (1/32: トップ / が前のビルドのスクリプト 2287-*.js などを 404 で参照 = stale asset)。デプロイ後 約 10 分で再確認すると 30 本とも 200 で、Cloudflare の写しが入れ替わる前に確かめた一時の失敗だった。確認の前の待ち (sleep 5) が短い可能性。2026-12-23 PR #1487 のデプロイ run 51347285491 でも同じ (1/33: /ranking が webpack-e1d2102e5e02ab76.js を 404 で参照)。配置は成功し、約4分後の日本からの取得は正常。purge-cdn の urls で2回消し、Post-Deploy Smoke run 51352239060 は79項目合格。この確認が落ちると、後ろの Sitemap の検査・変えた指標の取り込み・ISR の掃除・反映後の自動テストが飛ぶ (今回は手で補い、取り込みの対象は0件)。次: 参照ファイルの404だけのときは、写しを消して確かめ直してから判定する
- **観測 (2026-12-22)** 2026-12-22 blog-auto-publish の main の run 50433982796 (12-19) が失敗。原因は未確認
- **観測 (2026-12-22)** 本体の clone で git config core.hooksPath が空で、.husky/pre-commit が動かない (feature/stats47-data-expansion の commit 7db8f8c55 と eb4f8450e は無検査で通り、preflight:pr を手で実行した)。確かめ方: git config --get core.hooksPath。設定は変えていない
- **観測 (2026-12-23)** ingest-new-metrics を 50 件ずつ回すと、各回の public-data-contract 点検が、まだ取り込んでいない残りの指標を欠落と数えて赤になる。12/22 は 14 回中 13 回が赤 (取り込みの失敗は 0 件)、sync-ranking-keys も飛び、全体も失敗で終わって Issue #1479 が立った。点検の対象を取り込み済みの指標に絞るか、最後の回だけで判定する
- **観測 (2026-12-23)** 2026-12-23 ingest-new-metrics/data-refresh の複数束取り込みで、全体の公開データ契約監査(data-refresh.yml:555)が後続束の未公開キーに当たり前半束を赤にする。12-22 に Data Refresh 13件失敗。監査を REFRESH_METRIC の範囲に絞るか最終束だけで回す。#1479 は最終run成功後も残る(storedByFailedRunを再判定して自動で閉じる)
- **観測 (2026-12-24)** 2026-12-24。core.hooksPath が未設定の環境では pre-commit が動かない。metrics:regen-derived が商品の data/products/landing-evidence を書き換える。model-usage:collect は worktree から実行すると記録を 0 本と数える
- **観測 (2026-12-24)** 12/24 本体の node_modules/node_modules が自分自身を指すリンクになっている (12/21 から)。node_modules を複製した worktree では React が二重に読まれ、web のテストが 90 件落ちた。リンクを外すと通る
- **観測 (2026-12-24)** 12/24 指標の追加作業で2件観測。(1) npm run metrics:regen-derived が最後の段 products:analysis:build で e-Stat の認証失敗 (STATUS=100) になり終了コード1で止まる (前の段は実行済み。worktree city-profile で観測、原因は未確認)。(2) build:estat-availability -- --table で一部の表だけ更新しても data/estat/availability/LATEST.md の集計が全体で変わる (対象2402件から5447件、台帳なし・取得失敗などが66件から3136件)。LATEST.md と diff.json は元に戻した
- **観測 (2026-12-24)** 12/24 metrics:regen-derived は content:sync がテーマの型の生成より先に走るため、テーマの定義を変えた回は content:check が古いと言って落ちる。metrics:build-index と content:sync をやり直すと解消する
- **観測 (2026-12-24)** 12/24 デプロイ後の自動取り込み (plan-metric-ingest.mjs) が、単引用符で書いた external の指標 73 件を除外できていなかったのを直した (run 51484233888 の失敗)。定義を別ファイルから読む 3 件 (agricultural-output・healthy-life-expectancy-male/female) は文字の照合では判定できず残る。また、手動の dispatch は r2-write で待っている run を取り消す (r2-isr-gc の 51484243366 を取り消したので手で流し直した)
- **観測 (2026-12-25)** 2026-12-25 解説の公開 (publish-ai-content.yml) は ISR の保存版を消さず、201 件の公開で一部のページが旧い解説のまま残った。ISR の消去は足した。ブログと同じ 31 分後の 2 回目の消去は actions: write の追加が要るので入れていない (権限の変更はオーナーの判断)
- **観測 (2026-12-25)** 2026-12-25 公開前の新しい記事の URL を開くと、410 が s-maxage=604800 で Cloudflare に 7 日残る。main のデプロイの後に、新しく一覧に載った記事の URL を CDN から消す手順が要る
- **観測 (2026-12-26)** 2026-12-26 週次レビューの振り分け先になっている improvements の行は、判定を終えて削除すると DG084 が error になる。完了を実行台帳に記録してから消す手順が improvement-triage に無い。KAKEI-REFLECT-EFFECT-01 (期日 2027-01-16) が要る 20 URL 指定の最終クロール日も、週次の url-inspection が集計しか残さないので取れない
- **観測 (2026-12-26)** 2026-12-26 上限を超えた W50 の related-articles.csv は分冊にして例外から外した (METRICS-SNAPSHOT-SIZE-01)。残る恒久の直しは color-policies/policies.json。別件: develop の Visualization Render Golden が checkout だけで 10 分の制限を使い切り取り消しになった (run 51853555714・再実行で合格)
- **観測 (2026-12-26)** 2026-12-26 seo-keyword-cycle-daily.yml の run 51874305505 が失敗。AI の提案の method と、実際に変えた項目が食い違い、packages/ops/src/search-growth/keyword-review.mjs:47 の検査が公開前に止めた (サイトへの変更なし)。直前の5回は成功4・skip1。次も同じ理由で落ちたら、json-schema で method と property の対応を縛るか、1回だけ再提案させる

### [PRODUCT-PACK-CONTENT-MISMATCH-01] データパックの目的文・出品文・見本画像が中身と食い違っている
タグ: [収益化] [種類:不具合] [実行:対話] [起票:2026-10-12] [領域:商品] [待ち:ログイン]

- **担当工程** [S] `data-pack-manager` 1商品で目的文と見本の列を納品ファイルに照合。
- **済み (2026-11-14・`b76197bfe`)**: SOURCES.csv の調査名欄は調査マスタの名前で書き、指標名と表名を入れない。
- **残り (承認)**: 今の販売 ZIP (v4、P-14 は v5) は旧 LICENSE (P-06 は教育機関、P-07 は本人のみ) と旧 SOURCES のまま。新しい版を生成して private R2 に保全し、note の添付を差し替えるか (note への外部変更・添付の upload は 1 日 10 回まで) をオーナーが決める。
- **残り**: 公開 note の有料本文の許諾範囲と P-11 の画像の説明が、実物 (1 法人ライセンス・地図の独立画像は各 1 枚) と合うかを読んで確かめる。Mac 版と Windows 版の Office での実機確認 (この Mac には Office が無い。P-14 v5 は owner-pending)。算出指標の行の URL は最初の親指標の URL のままで、親が 2 つある行は URL 欄に 1 つしか出ない。
- **完了条件**: 販売中の添付の SOURCES・LICENSE が今の生成と一致し、note の本文の許諾範囲が 1 法人と書かれ、全パックの Office 実機確認 (Windows と Mac) が記録されている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: パック 13 本の差し替えと同時に直せる
- **観測 (2026-12-21)** 2026-12-21 実行計画は MUNI の主な購入者を「受託調査の担当者が顧客へ出す資料」と置くが、MUNI の licenseId=single-corporate は clientWork:false (data/products/packs/licenses.json)。用途の文言・LP・noteの利用範囲を照合するまで受託用途を訴求しない (非公開原稿は社内資料の用途に限定)
- **観測 (2026-12-22)** 2026-12-22 照合: 販売中 13 件の data.csv は、今の収録データにある指標では全県の値が一致。SOURCES は調査名・URL・加工式・注意事項が古い行があり、v5-20261222-boundary-r2 で直した (今の収録データに無い指標の行は販売中のまま: P-12 789 行・P-14 832 行ほか。うち調査名が指標名のままなのは「指定難病受給者証所持者数」「コンビニエンスストア販売額」の 2 種類)。許諾範囲は、P-06 (教育機関内に限定) と P-07 (購入者本人のみ) が添付・PDF・note 本文 (無料部分と有料部分の 2 か所ずつ) とも旧いまま。候補の添付は 1 法人に直したので、差し替えと同時に note 本文 2 本も直す (公開・ログインが要る)。P-11 は台帳どおりクライアントワーク可で本文も一致。画像の説明 (PNG と SVG が各 1 点・Excel なし) も実物と一致。MUNI は本文・LP・非公開原稿に受託用途の記述なし。有料部分は保存原稿で確かめ、公開中の有料部分は未確認。QGIS 4.4 (画面を使わない実行) で MUNI の候補を開き、秘匿 57 自治体の値が文字の NaN になり泊村が最も濃く塗られる不具合を見つけて直した (candidate-20261221T2222Z。結合 1,662 件・値なし 57 件)。販売中の版の CSV は空欄で正しい。同梱の境界 (販売中も同じ) は 19 自治体の図形に自己交差があり、描画と結合はできるがディゾルブなどの処理は未確認。Excel・PowerPoint は未確認
- **観測 (2026-12-22)** 2026-12-22 オーナー承認 (会話で「同じ日に直す」): P-06 と P-07 の note 本文の許諾範囲を、添付の差し替えと同じ日に「1 法人」へ直す。添付の差し替え自体は PowerPoint の実機確認のあとに別に承認を取る。直すのは 2 本とも 2 か所 (無料部分と有料部分)。無料部分: P-06「授業・配布範囲を教育機関内に限定」・P-07「購入者本人のみ利用可」→「- 利用範囲は「購入した 1 法人内での業務利用可」です（LICENSE-ja.txt）。」。有料部分: →「- ライセンスは「1 法人ライセンス」、利用範囲は「購入した 1 法人内での業務利用可」です。色・数値・レイアウトの改変は可能です。」。ほかの文・価格・有料の境目は変えない。順番は、添付を替えてから本文を直し、保存原稿も同じ文にして R2 へ保存し、公開中の無料部分を読み直して確かめる。記事: P-06 n9f0be14ecc0c・P-07 n323af74c09cc

### [NOTE-READINESS-20261024] note記事台帳の未公開レコード60件を整理する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-24] [領域:チャネル] [待ち:承認]

- **担当工程** [S] `note-manager` 承認後に未公開レコード1件を公開台帳と突合し残す理由を判定。
- **2026-12-04 前提の変更**: 「販売 54 件」は 2026-12-04 に削除した有料の下書きで、対象から外れた。

- **現在地**: 10/25、427公開・62未公開。元100下書きから25件公開・13件統合済み。証拠は `data/note/evidence/note-draft-publication-audit-20261024.json`。
- **方針 (10/24 の指示)**: 全件の公開を優先し、詳細な品質確認は後追い。実機未確認の記事は未確認と明示して公開する。P-01〜P-12 と P-14 の有料パックと Geo 検査キットは、ZIP・採用カバーを private R2 で照合して公開済み。QGIS 実機検証は後追い。
- **残件**: 販売54件（納品物未作成）、本文未作成6件、統計値未入力2件。現行パック証拠は `data/products/note-pack-regeneration-2026-10-24.json`。地図資料サービスは受付休止中。
- **カバー配信照合の残り**: P-03/P-04/P-08/P-09はnote上で公開済みだが画素差ゲートを僅かに超過しており、管理画面では反映待ちとして残す。値と理由は記事別監査の `publishedEvidence.coverPixelVerification`。公開画像と採用画像の目視差を確認し、必要ならカバーのみ再適用して再照合する。
- **公開後の図**: 人口密度の既存記事は本文一致で統合。未掲載の地図・上位図、欠けた箱ひげ図は既存記事に追補する。
- **停止条件**: 投稿先がstats47でない、本文・価格・有料境界・約束した添付物が存在しない、同題の公開記事がある場合は投稿しない。未確認操作は記事に明示する。
- **完了条件**: 残件を公開・配信照合するか、同題の既存公開記事へ統合し、未公開台帳を0件にする。作業コピーはR2照合後に削除する。

### [DATA-WAGE-TEACHER-COVERAGE-01] 賃金構造基本統計の教員年収ランキングが教員全体の約 5% しか映していないことをページに示すか、公開をやめるかを決める
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-08] [領域:サイト] [待ち:承認]

- **担当工程** [S] `data-ingester` 未確認の教員1区分で推計人数と母数の対象を照合。
- **検索対象** /ranking/school-teacher-annual-income
- **済み (2026-11-14・`a7be3eaaa`)**: オーナー決定 (2026-11-14: 公開は続け、推計の人数と注記を出す。)
- **観測 (2026-11-14)**: CI の作り直し (run 43583339428) は成功したが、手動起動の data-refresh は **main** の定義で動く (`ref: ... || 'main'`) ため、推計の人数の無い旧い定義で作り直されただけだった (値は不変)。 (参照: 0003445758)
- **残り (承認済み・2026-11-14 オーナー「賃金の再取得は進めて」)**: CI でこの 40 指標を取り直し (page-data-batch)、ranking-values・ranking-items を作り直して、人数を取る経路を実データで初めて動かす。観測値 `app/stats` の上書きなので R2 の正本の更新にあたる (`todo-standards.md` §7)。宣言が configHash に効くので、40 指標は再取得の対象になっている。
- **残り**: 再取得した sampleCount から職種別の推計人数を集計し、国勢調査の職業別就業者数 (年と出典をそろえる) との比を表にする。比を見て、職種ごとの扱いをオーナーが決める。本番のランキングページの注記は、R2 の item.json が古いので旧文のまま (再生成の後に新しい注記と人数が出る)。
- **停止条件**: 推計人数が小さいことだけを理由に、他の職種の指標を一括で非公開にしない (職種ごとに比を見てから決める)。
- **完了条件**: 40 指標の比の表がそろい、本番のランキングページに推計の人数と参考値が出ている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 11-14 オーナー「賃金の再取得は進めて」
- **2026-11-30 の確認**: sampleCount を持つ 40 指標のうち 39 件は 11-23 に取り直し済み (公開 R2 の values.json に sampleCount あり)。残る nurse-salary は RANKING-INTEGRITY-VIOLATIONS-1124-01 と同じ data-refresh の 1 回で取り直す (11-30 に起動)
- **観測 (2026-12-16)** 2026-12-16: 40 指標の比の表を作った。2020 年どうしで、賃金構造基本統計の推計労働者数 (公開 R2 の values.json の sampleCount の県計) を、令和2年国勢調査 抽出詳細集計 表10 (statsDataId 0003464348・全国・男女総数) の職業小分類の人数で割った。左が対「正規の職員・従業員」、右が対「雇用者」(%): 小中学校教員 5/4、大工 12/10、システムコンサルタント・設計者 33/31、高等学校教員 33/27、保健師 39/30、歯科衛生士 41/25、航空機操縦士 51/50、歯科医師 52/39、清掃・廃棄物処理 54/13、バス・タクシー・営業用大型貨物の運転者 60/47、薬剤師 63/45、医師 68/59、デザイナー 68/57、電気工事 70/65、保育士 72/43、自動車整備 80/73、大学教授・准教授 80/67、訪問介護 88/30、理容・美容師 90/60、飲食物調理 93/29、助産師 95/75、看護師・准看護師 99/76、警備員 101/59、理学療法士等 112/103、栄養士 116/96、販売店員 135/45、介護職員 146/91、公認会計士・税理士 152/148、ソフトウェア作成者 163/148、幼稚園教員・保育教諭 164/118、看護助手 173/94、研究者 185/161、建築技術者 231/213、管理的職業 1109/1092。対応する職業が無いのはケアマネージャー。運転者 3 種・大学教授と准教授・看護師と准看護師は国勢調査の区分に合わせて足した。100% を超える職種は職業の範囲が両調査で違う (管理職は国勢調査の雇用者に役員が入らない)。推奨: 40 指標とも公開を続け、教員と同じ「全体のうち何 % か」の一文を、正規比が 2 割未満の大工にだけ足す。理容・美容師は推計人数が 2020 年 11.4 万人から 2023 年 3.7 万人へ減っており、年の推移を読む注意が要る。
- **変更 (2026-12-16)** 比の表と本番の人数表示はそろった。大工にだけ「全体の約何%か」の一文を足し、40 指標とも公開を続けてよいかをオーナーが決める

### [LIVABLE-COMPOSITE-CHART-DATA-01] 住みやすい県ランキングの総合スコアの図に、1 人当たり県民所得のデータが紐づいている
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-20] [領域:サイト] [待ち:承認]

- **担当工程** [S] `chart-author` 総合スコア図1点の系列と出力値を元表と突合。
- **検索対象** /blog/livable-prefecture-composite-ranking
- **済み (2026-11-15)**: 本番反映 (#1275) の後、本番の記事で 1〜3 位 (福井 79.9・富山 77.4・島根 72.0) を Googlebot UA で確認した。
- **事象 (2026-10-20 実測)**: `/blog/livable-prefecture-composite-ranking` の図 `data/composite-ranking` は本文では 8 指標の総合スコアを示すのに、R2 の `composite-ranking.json` と `.source.json` は `per-capita-kenmin-shotoku-h27` (1 人当たり県民所得) を指していた。
- **済 (2026-10-23)**: 図を 8 指標の総合スコア (R2 values から再計算・`kind: calculated`) に作り直し、図・data・source.json・本文の 1〜3 位 (福井 79.9・富山 77.4・島根 72.0) を一致させた。quality-gate pass・critic PASS で R2 へ公開済み (記事固有の背景も作成)。
- **残り**: ① 本番への反映はデプロイ待ち (改稿は prerender なので R2 だけでは出ない)。反映後に本番で 1〜3 位を確かめる ② 旧 `radar-comparison.*` は `top3-radar.*` に改名したので R2 に古い 2 ファイルが残る (削除は承認を得て) ③ **決めること**: 「治安」軸の `violent-crime-per-100k` は名前と違って値が粗暴犯の実数 (人口で割っていない)。軸名を「粗暴犯の少なさ」に直し感度分析 (上位 3 県は不変) を本文に足したが、人口当たりに替えるかは未決 (替えると title・seoTitle の 79.9 点が変わる)。指標の名前と値の食い違い自体も直す必要がある。
- **完了条件**: 図・data json・source.json・本文の 1 位〜3 位が一致し、`quality-gate.mjs` が pass。title 変更 (`SEO-CTR-CANDIDATES-01` の候補) とは別に直す。
- **2026-11-30 オーナー判断 (判断表)**: 替える。理由: 値が人口で割っていない実数
- **観測 (2026-12-16)** 2026-12-16: 治安の軸を人口10万人当たり (粗暴犯認知件数 ÷ 総人口・2023 年) に替え、47 県を計算し直した。1 位 福井 75.0 (旧 79.9)・2 位 富山 72.6・3 位 島根 71.2、東京 39 位、最下位 大阪は不変。題・説明・本文・図 2 枚・source.json を合わせ、送り箱 contents/blog/livable-prefecture-composite-ranking (published: false) に置いた。審査 PASS・blocker 0 (審査役が 376 個の点数を再計算して一致)。審査の MINOR はその後に反映した。粗暴犯のリンクは ?norm=per_population で率の表示になることを確認。残り: 再公開の承認、ランキングキー violent-crime-per-100k の名前が件数の値と食い違うこと (キーは URL なので変えると転送が要る)。
- **変更 (2026-12-16)** 差し替え稿ができた。公開してよいかをオーナーが決める

### [MANUFACTURING-ZONE-CHART-LINEAGE-01] 製造業の記事の工業地帯の図に元データが無く、京浜工業地帯の 57.7 兆円が公開値から再現できない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-20] [領域:サイト] [待ち:承認]

- **担当工程** [S] `chart-author` 京浜の数値1点を元の地域範囲と照合し再現不能なら停止。
- **検索対象** /blog/automotive-industry-transformation-map
- **2026-11-30 の棚卸し**: 次の 1 段: estat-muni-industry.yml が R2 に書くかを読む

- **済み (2026-11-14・`c06ffefdd`)**: オーナー決定どおり、副題を「総額王者・愛知58兆円 vs 1人あたり王者・大分」にし、要約図の「効率」を「1人あたり」に直した。 (参照: `fc9ad2b3e`)
- **残り (オーナー決定: CI で取り直して戻す)**: 産業構成比の積み上げ図。元の表 0003448099 (2020 年・工業統計・従業者 4 人以上) は軸が「産業中分類 × 都道府県と年をまとめた軸」の形で、既存の `estat-muni-industry.yml` では取れない。代わりに同じ workflow で 2023 年の表 0004035178 (経済構造実態調査・全事業所・万円。2026-11-10 の run 42777511989 で取得実績あり) から上位 10 県を取れる (記事の年 2023 とも合う)。起動前に、この workflow が R2 に書くか (書くなら区分表で作り直せる生成物か) を確かめる。起動: `gh workflow run estat-muni-industry.yml --ref develop -f stats_data_ids=0004035178 -f areas=23000,22000,27000,14000,28000,11000,12000,08000,24000,40000`。都道府県の行がこの表に入っていることは未確認。取得後: (1) `gh run download <run> -n estat-muni-industry` で取り込む (2) 業種を 7 つと「その他」にまとめて `industry-composition-stacked.json` を作る変換スクリプトを repo に置く (3) source.json に `kind: estat`・statsDataId・年・単位・全事業所を書く (4) 積み上げの型で描く (5) 節を戻し、ほかの図は従業者 4 人以上なのにこの図は全事業所だと「データについて」に書く (6) quality-gate と critic。R2 に残っている参照されない `industry-composition-stacked.svg`・`.source.json` (generatedBy が /tmp) は、この作業で置き換えるか消す。
- **完了条件**: 積み上げ図の data json・source.json・SVG と本文の値が e-Stat の公開値と一致し、quality-gate が pass し、critic が PASS。
- **2026-11-30 の確認**: `estat-muni-industry.yml` は読み取り専用 (R2・git に書かない。ファイル冒頭の注記)。次は `gh workflow run estat-muni-industry.yml --ref develop -f stats_data_ids=0004035178 -f areas=all` で 2023 年の表を取り、ログの値で積み上げ図の入力を確かめる (このセッションでは起動が権限で止まったので未実行)
- **2026-11-30 の取得 (run 46344443644)**: 表 0004035178 (2023 年・万円・20,555 行) は都道府県の行に「製造業計」(industry 00) だけを持ち、業種ごとの県の値が無い。市区町村の行を業種ごとに足すと秘匿の値が抜け、県計の 65〜96% にしかならない (愛知 91.9%・福岡 65.4%)。この表では積み上げ図を公開値と一致させられない。**次**: 都道府県 × 産業中分類の製造品出荷額を持つ別の表 (経済構造実態調査の都道府県編など) を e-Stat で探す。見つからなければ、図を構成比ではなく市区町村の合計の範囲だと明記する形に変えるかを決める
- **観測 (2026-12-16)** 未確認: 指標 manufacturing-industry-added-value の説明は「従業者4人以上」のまま。製造品出荷額等は 2021 年以降が全事業所の値だったので、付加価値額も経済構造実態調査の全事業所の表と照合してから直す。
- **観測 (2026-12-16)** 2026-12-16: 業種の内訳の図を 2023 年の e-Stat (経済構造実態調査 0004035171) から描き直し、送り箱 contents/blog/manufacturing-aichi-dominance に置いた (published: false)。業種別の製造業計は 47 県ともサイトの 2023 年の値と一致。金属製品は素材の区分に入れない。審査 PASS・品質ゲートの blocker 0。再公開はオーナーの承認待ち。1人当たりの節が公開中の manufacturing-productivity と話題が重なる、という指摘が残る。
- **変更 (2026-12-16)** 差し替え稿ができた。公開してよいかをオーナーが決める

### [KDP-LEDGER-AUTO-01] 認証付き計測で取った KDP の月次レポートを、CI が販売台帳へ自動で記録する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run products:sales --workspace=@stats47/product-factory -- validate] [起票:2026-10-07] [領域:管理] [待ち:ログイン]

- **担当工程** [S] `kdp-operator` 既存月報1か月を販売台帳と突合し二重取込のテストを定義。
- **2026-12-04 前提の変更**: KDP を外したので、既刊の売上を記録する範囲に絞る。新しい本のための自動化は進めない。

- **済み**: 台帳の証拠に保管庫キー `vault:kdp/monthly/month-<n>` と復号したレポートの stats47 行の内容ハッシュを認め、`collect.mjs` が書籍別の集計を載せ、record job の `summarize.mjs` が同じ書籍・月の行が無いときだけ足す (値の食い違いは上書きせず action_required、明細の無い本を 0 で埋めない。) (参照: `fb6c2b288`)
- **残り**:
  ① KDP の再ログイン (10-31 の取得は `auth_required`)。そのあと CI の KDP 月次取得で台帳に行が自動で増えることを確かめる。
  ② 既読ページ (2026-10-27 オーナー決定): 2026-08〜10 の分を KDP の月次レポートから一度だけ埋め、以降は自動記録に乗せる。実験の台帳の KDP の「既読ページ」指標 (2026-12-03 に KDP を外して削除) (今は `unrecorded`) を台帳から読む形に変える (`KDP-EXPANSION-01` の pilot 判定がこれで判定不能になっている)。
  ③ 月次の対象月が進まない (2026-11-15 観測): 11-08 と 11-14 の取得はどちらも `monthlyPeriod: "2026-09"` で、保管庫キー `kdp/monthly/month-8`・sha256 も同じだった (`data/authenticated/latest.json` の `sources[kdp].quality.salesLedger`)。10 月の月次が KDP 側にまだ無いのか、`.claude/scripts/measurement/kdp-monthly-reports.mjs` が古い月を選んでいるのかは確かめていない。次の土曜の取得の後に `monthlyPeriod` を読み、2026-10 になっていなければ月の選び方をコードで確かめる。
  ④ conflict の原因は直した (2026-11-15・develop): 11-08 と 11-14 の取得が `action_required` になったのは、2026-09 の範囲 (22 冊) に 11-04 発売の `K-S1-13` が混ざって書籍の集合が食い違ったため。`kdp-monthly-reports.mjs` が期間末より後に発売した本を範囲から外すようにし、実台帳の 8 月・9 月の範囲 (各 22 冊) と一致することを確かめた。2026-11-21 の取得で `salesLedger` が conflict でなくなることを読む。`packages/product-factory/src/sales/cli.ts` の `recordKdpCoverage` (古いレポートの補完) は同じ絞り込みを持たないので、補完を使うときは新刊が過去の月に入らないかを確かめる。
- **停止条件**: 生のレポート (全アカウントの行を含む) と個人情報を公開リポジトリに置かない。stats47 の ASIN 以外の行を台帳に入れない (`kdp-reports.mjs` の `kdpAsinMap` と同じ照合を使う)。
- **完了条件**: マージ後の CI の KDP 月次取得のあとに、明細のある本の行が台帳へ自動で増え (明細の無い本は行を作らない)、`products:sales -- validate` が PASS し、週次の KPI ツリーで `paid-purchases` の KDP 分が判定不能でなくなる。
- **観測 (2026-11-16)**: `npm run products:sales --workspace=@stats47/product-factory -- validate` は PASS (2 observations, 2 coverage)。conflict は validate ではなく、11-08・11-14 の CI の KDP 記録段の `action_required` から来ていた (④ の K-S1-13 を 2026-09 の coverage に数えていた件。修正は develop にある)。残りは ③ (月次の対象月が 2026-09 から進まない) と ① の再ログイン。11-21 の取得の `salesLedger` で確かめる。
- **期日の理由 (2026-11-16)**: 実験 EXP-011 (KDP セレクト) はオーナー判断で観測を続け、判定日は 2026-12-05。③ (月次の対象月が 2026-09 から進まない) をそれまでに直さないと、3 冊の 2026-11 の既読ページと販売を読めない。

### [ADMIN-MCP-STATUS-01] 管理画面で、この PC が使う MCP の一覧と接続状況を見られるようにする
タグ: [インフラ・計測] [種類:改善] [実行:windows] [起票:2026-09-28] [領域:管理]

- **担当工程** [S] `devops-runner` Windowsで接続先1件の状態表示を確認。資格情報は出さない。
- **済み (2026-11-14・3d25207d3)**: 管理画面 `/ops/mcp` (メニュー「管理」→「MCP の接続状況」) が、`.mcp.json` と `~/.claude.json` の MCP を名前ごとに 1 行にし、用途と使う場所 (正本 `.claude/config/mcp-servers.json`)・有効か (`/mcp` と同じ 有効・承認待ち・拒否・無効 と根拠の key)・認証方式・ヘッダーや環境変数のトークンの有無・有効な HTTP サーバーへの `initialize` の応答コードを表示する。
- **残り**: Mac と Windows で `npm run admin` を起動して `/ops/mcp` を開き、各行の「有効か」と「接続確認」を同じ PC の Claude Code の `/mcp` の表示と見比べる。Windows では `~/.claude.json` の `projects` のキーがリポジトリのパスと一致して local の定義 (`codex`) と `disabledMcpServers` が読めているかも確かめ、食い違いがあれば `apps/admin/lib/server/mcp-status.ts` の `samePath` を直す。
- **残り (判断)**: OAuth で入る HTTP サーバーの「認証済みか」を画面に出すかをオーナーが決める。今は資格情報を送らずに確かめるので、認証済みでも未認証でも HTTP 401 と表示され、`/mcp` の Connected と Needs authentication を区別できない。選択肢は (a) 今のまま 401 を「認証が要る」と表示し、認証済みかは `/mcp` で確かめる、(b) Claude Code の資格情報 (Mac はキーチェーンの項目、ほかは `~/.claude/.credentials.json`) を読んでサーバーごとのトークンの有無を出す、の 2 つ。推奨は (a)。根拠は、(b) は Claude 本体のログイン情報と同じ場所を読むことになり、管理画面の「パスワードを読まない・子プロセスを起動しない」契約 (`apps/admin/tests/unit/read-only-contract.test.ts`) を変える必要があること、および現在この PC の `.mcp.json` と user の定義に OAuth のサーバーが 1 台も無いこと。
- **完了条件**: Windows と Mac で画面を開き、各 MCP の行が実際の `/mcp` の表示と同じ状態を示す。
- **オーナー決定 (2026-11-24)**: 推奨どおり (a) 401 を「認証が要る」と表示し、認証済みかは /mcp で確かめる を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: Mac と Windows で /ops/mcp を開き /mcp の表示と見比べる

### [NOTE-HASHTAG-ROLLOUT-20261003] note公開記事のハッシュタグを承認済みの99個へ置き換える
タグ: [コンテンツ品質] [種類:改善] [実行:別環境] [起票:2026-10-03] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-manager` 記事1本の承認済みタグとの差を抽出。変更は承認範囲のみ。
- **実行できる環境 (2026-11-13 にソースで確認)**: `update-published-hashtags.mjs` は macOS 固定 (`/Users/minamidaisuke` のパス・`/bin/zsh`・`osascript`・Chrome の Profile 5) で、Windows では後片付けとロックが動かない。Mac で実行する。残り 6 件は下書きの扱い (`NOTE-OWNER-ACTIONS-01`) が済んでから流し直す。11-07 の回遊監査では `b-hottest-prefecture` のタグが 62 個 (`hashtags_below_95`) で、これも同じ回に直す。

- **正典**: 記事ごとの承認済みタグは台帳 `note.hashtags` (`data/note/hashtags.json`。全286件)。作成は `propose-note-hashtags.mjs`、反映は `update-published-hashtags.mjs`、検査は `lib/note-hashtags.mjs`。反映済みかどうかは台帳に持たず、毎回 `--audit-only` で note から取り直す。
- **現状 (2026-10-12)**: 承認済みと一致 280/286。残り 6 件はすべて下書きが残って停止 (`draft_blocked`): 有料 2 件 (`paid-n92b846280d1a` は 2026-12-04 に削除、`paid-nfe2c65e669a8` は台帳に無い。対象外) と、無料 4 件 `recovered-n03e45e40d3a7`・`n144d350fc14e`・`n3908e5981967`・`n48dff1df249f`。無料 4 件はエディタがリンクカードの href を旧ブログURLの転送先に書き換えるため本文一致の安全装置で止まる。**リンク先の書き換えを許すかはオーナー判断** (許すなら比較で href の転送先を正規化する)。下書きは note の編集画面で破棄すれば解消する。`a-late-elderly-medical-expense-per-insured` は `--slugs a-late-elderly-medical-expense-per-insured --allow-free-draft` で片付く。
- **実行**: `node .claude/scripts/note/update-published-hashtags.mjs --all --include-paid` (一致する記事は飛ばすので再実行でよい。1 件 約40秒)。Claude デスクトップアプリからは Chrome Profile 5 が macOS のプライバシー保護で読めないので、ログイン済み Playwright プロファイルの Chrome へ `NOTE_BU_CDP` で接続するか、Terminal.app からオーナーが実行する。有料で下書きが残った記事は自動では触らない。
- **停止条件**: 3 件連続の失敗、本文・価格・有料/試し読み境界の変化、更新後のタグ集合が承認済みと一致しない場合はその記事で止まる。note は大文字小文字を既存タグに合わせて書き換え、ギリシャ文字などは黙って落とす (検査で除外済み)。
- **完了条件**: `--audit-only` で 286 件すべてが compliant。

### [STATE-R2-LIFECYCLE-01] R2 `state/` prefix の object lifecycle rule (400 日) をオーナーが設定する
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [検証:Cloudflare ダッシュボード R2 → stats47 → Settings → Object lifecycle rules に prefix state/ の 400 日ルールがある] [起票:2026-09-14] [期日:2026-12-12] [領域:管理] [待ち:ログイン]

- **担当工程** [S] `r2-publisher` 設定後に対象prefixと保持日数の記録を照合。
- **owner**: オーナー
- **何を**: Cloudflare ダッシュボード → R2 → `stats47` → Settings → Object lifecycle rules → Add rule:
  prefix `state/`、Delete uploaded objects after 400 days。コード変更なし。
- **なぜ**: `state/` は CI が日次・週次で書き続ける生 snapshot の置き場で、他の prefix と違い GC を
  `r2-retention.ts` の allowlist で運用しない (正典 `r2-storage-design.md` 「削除ポリシー」)。
  ルールが無いと 32GB (2026-09-12) の R2 に上乗せで増え続ける。
- **停止条件**: prefix を `state/` 以外に広げない (`app/` `gis/` は PROTECTED)。
- **期日の引き直し (2026-11-24)**: オーナー作業で未着手 (2026-11-24 確認)。週次レビューの承認待ちの一覧に載せる
- **期日の引き直し (2026-12-06)**: オーナー作業で未着手。12-12 の週次レビューの承認待ちの一覧に載せる
- **観測 (2026-12-22)** 2026-12-22 照合: ルールの有無は Cloudflare の管理画面でしか確かめられず未確認。推奨は stats47 バケットに state/・400 日を追加 (オーナー作業)

### [CONFIG-SECRET-CLAUDE-JSON-01] `~/.claude.json` の github MCP に残る平文 PAT を退避する (gh CLI のプロキシ認証が前提)
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [検証:node -e "const j=require(require('os').homedir()+'/.claude.json');console.log(Object.keys(j.mcpServers.github?.env||{}))" が [] を返す] [起票:2026-09-14] [期日:2026-12-12] [領域:管理] [待ち:ログイン]

- **担当工程** [S] `devops-runner` オーナーの移行後に平文設定の残存有無のみを確認。
- **owner**: オーナー
- **現状 (2026-09-14)**: Codex 側 (`~/.codex/config.toml`) の PAT は削除・github MCP を無効化済み。Claude 側
  (`~/.claude.json` user スコープ) の github MCP は `GITHUB_PERSONAL_ACCESS_TOKEN` を平文で持つが、会社 PC では
  `gh` CLI が「Proxy Authentication Required」で使えないため、この MCP が唯一の GitHub API 経路として残している。
- **次**: ① 会社 PC で `gh auth login` を通す (プロキシ設定 `HTTPS_PROXY` + `gh config set http_unix_socket` 等を
  試す)。② 通ったら `claude mcp remove -s user github` し、`~/dotfiles/bin/mcp-user.{ps1,zsh}` の集合と一致させる。
  ③ 平文で置かれていた PAT は GitHub 側で revoke して発行し直す。
- **停止条件**: gh が通る前に MCP を消さない (GitHub Issues / PR 操作が会社 PC で不能になる)。
- **2026-10-09 確認**: この Mac では検証コマンドが `[]` を返し、平文 PAT は残っていない。残りは会社 PC での同じ確認と、GitHub 側での古い PAT の revoke。
- **期日の引き直し (2026-11-24)**: オーナー作業で未着手 (2026-11-24 確認)。週次レビューの承認待ちの一覧に載せる
- **期日の引き直し (2026-12-06)**: オーナー作業で未着手 (会社 PC の確認と古い PAT の revoke)。12-12 の週次レビューの承認待ちの一覧に載せる
- **観測 (2026-12-22)** 2026-12-22 照合: この Mac の ~/.claude.json に github MCP の登録は無い。会社 PC と旧 PAT の revoke は未確認。推奨は会社 PC で gh auth login → MCP 削除 → revoke の順

### [CHART-AXIS-READABILITY-01] グラフの軸・凡例・ラベルがスマホで読めない、欠ける、単位が無い
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-09-25] [領域:サイト] [待ち:承認]

- **担当工程** [S] `chart-component-builder` ファイルの見本1図で22・26pxの文字と30pxの下限を照合し適用範囲を記録。
- **2026-11-30 の棚卸し**: 次の 1 段: chord・treemap の文字の下限を上げる

- **済み (2026-11-14・`db9c7ae94`)**: オーナー決定 (2026-11-14、画像は 1 つの型を 4 媒体で共通に使い、その共通化を保つ) に従い、型の文字の下限を 30 にした (正本 `chart-theme.ts` の `TEMPLATE_MIN_FONT_SIZE`、検査 `svg-lint.mjs` の `findTemplateFontFloorDefects`、規約 `chart-image-copy.md`)。
- **オーナー決定 (2026-11-14)**: ブログの図は、スマホでは指で広げて拡大して読む前提にする (サイトは拡大を禁止していない: viewport は `width=device-width, initial-scale=1` だけ)。型の文字の下限は 30 のままにし、本番のブログの図の幅 (375px の画面で 325px・390px で 340px) で画面上 9.0〜9.4px になることは許容する。
- **残り**: chord (23)・treemap (18〜22)・ファイル見本 (22・26)・構成比のヒートマップ (24〜28) の型を下限まで上げる。ほかの記事の図を新しい型で描き直して再公開する。R2 private の型の見本画像の作り直し (R2 への書き込み)。`BarChart`・`ColumnChart`・`DivergingBarChart`・`PyramidChart`・`RadarChart`・`BoxplotChart` を使うページを特定し、375px で 10px 以上・縦軸に単位があるかを測る (測った 6 ページには無かった)。描き直しの後に R2 の SVG の `svg-title` が指標名になっているかを確かめる (Kindle の `figure-corrections.ts` のエントリを消す合図)。図を型で描き直しても、data の `chartType` (月別のビールの図は "line" のまま) と source.json の `unit` が書き戻されず、台帳と図が食い違う。
- **完了条件**: 上の 4 つの型の文字が下限 (30) 以上。D3 の残りの部品を使うページが 375px で 10px 以上・縦軸に単位がある。
- **棚卸し (2026-11-24)**: 文字の下限を上げる 4 つの型 (chord・treemap・file-preview・composition) は `apps/admin/lib` にある。
- **棚卸し (2026-11-25)**: 文字の下限を上げる 4 型 (`template-chord.ts` など) は `apps/admin/lib` にある。`BarChart`・`DivergingBarChart`・`PyramidChart`・`RadarChart` は `apps/web/src/components/stat-charts/components/charts/*` のラッパー経由で使われ、`ColumnChart`・`BoxplotChart` は apps/web 内に参照が見つからなかった。375px での測定は dev server が要る。
- **2026-11-30 の 1 段 (b5121b752)**: 関係図 (`apps/admin/lib/template-chord.ts`) の県名を 23→30px、面積図 (`template-composition-treemap.ts`) の名前を 22→30px・割合を 18→30px にし、型の下限 `TEMPLATE_MIN_FONT_SIZE` (30) を使うようにした。県名どうしが触れないよう間隔を 3.4°→4.5° に広げた (下限を下回ると落ちるテスト・vitest 29 件・admin の型検査が通過)。**次**: 残りの型 (ファイルの見本 22/26・構成のヒートマップ 24〜28) を下限へ上げる。この 2 型を使う公開済みの図は git の台帳から辿れないので、R2 の SVG の `data-image-template` を読んで数えてから描き直す
- **観測 (2026-12-16)** 2026-12-16: 残りの 2 型を下限 30px にそろえた。ファイルの見本は 20〜26px で縮んでいたのをやめ、長い列名を 2 行・注記を 3 行まで折る (7 列の見本で画像を確認)。構成のヒートマップの区分名は 28px 以下だったのを 30px にし、名前の幅に合わせて表の左端を決める。積み上げ棒・積み上げ面は 30px で描く文字を 28px の幅で測っていたので直した (admin の型のテスト 244 件・型検査が通過)。公開済みの画像は描き直していない。
- **観測 (2026-12-16)** 2026-12-16: D3 の残りを 375px で実測して直した。人口ピラミッド (少子高齢化のテーマ) は文字が 4.8px だった。文字の大きさを測る仕組みは入っていたが、初回に Loading を返して測る要素が無く、一度も測られていなかった。待ちを外して 11.1px にし、再発を止めるテストを足した。横棒 (家計の分類軸のグラフ。全国の食卓と家計の支出のテーマに 13 枚) にも同じ測定を入れ、全部 11.1px・文字の重なり 0 件。折れ線 20 枚は 11.0px 以上で変更なし。この 2 点は本番への反映待ち。残りは、公開済みの記事の図を新しい型で描き直すことだけ。
- **変更 (2026-12-16)** 部品と型の修正は済み。本番への反映と、公開済みの図の描き直しの承認を待つ

### [UNIT-NOTATION-FORMAT-01] 単位と数値の表記がページごとに不揃い
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:サイト] [待ち:承認]

- **担当工程** [M] `chart-component-builder` 反映後の週次記録でunit_symbol_mixingの残数を確認し1件だけ描画元を特定。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: 指標の定義 (data/metrics の title) を「1km²当たり」に直す。表示時の整形では済ませない。AI 解説と FAQ は対象の指標を絞って作り直し、R2 へ反映する (R2 の上書きを承認)。
- **済み (2026-12-13)**: `population-density-per-km2-{total,inhabitable}-area.ts` の title を「総面積1km²当たり人口密度」「可住地面積1km²当たり人口密度」に直し、title と同じになった可住地の subtitle を外した (`subtitle-redundant`)。`metrics:build-index` で索引を作り直し、`validate:config` は error 0。本番の題に出るのは次のリリースと `sync-snapshots.yml -f only=ranking-items` の後。残り: AI 解説と FAQ の作り直し (対象の指標の選定から)。

- **済み (2026-11-14・ea02c74f4)**: 文章の中の単位 (FAQ・ランキングの注記・市区町村ランキングの解説・記事カードの題と説明・ブログ記事の題と本文) を、表示時に `normalizeUnitsInText` で表と同じ半角にそろえた。
- **残り (観測)**: 本番へ反映した後の最初の週次 page-quality で `unit_symbol_mixing` が 0 ページかを確かめる。残っていれば `ui_findings` の場所から描画元を特定して `normalizeUnitsInText` か `formatUnitForDisplay` に通す。
- **残り (実装)**: テーマのページ (`/themes/*` と `/areas/<県>/<テーマ>`) の数値タイル・表・章の答え・Q&A が「113,685,917百万円」「36,624,970人泊」と書く。`MetricKpi` (`apps/web/src/features/theme-dashboard/components/metric-kpi.ts`) に `resolveRankingValueDisplay` の結果を 1 回だけ持たせ、`MetricStatTile`・`metric-table-rows.tsx`・`section-answer.ts`・`area-theme-highlights.ts`・`theme-seo.ts` の 5 か所が同じ単位・倍率・小数桁で書く。同じ指標の推移の図の軸 (県のページで「千円」のまま) も同じ単位にそろえる。
- **残り (承認)**: AI 解説と FAQ を生成し直して R2 へ反映する。生成処理は半角で書くように直してあるので、対象の指標を決めて `generate-parallel.ts` (LLM の author + critic) の経路で作り直す (定型文の経路は 2026-12-03 に削除)。R2 への書き込みはオーナーの承認後に行う。
- **残り (判断)**: 指標の定義の `seoTitle`・`seoDescription` は 322 指標が「1位北海道（46％）」と全角で書いていて、検索結果とタブの題に出る。選択肢は、(a) そのままにする、(b) `generate-meta-data.ts` で表示時に半角へそろえる (1 行。322 ページの題が 1 回変わり、週次の `title_changed` が出る)、(c) 定義を書き換えて R2 の item.json を更新する。推奨は (b) で、根拠は原稿と R2 を書き換えないこれまでの方針と同じ形で済み、画面の表記と題がそろうこと。検索結果に出る文字が変わるので、題の効果を測っている施策があればその判定の後にする。
- **残り (判断)**: 指標の題「可住地面積１km2当たり人口密度」「総面積1km2当たり」は全角の数字と上付きでない指数のまま、関連ランキング・相関の表・一覧に出る。題は検索の入口でもあるので、定義 (`data/metrics/*.ts` の title) を「1km²当たり」に直すか、表示時だけ直すかを決める。推奨は定義を直すことで、根拠は題を描く場所が多く表示時の整形では漏れが出ること。
- **完了条件**: 週次 page-quality の %/％ 混在が 0 ページ。テーマのページの代表 (`/themes/local-economy`・`/areas/13000/economy`・`/areas/01000/tourism`) で 7 桁以上の値が画面に出ない。値の換算は表示だけで、配信値は変えない。
- **観測 (2026-11-14)**: 県のページの「1人当たり県民所得の推移」で、縦軸の頭が「千円」なのに目盛りも「5.8千」と書き、単位が二重になっている (`/areas/13000`)。
- **進捗 (2026-11-24・c6b3823d2)**: テーマのページの説明文・Q&A・推移の値を、新しい `resolveMetricValueDisplay` で数値タイルと同じ表示単位にそろえた (テーマのテスト 467 件通過)。数値タイル・表・章の答えは対応済みだった。推移のツールチップの見た目は未確認。残りは AI 解説の作り直し (承認待ち) と seoTitle の扱い (判断待ち)。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: (b)。外へ出るもの: 本番反映。理由: 原稿と R2 を書き換えない方針と同じ形
- **統合 (2026-11-30・SEO-META-FROM-VALUES-01)**: ランキングの題・説明の粗い単位 (酒類「21.65l」・物価地域差指数「104.2(全国=100)」・「0.66人口千対」など) も、(b) の表示時の整形 (formatUnitForDisplay) で直す
- **(SEO-META-FROM-VALUES-01) 2026-11-30 オーナー判断 (判断表)**: 表示時の整形で直す。理由: UNIT-NOTATION-FORMAT-01 の (b) と同じ
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「/search?q=人口 の全角 ％ の出どころを特定し normalizeUnitsInText か formatUnitForDisplay に通す」。確かめ方: 週次 page-quality の unit_symbol_mixing が 0 ページで、/themes/local-economy など 3 代表で 7 桁以上の値が画面に出ない
- **観測 (2026-12-17)** 検索結果の概要が normalizeUnitsInText を通っておらず、全角の ％ が出ていた (12-11 の巡回で残った 1 ページ)。題と概要を通すように直し、テストで固定した。本番で消えるのは次のリリースの後。残りは AI 解説の作り直しだけ
- **観測 (2026-12-17)** ローカルの本番ビルドで 3 代表のページを数えた。全角の％は 0 件。7 桁以上の値は産業別従業者の表と空港別旅客の表の人数だけで、タイル・章の答え・ほかの表には無い
- **観測 (2026-12-17)** AI 解説の作り直しは要らなくなった。人口密度の 2 指標に残る古い表記を数えると「総面積１km2当たり」(数字が全角) だけで、表示時の整形を全角の数字にも効くように広げて直した
- **変更 (2026-12-17)** 実装は終わった。残りは次の本番リリースと、その後の週次 page-quality で unit_symbol_mixing が 0 ページになることの確認
- **観測 (2026-12-20)** 2026-12-20 Muse #1448 の 5: テーマと地域に残る 7 桁の値 (「473,241,512千円」を「4,732億円」と書く) と「上位」を誤読させない表記を残りとして足す
- **観測 (2026-12-26)** 2026-12-26 公開した health-insurance-association-medical-cost-gap (協会けんぽの 1 人当たり医療費の全国との差) が、ページと題に「0.106指数」と出て意味が伝わらない。0.106 は全国より 10.6% 高いという意味なので、% 表記にするかを決めて直す (表記を変えると値の換算・共有用画像・R2 の作り直しが要る)

### [GA4-FULL-MEASUREMENT-01] GA4 を全ページで使い切る (計測の是正 → 文脈・操作・成果 → API 登録 → 週次集計・BigQuery)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-09-26] [領域:管理] [待ち:ログイン]

- **担当工程** [M] `ga4-analyst` 1経路の操作名と記録済みイベントの欠落を照合。
- **2026-11-30 の棚卸し**: 次の 1 段: Phase 6 は BigQuery の課金の確認の後

- **済み (2026-09-26)**: Phase 0〜5 は完了 (計測の是正、文脈・操作・成果のイベント、Admin API での登録、週次 GA4 snapshot の追加ファイル、効果判定エンジンの `ga4-improvement` adapter)。
- **見送り (2026-09-26 判断)**: Geo の pathname 書き換え (2026-09-05 に意図して入れた共有 URL 形式のため)、survey / affiliate 集計への Japan フィルタ追加 (実験の観測期間中で比較基準がずれるため)、NSM snapshot の旧定義の改名。
- **残り**:
  - **Phase 6**: `fetch-ga4-bigquery.mjs` で週次集計 (journeys / search-terms / unregistered-params / session-depth)。`analytics_463218070.events_*` が出来ていることを確かめてから作る。課金の有無を確認し、クエリに `maximumBytesBilled`。
  - 別件 (オーナー判断): `kakkom@stats47` がプロジェクトのオーナー権限と鍵を持つ (未使用なら鍵を削除するか)。
- **完了条件**: `npm run google-admin:audit-api` で Phase 4 の全件が confirmed-registered、key events 4 件、BigQuery link 1 件、拡張計測の二重 page_view 警告なし。次の日曜 snapshot に Phase 5・6 の新ファイルが出る。
- **変更 (2026-12-17)** 残る Phase 6 は GCP の画面で BigQuery の課金と接続を確かめるまで始められない。fetch-ga4-bigquery.mjs はまだ無い
- **観測 (2026-12-20)** W50の国内28日間で nav_click 13544 件中 2825 件は部品不明。広告単独試験とSNS配信の比較期間中は公開側を固定。終了後に上位の未分類箇所のイベント付与を確認し、同じ条件で再取得して不明率とイベント総数を比較。欠測・二重発火時は採否保留。管理画面 /site/page-audit?tab=impact で関連記事の表示とクリックを端末・型別に確認可能。
- **観測 (2026-12-20)** 12/20 市区町村商品カードの表示は確認済み。クリックと遷移後の成果は未確認。家計LPのPV/セッションは2.26から2.11、2ページ目到達率は別。BigQueryのエクスポート有無とイベント粒度を確認し、取れない場合は未観測にする。

### [AREA-SPECIALTY-IMAGES-01] 都道府県ページの特産品画像が未生成で頭文字タイルのまま
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [検証:週次 page-quality の degraded_images が prefecture-detail で 0] [起票:2026-09-23] [領域:サイト] [待ち:判断]

- **担当工程** [S] `area-curator` 1県の特産品1件で台帳の画像参照と代替表示を確認。
- **2026-11-30 の棚卸し**: 次の 1 段: 欠けている画像 (R2 で 404 の 21 枚) の一覧の確定

- **owner**: area-curator (対象の確定) / image-prompt-curator (画像)
- **実測 (2026-09-23)**: 600 URL の試運転で 12 県・21 枚の `app/areas/<code>/specialty/*.webp` が R2 で 404 (例: 07000 nameko / 10000 brix-nine・aka-imo / 12000 tomisato-suika・shiro-takenoko / 22000 midori-mai・kajiki / 24000 ise-hijiki・ao-sanori)。
- **次**: 週次結果から欠落の全リストを出し、台帳 `areas.editorial` の特産品と照合して画像を用意するか、画像を持たない表示に統一する。
- **完了条件**: 週次監査の `degraded_images` が 0、または画像を出さない設計に決めて代替表示を正式化している。
- **決定 (2026-10-26 オーナー)**: 頭文字タイルの正式化はせず、欠けている画像を用意する。次は週次監査の `degraded_images` から欠落の全リストを出し、image-prompt-curator で生成する。
- **欠落の一覧 (2026-11-25)**: 特産品 375 件のうち公開 R2 で 404 は 21 件・12 県 — 07000 nameko / 10000 aka-imo・brix-nine / 12000 mineoka-gyunyu・shiro-takenoko・tomisato-suika / 19000 yugao / 22000 kajiki・me-kyabetsu・midori-mai / 24000 ao-sanori・ise-hijiki / 28000 botan-nabe-inoshishi・tamba-dainagon-azuki / 32000 ita-wakame・shussai-shoga / 33000 satosho-makomotake / 39000 monpa-ebi / 43000 shichijo-melon / 45000 miyazaki-boshiitake・miyazaki-jidokko。残り: 21 枚の生成と CI 経由の反映。
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「404 の 21 件のうち 1 件 (例: 07000/nameko) を image-prompt-curator の手順で生成し、台帳と webp の名前の対応を確かめる」。確かめ方: 週次 page-quality の degraded_images が prefecture-detail で 0
- **観測 (2026-12-17)** 21 枚の依頼文を用意した (経路はオーナーの Codex。config/image-generation-routes.json の area-specialty)。Codex に次を 1 度貼れば作れる: 「既存の assets/area-specialty/07000/akatsuki-momo.webp と mehikari.webp と同じ画風 (淡い生成り色の無地の背景、茶色の細い輪郭線、水彩と色鉛筆の質感、被写体だけを中央に大きく) で、文字・人・皿の模様・影の強い演出を入れずに、正方形の絵を 1 品 1 枚ずつ $imagegen で作り、512×512 の webp にして assets/area-specialty/<県コード>/<slug>.webp に保存する。07000 nameko ぬめりのある茶色のなめこの株 / 10000 aka-imo 赤い皮の小ぶりなじゃがいも 3 個 / 10000 brix-nine 小ぶりな真っ赤なトマト 3 個 / 12000 mineoka-gyunyu ガラス瓶の牛乳 / 12000 shiro-takenoko 皮つきと断面の白いたけのこ / 12000 tomisato-suika 丸ごとと切り分けたすいか / 19000 yugao 長い円筒形の淡緑のゆうがお / 22000 kajiki 長いくちばしのカジキ 1 尾 / 22000 me-kyabetsu 芽キャベツ 6 個 / 22000 midori-mai 緑がかった米粒と稲穂 / 24000 ao-sanori 鮮やかな緑の青さのり / 24000 ise-hijiki 黒く長い乾燥ひじき / 28000 botan-nabe-inoshishi 花のように並べた猪肉の薄切り / 28000 tamba-dainagon-azuki 大粒でつやのある小豆 / 32000 ita-wakame 板状に干した薄いわかめ / 32000 shussai-shoga 茎つきの新しょうが / 33000 satosho-makomotake 葉鞘をむいたまこもたけ / 39000 monpa-ebi 平たく触角の短いセミエビ / 43000 shichijo-melon 網目の無い淡黄色のホームランメロンと断面 / 45000 miyazaki-boshiitake 乾しいたけ 4 個 / 45000 miyazaki-jidokko 茶色の羽の地鶏 1 羽」。保存後は develop へ commit すれば sync-snapshots が R2 へ送る
- **変更 (2026-12-17)** 画像はオーナーが Codex で作る経路に決まっている。依頼文は用意済み。オーナーが 1 度貼るか、エージェントの Codex MCP 経由で作ってよいと決めれば進む

### [MEDIA-AFFILIATE-RELEASE-01] 媒体別画像と記事別アフィリエイト監査を公開まで完了する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npx tsx .claude/scripts/ads/audit-affiliate-relevance.ts --check] [起票:2026-09-17] [領域:広告] [待ち:承認]

- 12-19 [今回の公開検査](../../data/reviews/analyses/2026-12-18-ui-ux.md)。週次指摘の48記事の図表と3記事の暗色画像は通常URL124点を照合済み。次の週次で再発したキーだけ再点検。全ブログのモバイル専用版とnoteは別範囲。
- **担当工程** [S] `affiliate-manager` 承認後に対象1記事の媒体画像と広告関連性の監査を再確認。
- **2026-12-04 前提の変更**: アフィリエイトは停止中。記事ごとのアフィリエイト監査は進めず、画像の部分だけ残す。

- **owner**: chart-author（ブログ・note画像）/ affiliate-manager（関連性判断）/ devops-runner（検証・公開段取り）
- **次（実行順）**: ①develop→main反映後、`regenerate-blog-svgs` workflowをdry-runし、全ブログのmobile画像生成結果とギャラリーを目視する。②承認後、対象を限定してR2へexact publishし、PC/mobileの切替を代表記事で確認する。③`data/affiliate/relevance-latest.json`の270候補を意味レビューし、必要な記事だけ理由付きで`BLOG_AFFILIATE_POLICY`へ追加する。④既存note画像をmobile方針で再生成・差替えし、note本文の視認性を監査する。⑤web全テストを再実行し、survey timeout 1件・product OGP 2件・right-rail contract 1件が再現する場合は今回の変更と分離して起票する。
- **禁止**: 候補270件を機械判定だけで一括変更しない。テスト契約を弱めない。ユーザー承認なしにdeploy・R2 write・note公開を実行しない。
- **完了条件**: ブログのPC/mobile画像が全対象で生成・目視・公開確認済み、note既存画像の差替えと監査が完了、関連性候補が全件レビュー済み、今回変更に属するwebテストがgreenである。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: note の画像は NOTE-BODY-QUALITY-PILOT-01 へ寄せ、270 件は作り直してから意味レビュー / 公開・R2 正本

### [LOCAL-RESOURCE-BUDGET-01] 資料の復元経路と再起動後のメモリ削減効果を確認する
タグ: [インフラ・計測] [種類:改善] [実行:別環境] [起票:2026-09-10] [領域:管理]

- **担当工程** [S] `devops-runner` 再起動前後の記録がある1資源で復元可能性と使用量を確認。
- **owner**: devops-runner（計測・保持確認）／オーナー（Codex再起動）
- **次（実行順）**: ①次回Codex再起動後に local:health を実行し、重複MCP設定変更の適用とNode数・専用メモリを同じ代表作業で比較する。②日本国勢図会のprivate Drive保管6分割bundleをWindowsへ復元し、既存source-vaultのSHA-256検証と再展開検証を通してから books/ を回収する。③残る一時GISの原本ZIP・固有スクリプトは取得URL・成果保存先・復元手順がそろうものから回収する。
- **再開材料**: 端末内 .local/resource-health/ の計測・掃除・GIS復元台帳、既存 source-inventory/japan-zue/2025-26/source-bundle-manifest.json。Driveの日本国勢図会/2025・2026年版にmanifestと6分割ファイルの存在・非共有・容量を確認し、ローカル1746ファイルのhash一致と全profileのcoverage 100%は検証済み。Drive connectorのバイナリ返却先はsediment URIで、このWindows端末への復元経路は未確立。
- **停止条件**: 未検証のDrive原本・GIS・WIP・認証profileを削除しない。既存セッションの一括終了やGit履歴リセットで軽量化しない。Node数・メモリはツール稼働を含む瞬間値であり、条件を合わせず削減効果と断定しない。
- **完了条件**: 再起動後の同条件計測を保存し、参考文献のDrive復元検証と source-vault:check が通る。GISは回収した各対象から保全先と再生成手順が辿れ、保全できないものには保持理由を残す。導入済み予算・定期点検方式は local-environment.md と自動化インベントリを参照する。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: なし(ローカル)。理由: 未検証の原本を削除しない停止条件あり
- **変更 (2026-12-17)** 残りは Codex の再起動後の計測と Windows への復元で、どちらもこの作業環境では行えない

### [SNAPSHOT-EDGE-PURGE-GAP-01] snapshot 同期後にエッジが旧 HTML を配信し続ける
タグ: [種類:不具合] [実行:対話] [起票:2026-08-17] [領域:管理] [待ち:ログイン]

- **担当工程** [S] `devops-runner` オーナーの設定確認後に代表2件で更新前後のtitleを突合。
- **owner**: Claude Code
- **症状 (2026-08-17 実測)**: `sync-snapshots --only ranking-items` 完走後も `/ranking/marriages-per-total-population` の `<title>` が旧値のままだった。R2 と Worker は正しく (`?cb=<random>` で迂回すると新 title・MISS)、Cloudflare エッジだけが stale (`cf-cache-status: HIT`)。origin は `max-age=0, must-revalidate` を返すのにエッジが HIT を返すので、Cache Rule が Edge TTL を上書きしている。エッジにエントリが無い URL は新値が出るので、「1 ページ直ったから反映済み」と判断すると取りこぼす。
- **構造**: ページ経路のエッジコピーを消す手段がリポジトリ内に無い。`purge-worker-cache.ts --all` (sync-snapshots の後段) は Workers Cache のみ、`purge-cache.ts` (`purge-cdn.yml`) は `storage.stats47.jp` のみで、`purge_everything` でもページの `age` はリセットされなかった。デプロイすれば buildId が変わって消える (2026-08-17 に実測) ので、「snapshot 同期だけして数日デプロイしない」期間が stale の危険窓になる。
- **次**: (1) Cloudflare ダッシュボードで stats47.jp のゾーン ID と Cache Rule の Edge TTL を確認する (オーナー領域。`CLOUDFLARE_ZONE_ID` が storage 用の別ゾーンを指している可能性を含む)。(2) ページ経路に届く purge 手段を決める (正しいゾーン ID での purge / Cache-Tag / `--files` のホスト対応のいずれか)。(3) 決まったら `sync-snapshots` に配線する。
- **完了条件**: snapshot 同期の次のデプロイ後に本番 `<title>` を Googlebot UA で実測して新値になっている (代表 2 URL 以上)。判断できるまでは同期後の実測手順を SKILL に残す。
- **停止条件 / 承認境界**: ゾーン全体 purge は本番のキャッシュを一斉に落とすので、恒久配線はオーナー承認を経てから。Cloudflare の設定変更も outward-facing。
- 関連: `.claude/skills/db/sync-snapshots/SKILL.md` / `packages/r2-storage/src/scripts/{purge-worker-cache,purge-cache}.ts`
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 外部設定(Cloudflare)。理由: 08-17 実測で HIT のまま stale
- **観測 (2026-12-22)** 12/22 同じ症状を AI 解説の公開で観測: publish-ai-content の消去 (15:56) と purge-cdn の1回目 (16:08・ISR の保存版も消去)・31分後の2回目 (16:39・URL だけ) のあとも、16:43 に作られた通常URLの控えが旧版だった (同時刻のクエリ付きは新版)。isr_routes も付けた3回目 (run 51003119997・16:45) の直後から新版。[仮説] 2回目の時点で一部の拠点の regional cache に旧版が残っていた。検証: 次の AI 解説の公開で、2回目にも isr_routes を付けて通常URLを測る

### [THEME-EXPANSION-IMPLEMENT-01] 地震曝露の住宅部分に使える全国空間原典を確保する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-09-09] [領域:データ] [待ち:判断]

- **担当工程** [S] `gis-curator` 全国住宅原典候補1件で空間粒度と利用条件を確認。
- **済み (2026-11-14・8aab22c53)**: 令和2年国勢調査 地域メッシュ統計(全国・250mまで・世帯単位・建築時期なし・小メッシュは秘匿)、住宅・土地統計調査(メッシュ集計は確認範囲で見つからず)、J-SHIS API一覧(住宅項目なし)を確認し、候補105の decision と全体実装記録 `data/themes/evidence/2026-09-10-all-expansion.json` の housingSourceInvestigation に記録した。
- **残り (原典探索)**: ①e-Stat 統計GIS の画面で住宅・土地統計調査にメッシュ区画の選択肢があるかを確認する。②J-SHIS の個別API詳細とダウンロード提供物に住宅・建物の項目があるかを確認する。③見つからなければ総務省統計局または防災科学技術研究所へ提供有無を照会する(外部連絡はオーナーの許可が要る)。
- **残り (判断)**: 推奨は、住宅戸数の原典が見つかるまで候補105の住宅部分を未充足のままにすること。根拠は、国勢調査の住宅項目が世帯単位で、停止条件(一般世帯を住宅戸数の代用にしない)に当たるため。代案は、theme-designer が「住宅に住む世帯の震度帯別」を世帯と明示した別指標として採用し、J-SHIS との空間対応・県別途中artifact・保存則を実装すること。この場合も住宅の耐震性の結論にはしない。
- **停止条件**: 全国住宅の原典が確保できない間は未充足を維持する。人口・一般世帯・建物棟数を住宅戸数の代用にしない。PLATEAU等の部分カバレッジを全国値にしない。原典未発見を全国に存在しないという断定にしない。
- **完了条件**: 住宅部分を原典から再現でき、定義・時点・空間集計・配信値の整合を検証し、候補105のdecisionと全体実装記録へ証拠を反映する。公開後の計測と品質観測は `THEME-EXPANSION-EFFECT-01` へ接続する。
- **オーナー決定 (2026-11-24)**: 推奨どおり 住宅戸数の原典が見つかるまで候補 105 の住宅部分を未充足のままにする を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: 残りの原典探索の ① (e-Stat 統計GIS のメッシュ区画の確認) から始める
- **進捗 (2026-11-25・7042be608)**: J-SHIS の個別 API 13 件とダウンロードのページ (2026-11-25 取得) に住宅・建物の項目は見つからず、曝露の項目は人口だけだった (各 CSV の列そのものと Map R・Labs は未確認)。証拠の JSON に URL と取得日つきで記録した。残り: e-Stat 統計 GIS の画面確認、外部への照会 (オーナーの許可が要る)。
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「e-Stat 統計 GIS の公開ページで住宅・土地統計調査にメッシュ区画の選択肢があるかを確かめ、結果を data/themes/evidence/2026-09-10-all-expansion.json に URL・取得日付きで足す」。確かめ方: 候補 105 の housingSourceInvestigation に統計 GIS の確認結果があり、見つかれば住宅部分を原典から再現できる
- **観測 (2026-12-17)** e-Stat 統計GIS の公開ページ (2026-12-17) を確かめた。統計データは国勢調査・事業所・企業統計調査・経済センサス 2 種・農林業センサスの 5 調査だけで、住宅・土地統計調査のメッシュ区画は見つからなかった。J-SHIS の公開 API にも住宅の項目は無い (11-25)。残るのは総務省統計局か防災科研への問い合わせだけで、外部への連絡なのでオーナーの許可が要る
- **変更 (2026-12-17)** 公開資料の探索は終わった。総務省統計局・防災科研へ提供の有無を問い合わせるか、住宅部分を出さないと決めて閉じるかをオーナーが決める。推奨は、出さないと決めて閉じること

### [NOTE-BODY-QUALITY-PILOT-01] スマホで読める本文画像・配置・導入・出典・導線を6記事で試作する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:チャネル] [待ち:承認]

- **担当工程** [S] `note-manager` 承認済みの先頭記事1本の導入と画像位置をスマホ幅で検証。
- **旧ID**: `NOTE-ARTICLE-QUALITY-PILOT-01` (2026-10-18 改名。調査記録 `data/note/evidence/note-article-quality-audit-20261016.json` は旧IDのまま)
- **owner**: note-manager（本文・導線と公開段取り）/ chart-author（決定的な統計図）
- **調査と方針**: 上記 evidence、`docs/30_note記事企画/note戦略.md`「本文品質の改善方針」。既存note画像是正の実行単位として `MEDIA-AFFILIATE-RELEASE-01` ④へ接続する。カバーの残計画は `NOTE-COVER-IMAGEGEN-ROLLOUT-01`。
- **済み (〜2026-11-02)**: 管理画面 `/channel/image-templates`・`/channel/image-library`・`/channel/quality` と R2 保存・照合・復元の基盤は実装済み (契約は `apps/admin/README.md`)。
- **画像型の再開地点**: `/channel/image-library?q=MOBILE-PILOT-01` の6候補（ランキング・地理形状地図・散布図を各2枚）を採択・修正し、型の方針を確定する。家計は固定した検討見本の表示と候補採用を分け、`candidateMatches=false` で隠さず4媒体に表示できるようにする。note2記事の色の説明・順位・30℃未満の記述の矛盾、散布図2記事の過去入力復元の確証を解決してから公開する。その後に全件を標準適合・再生成・個別判断・入力不足へ分類する。青の統一・旧候補再確認・未登録媒体の試作も継続。
- **分類の再開地点**: `/channel/image-library?queue=classification` と `/channel/image-templates?template=table&medium=compare&purpose=ranking`。SNSの未分類347枚 (旧Drive原本の取得・照合待ち215・保存原本の記録なし129・現行型に確定できない3) を継続する。分類履歴・個別方針は `data/content-operations/quality.json` の画像レコード、noteカバーは既存専用台帳。分類の確定と品質合格・公開採用を混同しない。
- **保全の残作業**: `data/content-operations/live/image-migration.json` (正本は private R2、`npm run media:state:pull`) の未取得をDrive接続端末で `media:migrate -- --all --verify-existing --apply` により再開する。不一致は元ハッシュの画像を回収するまで停止。note-only本文回収は `NOTE-BODY-RECOVERY-01`。元データ未保全の図は値を推定せず入力を回収する。台帳上の保存記録は全記事の固定数値・図版入力が揃う保証ではない (根拠は evidence の `imageReproducibility`)。
- **対象候補（3記事ずつ・試作の上限）**: ①`recovered-n80e58a01f660`・`recovered-nf962c6702b93`・`recovered-n023501038bd5`。②`a-kakei-aichi`・`recovered-n03e45e40d3a7` (`d-geo-ipss-prefecture-map` は 2026-12-04 に note から削除したので外した。3 本目は選び直す)。
- **次・実行順**: ①stats47の最新完全な期間集計を取得し、対象・維持記事・既存下書き・最近のカバー変更時刻を固定する (取得失敗を古い正常値で隠さない)。②前半3記事の旧図と候補を390px/320pxで比較する。③見出しと図の対応、短い導入、記事末の出典、主CTA1つ＋副最大2つを本文差分として提示する。④後半3記事へ型を適用し、マガジンの実所属と読む順を確認する。⑤承認された記事だけ保存・公開し、同じURLで図とカードの表示・クリック先を読み戻す。
- **再発防止の実装候補**: 既存render-spec/入力SHA/単位・年/版の検査を再利用し、重複画像・CTA件数・指標と商品の対応・公開カードの空欄を検査する。意味の一致・縮小後の読みやすさは目視。未実装gateを実装済みと扱わない。
- **画像基盤の完了条件案**: 元データ/生成条件/完成画像の不足を区別し、当時の固定値でのデザイン更新と最新データ更新を別操作にする。代表図を別端末で復元・再生成し、対象利用先と旧新比較を辿れること。カバーのAI生成は別契約を維持し、統計図に流用しない。
- **関連タスク**: 空欄カードの復旧結果 `data/note/evidence/note-card-repair-result-2026-10-26.json`、導線 (元データカードの文言と行き先) は `NOTE-PUBLISHED-AUDIT-01`。先に全件のカード修復やマガジン作成を再実行しない。
- **停止条件・公開境界**: 管理画面・台帳・R2画像保存の実装と旧画像の検証付き移行は承認済み。数値・原典・集計単位が不一致、既存下書きがある、カードの公開表示が確認不能、本文の別変更を巻き込む場合は当該記事を止める。note公開・R2正本更新は差分レビューと当該反映指示後。統計図をimagegenで描かない。SNS下書きの承認・予約・公開は変更しない。
- **完了条件**: 最大6記事で修正前後・採用図版・本文差分が確認され、承認対象だけ公開実測を通る。対象外本文・価格・公開状態を保持。共通生成・検査・保存手順を次記事でも再利用できる。効果観測を行う場合は最新baseline・対象・交絡・指標・期限を揃えて既存改善台帳へ引き渡す。記事内クリック・読了が未取得なら判定不能と明記する。画像制作だけで公開・効果検証を完了扱いにしない。
- **統合 (2026-11-22 棚卸し): `NOTE-CIRCULATION-CTA-01`** note の回遊と CTA を catalog から決める。このカードの対象記事で、案内する商品と記事の指標・年・粒度が一致するかを確かめ、重複 CTA と空欄カードも同じ公開面で直す。マガジン再編 (残り draft 36 本) の元の全文は `git show 47aa651d1^:.claude/todo/backlog.md` の `[NOTE-MAGAZINE-REORG-01]`。
- **進捗 (2026-12-02・散布図の型)**: 画像ライブラリの索引 (`media:inventory:web -- --all --refresh --apply`) を手元で作り直し、管理画面で画像が出るようにした (10-17 の索引が 12-01 のブログの図の描き直しと食い違い 409 になっていた)。**R2 の正本への書き戻し (`media:state:push`) は未実施** (オーナー承認待ち。他の端末の画面もこれで直る)。散布図の 4:5 版は既存の `apps/admin/lib/template-relationship-scatter.ts` にあり、型の方針 v4 との差 (名前の数・単色・軸の年) を任意オプション (`maxLabels`・`namedOnly`・`singleColor`・軸ラベルの改行) で埋めた (未 commit)。10-17 の散布図の候補 2 枚は旧い制作仕様 (1280×1920) で採用できないため、新しい 2 枚を作った。**残り**: ① 候補の登録と採択 (R2 保存を伴うのでオーナーの OK 後) ② 方針 v4 をブログの本番経路 `generate-article-charts.ts` (`type-chart-input.ts` の `scatterChartFromArticleData`) の既定にするかの判断と、上のオプションを使う配線 ③ 注記「47都道府県・点線は回帰線（因果を示さない）」を図の中に入れてよいか (`chart-image-copy.md` の「免責は本文へ」との関係。オーナー判断)。

### [ACTIONS-EXPRESSION-INJECTION-01] workflow の式インジェクション残 11 件
タグ: [種類:不具合] [実行:ユーザー] [起票:2026-07-30] [領域:管理] [待ち:承認]

- **担当工程** [S] `devops-runner` 承認範囲の1ファイルで既存対策の適用状況を確認。
- **owner**: uruhayato373 (人間の PR でのみ着手できる)
- **★backlog-loop では閉じられない**: 対象が `.github/` だけで、ループの verify はそこを禁止パスにしている (workflow を書き換えられるとループが自分の制限を緩められるため)。人間の PR で 3-4 本ずつ進める。
- **背景**: `${{ inputs.x }}` を `run:` の中へ直接展開している箇所。
- **済 (2026-10-06 第 1 弾・未発火)**: `fetch-metrics-weekly` / `migration-flow-weekly` / `sns-weekly-report` / `blog-remediation-daily` を step の `env:` 経由に書き換えた (actionlint exit 0)。各 workflow を 1 回発火させる確認は未実施。
- **次**: 残りの `blog-auto-publish` / `publish-ai-content` / `sync-snapshots` を `env:` ブロック経由に書き換える (`data-refresh.yml` が手本)。併せて `languages` に `actions` を足すか判断する (足すと残件が一斉に critical で出るため、書き換えを先に済ませる)
- **完了条件**: 上記走査で 0 件、かつ actionlint exit=0
- **制約**: 1 PR で全 workflow を書き換えない (デプロイ経路の workflow が多く、壊すと配信が止まる)。3-4 本ずつに分け、変更した workflow は実際に 1 回発火させて確認する
- **進捗 (2026-11-24・ff887e273)**: publish-ai-content と sync-snapshots の inputs を env 経由にした (blog-auto-publish は既に env 経由)。残り: ① 変えた 2 本が次の実行で通ることを確かめる ② 同じ形がカードの 3 本の外にも自由文字列の inputs で残る (purge-cdn の prefix、publish-blog の slug・published_at、regenerate-blog-svgs の slugs、generate-ogp-images の slugs、sns-port-bubble-daily の metric など。走査で計 66 箇所) ③ actionlint はこの Mac に無く未実行。
- **進捗 (2026-11-25・83f9462d1)**: purge-cdn・regenerate-blog-svgs・generate-ogp-images・sns-port-bubble-daily の 4 本を `env:` 経由にした (`run:` 内の式は全 workflow で 79 → 64)。残り: publish-blog 15 件 (slug・published_at で注入面が最大。次の先頭)・affiliate-ga4-weekly 11 件・r2-maintenance 6 件ほか。変えた 4 本の次の実行での成否は未確認。actionlint は Mac に無く未実行。
- **進捗 (2026-11-25・54474eeb8)**: publish-blog (15)・affiliate-ga4-weekly (17。カードの 11 は旧式の数え方)・r2-maintenance (6) の `run:` 内の入力の式を `env:` 経由にした (workflow の契約テスト 256 件通過)。レーンの走査で残りは 26 件。変えた 7 本の実発火と actionlint は未実施。
- **進捗 (2026-11-25・937d46486)**: estat-catalog-monthly・ksj-aggregate-ingest・cloudflare-monthly-snapshot・ctr-improvement-monthly の `inputs.*` を `env:` 経由にした (4 本で 17→0。workflow の契約テスト 256 件通過)。`inputs.*` を含む残り: cleanup-r2-sns-videos・commute-flow-ingest・infra-history-publish・r2-isr-gc・google-admin-settings・ai-content-gemini-daily ほか。`github.run_id` などの注入面でない式は数えない。変えた 11 本の実発火と actionlint は未実施。
- **観測 (2026-12-17)** 残り 9 本の run 内の inputs を env 経由に直し、走査 0 件。回帰は workflow-expression-injection.test.cjs が見る。残り: 次の develop→main の PR で actionlint が通ることの確認だけ (pr-quality-check が実行する)。通れば完了

### [CHART-LINEAGE-RESIDUAL-01] 元データ喪失図表の手動系譜残件
タグ: [種類:不具合] [実行:対話] [起票:2026-08-12] [領域:データ] [待ち:承認]

- **担当工程** [S] `chart-author` 手動対象の1図をBLOG-SVG-LINEAGE-RESTORE-01のキューと突合。
- **2026-11-30 の棚卸し**: 次の 1 段: 県民所得の取り込み結果の確認

- **owner**: Claude Code
- **対象の正典**: `data/blog/svg-lineage-queue.json` の `residualCard === "CHART-LINEAGE-RESIDUAL-01"` (2026-08-27 時点で非タイルマップの手動判断残件 93 枚)。現行のranking自動復元器が確証できる残件は0。
- **散布図の残り 5 枚と律速**: `international-cooperation-volunteer-map/{travel,foreign-pop}-vs-volunteer-scatter` (「国際協力ボランティア率」の metric が SSOT に無い)、`per-capita-income-gap/income-vs-industry-scatter` と `purchasing-power-adjusted/income-vs-price-scatter` (1人当たり県民所得の現行基準が `isActive:false` / 値未投入。`data/data-refresh-requests.json` で 2021 年度取り込みを要求済)、`foreign-residents-diversity-map/manufacturing-vs-foreign-scatter` (X 軸の算出式と年次を特定できない)。
- **タイルマップの残り 6 枚**: `per-capita-income-gap/income-map`・`purchasing-power-adjusted/income-map` (県民所得)、`international-cooperation-volunteer-map/volunteer-rate-map` (ボランティア率)、`alcohol-prefecture-map/alcohol-consumption-map`・`food-consumption-prefecture-battle/ramen-gyoza-tilemap`・`waiting-children-progress/waiting-children-map` (指標・年次の同定が要る)。上の 3 記事は両方の図が同じ SSOT 欠落で止まっているので、指標を投入して先に片付ける。
- **次**: ① 県民所得の取り込み結果を確認し復元 ② 国際協力ボランティア率の e-Stat 表を `estat-researcher` で特定 ③ 製造業の算出式は記事本文の記述から再構成できるか確認する
- **統合 (2026-10-26 オーナー判断): `TILEMAP-LINEAGE-01`** タイルマップの手動系譜残件
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 10 行のうち 7 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[TILEMAP-LINEAGE-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次**: (a) 元データ消失 7 枚 → SSOT から復元する。(b) 年不確定 2 枚 → 人が年を決めてから固定する。
  - **完了条件**: 123 枚すべてが `lintTileGridQuality` + `lintSvgSize` を error 0 で通る。
- **完了条件**: `chartType === "scatter" && status !== "both"` の非正準が 0 枚 (測定: S3 実体を読む。公開 URL は `max-age=14400` で最大 4 時間古い)
- **禁止**: SVG のピクセル座標から値を逆算して data json にしない (`blog-data-schema.md` §1.7)。一致率が足りないまま「だいたい合っている」で復元しない。復元できないなら記事から図を外す
- **観測 (2026-11-25)**: `svg-lineage-queue.json` で散布図 205 枚のうち status が both でないものは 0 枚 (S3 実体では未測定)。残りはタイルマップ側 (統合した TILEMAP-LINEAGE-01 の 123 枚の検査) と、キューで neither の図。
- **① の確認 (2026-11-30)**: 1 人当たり県民所得 `per-capita-prefectural-income-h27` は isActive true で、公開 R2 の values.json に 2012〜2021 年度の 470 行がある (旧基準の `per-capita-kenmin-shotoku-h27` は isActive false・2020 年度だけ)。県民所得を待っていた 4 枚 (per-capita-income-gap の income-map と income-vs-industry-scatter、purchasing-power-adjusted の income-map と income-vs-price-scatter) は入力がそろった。次は、この 4 枚の data JSON と source.json を作り直して描き直す。per-capita-income-gap の 2 枚は Kindle の図の校訂と重なるので BLOG-FIGURE-REDRAW-REGRESSION-01 と同時に扱う
- **観測 (2026-12-16)** 2026-12-16: 公開記事 977 本が参照する図 2,533 枚はすべて取得でき、公開データの契約の監査は findings 0。キュー (12-12) で neither の 54 枚のうち、公開中の 53 枚には 2026-09-07 に付けた source.json があるが、値の data JSON が無い (見本 3 枚で確認)。残る作業はこの 53 枚の値の復元で、描き直すか、復元できなければ記事から外す。もう 1 枚 (sports-participation-map/summary-findings) は記事が非公開。BLOG-SVG-LINEAGE-RESTORE-01 の完了条件のうち must-fix 0 は、2026-12-12 のキューで 41 本が残る (週次の是正キュー data/blog/remediation-queue.json が追う)
- **統合対象** BLOG-SVG-LINEAGE-RESTORE-01
- **観測 (2026-12-16)** 2026-12-16: 値の data JSON が無い図は、公開中の本文が使う 54 枚 (40 記事。sports-participation-map の 1 枚は記事が非公開)。内訳は推移 14・順位 11・タイル地図 3・積み上げ 2・要点 2・型不明 22。51 枚は source.json に指標のキーがあるので、観測値から描き直せる見込み (未着手)。temperature-extremes-map の 2 枚だけは気象庁の画面からの手作業。県民所得の 2 枚 (per-capita-income-gap) と volunteer-rate-map は差し替え稿で値を作り直したので、公開すれば消える。次は、同じ記事に複数ある順 (overnight-guests-inbound-recovery・future-population-tokyo-paradox・manufacturing-productivity・purchasing-power-adjusted) に 1 記事ずつ描き直す
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「51 枚のうち推移 14 枚を、source.json の指標キーから data JSON を作る自動復元を 1 記事で試す」。確かめ方: data JSON の無い公開図が 0 枚 (復元できない図は記事から外す)
- **観測 (2026-12-17)** 公開中の旧形式の図は 28 枚で、推移と順位が大半 (blog.non-template-charts の一覧)。この 28 枚を source.json の指標キーから描き直せば、値の data JSON の復元と旧形式の解消が同時に進む
- **観測 (2026-12-17)** 旧形式の図 26 枚を観測値と突き合わせ、17 枚は全行一致で描き直した (15 記事の下書き)。9 枚は指標が無いか本文の値と合わず、復元しない。小売店の人口あたりの値は公開中の本文が 10 倍小さい (高知 98.3 は正しくは 1,005.7)。本文を直した後、差し替えはオーナーの承認待ちになる
- **観測 (2026-12-17)** 15 記事の下書きの本文も値と照らして直した (11 記事は blocker 0)。図のほかに本文の誤りが多く、例: 沖縄を除き自然減 (正しくは 47 都道府県すべて)、千葉は転入超過 2〜4 位 (正しくは 6 位)、沖縄の薬局は減っていない (42.9 から 39.4 へ減った)、公衆電話の密度の分母は総人口 (正しくは日本人人口)。残りは旧形式の図 7 枚 (理美容 1・将来人口 3・公衆電話 1・気温 2) の作り直し
- **観測 (2026-12-17)** 残っていた旧形式の図 7 枚も処理した。散布図 4 枚は R2 の値 47 県と一致を確かめて型から描き直し、3 枚 (将来人口のまとめ・猛暑日・氷点下の日) は外した。気温の記事は平年値と見られる数字を「2024年」と書いていたので、気象庁の 2024 年の日ごとの値 (京都 54 日・那覇 8 日・札幌の氷点下 84 日) に書き直した。4 記事とも blocker 0・published: false
- **変更 (2026-12-17)** 図の描き直しと本文の訂正は 19 記事すべて済んだ。残りは差し替え稿の公開で、公開記事の上書きなのでオーナーの承認が要る

### [INDICATOR-CANDIDATES-01] 指標候補キュー (P1/P2 検証済み)
タグ: [種類:制作] [実行:対話] [起票:2026-05-19] [領域:データ] [待ち:承認]

- **12/20 整理** 旧段階の取得依頼の再送は禁止。現行の候補台帳・公開値と照合し、候補・未取込・公開済みを分ける。米3指標、国勢調査97指標と追加の指標は年・単位を確認。救急調査登録は済み。
- 県有効と実公開・410、未公開 item、city 収録の有無、同名の内訳、生成の冪等性、県のプロフィールの参照、旧系列の採否を個別に確認する。判断待ちの取り下げと上書きはしない。
- 過去の調査と再現手順は git の 6e818e917 の同一カードに保存。
- **担当工程** [S] `ranking-expander` 救急出動件数 K1210 は47県の値を確認済み。消防庁「救急・救助の現況」の出典登録と、人口千人当たりの既存指標との統合可否を確認。
- **重複照合 (12-15)** 患者調査 0004026105 の総数・入院と外来は 0004026104 の男女・年齢総数と各47県一致。既存の inpatient-rate-per-100k と outpatient-rate-per-100k は医療・県別・ブログで利用済み。15～64歳人口割合、少年刑法犯検挙人員、ジニ係数、老人ホーム数（高齢人口当たり）、睡眠・食事・家事（男女別）も公開済み。新規作成の対象から除外。
- **更新候補** 乳児死亡率は infant-mortality-rate-per-1000-births が既に2023年まで掲載。0003411730 の出生千対・地域・対象期間を照合し、同じ定義なら既存系列を更新。

一次統計の実在、都道府県粒度、既存 metric との非重複を確認した候補だけを残す。
需要未確認の大量候補、取得失敗、重複は削除済みで、再調査は Git 履歴から行う。
`parse-backlog.cjs` が次の表を読む。`high` は既存テーマの欠測または需要が明確、`medium` は鮮度・特殊軸・導入先の追加判断が必要。

| priority | candidate_slug | category | suggested_theme | estat_stats_data_id | rationale | status |
| --- | --- | --- | --- | --- | --- | --- |
| high | average-job-tenure | laborwage | labor-wages | 0003426933 | 定義を作成済み (2020〜2023 年・47 県)。R2 への投入は次の本番反映の後 | adopt |

**投入手順** (完了した行は削除する):

1. `parse-backlog.cjs` で候補を選ぶ。
2. e-Statメタと代表値を再確認し、`metric-config-standards.md` と `data-provenance-standards.md` に従ってconfigを作る。
3. config validation、R2 snapshot生成、ranking item、KNOWN/sitemapの順で整合を取る。
4. 本番反映はユーザー承認後にまとめて1回行い、HTTP 200、年、単位、代表値を実測する。
5. 完了した行は削除する。
- 都道府県の追加候補は open-data/prefecture-statistics/indicator-candidates.json を参照。
- 12/18 決定。公開を計測待ちにしない。計測は追加投資判断用（事業戦略 §4.10）。
- 取り下げ8件は同値1件を除外、准看護師の医療施設・後期高齢者1人当たり医療費を照合して復帰。2016年止まり5件は承認待ち。
- 拡充監査の残り (12/18 a〜j)。派生再生成の一括化、withdrawn の key 保存、空の categoryTraffic 加点、ranking-publisher と CI の手順重複、旧スキル統合、R2 の公開元、SSDS と workflow 選択肢、メタ調査と取込前確認の分担を順に照合。
- **観測 (2026-12-18)** 2026-12-18 上の (e) の旧スキル expand-indicators の削除条件: 人が検証した少数の追加を expand-rankings の手順に畳み終えたら、SKILL と参照を削除する。期限は次に拡充の手順を触るとき
- 候補48件の同値19件は不採用。国保診療費 J4105・高齢者対応型共同住宅非木造 H140320 を次に確認。旧系列は判断待ち。値比較一覧は同カード12/18記録。
- **観測 (2026-12-19)** 2026-12-19: PR #1395 を main へマージし (dab33c6a)、デプロイ run 50406741075 が成功。新しい 37 ページを本番で全件開き、37 件とも 200。残り: 検査済みの候補 約 1,961 件の展開、古い系列 22 件の採否 (オーナー判断)、registry を 1 つの JSON にする枝 (worktree-agent-ab1ffa926fe4fa8d1) の採否
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1398 厚生年金・国民年金の県別の平均年金月額 (令和7年度・厚労省・2026-12-15 公表) は未収録。e-Stat に表が無く PDF からの取り込みなので、一次資料で値と定義を確かめてから採否を決める; #1417 介護保険料・要介護認定率は未収録で、地域包括ケア見える化システムの取得の形と利用条件を確かめてから候補にする (病床は 2023 年まで収録済み); #1433 指標を高意図と雑学に分け、GSC のクリックと面別の ad-yield に掛けて候補の並べ順に使えるか試す (海外の業種別 RPM は証拠にしない)
- **観測 (2026-12-20)** 2026-12-20 追加できる候補 590 件のうち検査済みは 101 件で、43 件を定義にした (worktree-agent-a43709d31590fb9fe の 24ad57226・指標 4,998 から 5,041)。取り下げ 57 件 (既存と同じ量 40・題名の重複 17)、保留 1 件 (A1501)。検査を通っていない 489 件 (調査未解決 204・年不明 109・県の完全年が古い 87 ほか) は estat:expansion-audit の再実行が要る。見つかった穴: ① expansion-audit.json が「#CODE_」付きの県版項目を元の項目まで辿らず、既存と同じ量の 19 件を検査済みに出した ② gen-ssds-configs の題名の重複の判定が、区別子付きの新規と既存の区別子なしの同名の衝突を事前に弾けない (17 件が生成後に validate:config で落ちた) ③ 題名を区別子付きに直せば dup-title の 17 件は作り直せるが、既存のページの題名が変わる。43 件のうち十分位階級の題名・ジニ係数の単位・病院報告の 5 件は一次資料で未確認で、R2 に値が入ったあとに年・単位・桁を確かめる
- **観測 (2026-12-20)** 2026-12-20 定義 191 件 (43+148) を本番へ。data-refresh run 50584791793 は最新年が全県 0 の 3 件 (national-junior-college-teachers・owner-occupied-housing-starts-urban-renaissance-agency・specified-dust-emitting-facilities) でランキングの値の生成が止まったので外した (PR #1463)。再取り込み run 50594736661 は成功。CI の sync-ranking-keys が走らず 188 件が 410 のままだったので、公開の一覧を手で作り直した (4,580→4,768・PR #1466)。キューの 190 件を公開済みにした。残る未生成 228 件は変わらず
- **観測 (2026-12-22)** 国勢調査の市だけの84指標に県の出典を足し、新規26指標を作った。細分以外の残り20件は例外台帳で全件判断済み (合計 統合10・独立2・保留18)。細分1,367件のうち採用した10件を除く1,357件は expansion-audit.json の fine に区分と理由がある (内訳584・終了643・重複77・保留26・調査票違い19・判断済みの独立8)。公開は 12/23 に済み
- **観測 (2026-12-22)** 保育所等の施設数・定員 (社会福祉施設等調査) は2023年だけ約2割減り、基本票と詳細票の両方で同じ。定義ページに範囲の変更の記載は見つからず、原因は未確認。詳細票の7件は保留。公開中の nursery-enrolled-children などにも同じ段差があるので、原因を確かめて注記するか決める
- **観測 (2026-12-22)** 2026-12-22。e-Stat の一般の表と小地域の表 42,433 件の採否を data/estat/table-decisions/decisions.json に残した。国民生活基礎調査の 2022 年表 (0002041057〜0002041654) から 11 指標を採った。2025 年の大規模調査は e-Stat の DB に無く Excel だけで公表されている (K6 の指標は Excel から取り込み済み)。DB に載るか、K6 と同じ手順で更新する。日曜の診療所は医療情報ネットの診療時間票から数え直せる。児童虐待相談対応件数は公開中だが、置くテーマが無い
- **観測 (2026-12-23)** 12/22〜23 に本番へ出した (#1480、main は 36b91c6cc。地図の #1477 を先に出した)。取り込み 655 件 (新設 571・都道府県版を足した既存 84) はすべて R2 にある。新しいページ 195 件は本番で 200・題名の年と 1 位が R2 の値と一致、内訳 460 件は元の指標へ 301、転送先 116 ページとテーマも 200。**残り**: 健診の 4 件 (health-checkup-bmi-25-plus-rate・health-checkup-glucose-medication-rate・health-checkup-hba1c-65-plus-rate・health-checkup-lipid-medication-rate) と pharmacy-sunday-opening-registered-per-100k は、値を R2 に入れ (run 51119116013・51119646743、各 47 県)、develop で isActive: true にした。公開の一覧に載せるには R2 の item.json が要り、それは main のコードからしか作れないので、定例の反映が 2 回要る。(1) 次の定例の反映でデプロイが item.json を作る → (2) sync-snapshots の ranking-items と ranking-values を順に走らせ、公開の一覧と OGP 画像を作る → (3) 健診の 4 件を health-checkups、薬局を healthcare のテーマと県ページの education-facility へ置く (先に置くと 410 のページへリンクする) → (4) その次の定例の反映で公開し、本番で 200 を確かめる。健診などの割合は公式報告書の公表値とまだ照合していない
- **観測 (2026-12-23)** 上の 5 件も公開した (#1485・main aa7b73ae4・deploy run 51226143904)。本番で 5 ページとも 200、年と 1 位の県が R2 の値と一致。テーマ health-checkups・healthcare と 47 県のページにも表示を確認した。県ページは、テンプレに指標を足したあと sync-snapshots (only=area-profile・run 51230563370) と、先に保存されていた 14 県のページの消去 (purge-cdn の isr_routes・run 51232171664) が要った。ISR を消しても配信拠点の写しが古い版を返し続けたので、奥の版が替わったのを確かめてから CDN だけ 2 回消し直した (run 51240065074・51240553703)。テンプレを変えるときは、デプロイの直後、ページが開かれる前に area-profile を作り直す。**残り**: 健診 4 件などの割合を公式報告書の公表値と照合する
- **観測 (2026-12-23)** 2026-12-23: 健診の割合を公表値と照合した。第11回NDBの原本から計算し直した値は、本番 R2 の5指標 (BMI・HbA1c・血糖/脂質/血圧の薬) と47県すべて一致。薬の3指標は、別に集計された厚労省「2023年度 特定健診・保健指導実施状況（都道府県別）」(content/12400000/001491845.xlsx、該当の薬を使う人÷服薬状況の全区分の合計) と47県で比べ、差は最大 血糖0.32・脂質0.21・血圧0.29ポイント、全国は6.09/6.08%・16.05/16.02%・21.97/21.94%、相関は0.989以上。1位は血糖 (青森)・脂質 (秋田) が一致し、血圧だけ鹿児島と秋田が入れ替わる (NDB 29.33/29.31、公表 29.15/29.29)。BMI と HbA1c はこの公表資料に項目が無く、別の公表値は見つかっていない。代わりに NDB の二次医療圏の表を足し上げ、割合の差は BMI 0.04・HbA1c 0.14ポイント以内。階層の人数が10未満の秘匿だけで説明できない所が18か所あり、すべて秘匿セルを含む (解説編1-5は、秘匿が1つだけのとき10以上の最小値も隠すと定める)。注意: HbA1c の値がある人は受診者の78.5%で、県では青森56.4%から石川88.1%まで違う (県の順位に影響しうるが、大きさは未確認)。この県差は HbA1c のページの注記に書いた (本番には次の定例の反映で出る)


### [METRIC-SUBTITLE-KAKEI-NOTE-01] 家計調査系 706 metric の subtitle が調査方法の定型文で、一覧・h1 直下に冗長表示される
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npm run validate:config --workspace=@stats47/data-configs] [起票:2026-09-16] [領域:サイト] [待ち:承認]

- **担当工程** [S] `data-ingester` 家計1品目で現行subtitleと分類の定義を比較。
- **済み (2026-11-15)**: 本番反映 (#1275) の後に sync-snapshots (run 43662183177) が `ranking-items` を作り直し、R2 の納豆の item.json から subtitle が消えて note が annotation に入った。
- **済み (2026-11-14・58df1b88d)**: 家計調査の 825 指標の subtitle から調査方法の定型文を外し、note に「値は都道府県庁所在市（二人以上世帯）の年間値で、県全体の値ではない。」
- **残り**: ①main へのデプロイの後、オーナーの承認を得て `sync-snapshots` の `ranking-items` で R2 の item.json を作り直す (config の note が item.json の annotation になる)。②本番で `/category/economy`・家計調査の survey ハブ・`/ranking/natto-consumption-expenditure` を開き、一覧のタイトルに定型文の括弧書きが無いこと、詳細のチャート下に note が出ることを確かめる。③R2 が揃った後、`select-sidebar-items.ts` の `getSidebarDetail` の包含判定と `classifyRankingSubtitle` を縮めるかを決める。
- **止まっている理由**: R2 への書き込みと本番デプロイはオーナーの承認が要る。
- **残り (追補・2026-11-14)**: 家計調査の残り 25 指標は subtitle が「都道府県庁所在市の二人以上世帯の1世帯当たり年間…」や「…消費支出に占める…の割合（用途分類の年平均1か月）」の形で調査方法を持ったままで、今回の lint は書き出しが違うため拾わない。P-14 が使う beef-consumption-expenditure と beef-consumption-quantity には、検査記録のハッシュを保つために旧 subtitle と同じ句を description に置いてあり、P-14 の次の改訂で文の形の定義に書き直す。apps/remotion の 4 部品 (ChoroplethMapStill・TileGridMapScene・RankingTable・ThumbnailPreview) は `meta.subtitle` だけを属性行に足すので、R2 の item.json を作り直した後は家計調査の動画・サムネイルから県庁所在市の表記が消える。`apps/web/public/search-index.json` は `metrics:regen-derived` でも `preflight:pr` でも作り直されない。
- **完了条件**: 本番の category / survey 一覧のタイトルに「都道府県庁所在市の二人以上世帯の年間…」の括弧書きが出ず、家計調査の ranking 詳細でチャート下に note が表示される。
- **進捗 (2026-11-24・a3c942343)**: 残る 25 指標の subtitle を外して note へ移し、lint を kakei-chousa の全指標へ広げた (旧 subtitle を戻すと error)。残り: ① R2 の item.json の作り直しと本番での確認 (main への反映の後) ② エンゲル係数と情報通信係数 (source.kind: external) は subtitle に同じ定型文が残る。`quick-still.ts` と `apps/admin` の `type-chart-input.ts` が図の「県庁所在市」の表記を subtitle の文面か kakei-chousa で決めているので、note でも判定するように直してから外す。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 (作り直せる生成物)。理由: 納豆で作り直し済み・残りは全体
- **本番の確認は済み (2026-11-30・deploy run 46363940940 と sync-snapshots run 46369355018 の後)**: `/category/economy` と `/survey/kakei-chousa` の HTML に「都道府県庁所在市の二人以上世帯の…」の括弧書きは 0 件で、`/ranking/natto-consumption-expenditure` には note (「県全体の値ではない」) が出ている。**残りは 2 つ**: ① `data/metrics/engel-coefficient.ts`・`information-communication-coefficient.ts` (external) の subtitle に定型文が残っている。`quick-still.ts` と admin の `type-chart-input.ts` の県庁所在市の判定を note でもできるようにしてから外す ② `getSidebarDetail` の包含判定と `classifyRankingSubtitle` を縮めるかを決める
- **観測 (2026-12-17)** エンゲル係数・情報通信係数の subtitle を外して note へ移し、図の県庁所在市の判定 3 か所 (type-chart-input.ts・quick-still.ts・build-reference-note.ts) が note の断り書きを読むようにした。検査は出典の種類を問わず止める。② の getSidebarDetail は縮めない (subtitle が title を含む指標は全 3,366 のうち 5 件で、隠れる影響が小さい)。残りは、本番反映の後に sync-snapshots の ranking-items で 2 指標の item.json を作り直すことだけ
- **変更 (2026-12-17)** 残りは本番反映の後の R2 の作り直しだけ (R2 の上書きは 2026-11-30 に承認済み。待つのはリリースの指示)

### [ESTAT-TABLE-SNAPSHOTS-01] e-Stat の表の写しを全表へ広げ、旧経路と直書きの許可を消す
タグ: [データ] [種類:改善] [実行:対話] [起票:2026-11-15] [領域:データ] [待ち:承認]

- **担当工程** [M] `estat-researcher` 進行中の1表で写しの年範囲と旧経路依存を照合。
- **2026-11-30 の棚卸し**: 次の 1 段: agricultural-output のテストの写しの読み込みの mock

- **観測 (2026-11-15・別セッションの週次作業から)**: Develop Quality Gate が c85207fb8 (03:50) と da5ca7bf7 (04:00) で連続して落ちた。c243935dc (01:43) までは成功。落ちたのは `packages/data-configs/src/__tests__/agricultural-output-entity-source.test.ts` の 2 件で、1 件目は `ok: true, rows: 1` を期待して `ok: false, message: "R2 authentication unavailable (S3 or wrangler login required)"` を受け取り、2 件目は `result.rows` が undefined だった。間の差分には `224e1ae48` (写しの 18 表を verified に) が入る。[仮説] 農業産出額の表が verified になり、`processOne` が e-Stat の mock でなく R2 の写しを読みに行くようになった。再現 (CI のログで観測。ローカルでは未確認): `npx vitest run packages/data-configs/src/__tests__/agricultural-output-entity-source.test.ts`。次: テストで写しの読み込みを mock するか、写しの経路をテストの環境で切る。
- **再観測 (2026-11-24)**: 同じテストは手元 (R2 の認証あり) で 5 件とも通り、Develop Quality Gate も 4a0324486 で success。認証の無い CI で再び落ちるかは未確認なので、上の「次」の mock は残す。
- **済み (2026-11-15・`596cd0ed1`)**: 表の写し 118 表 (verified 106・pushed 12) を非公開 R2 `estat-tables/` に置き、台帳 `data/estat/table-snapshots.json` で管理。
- **残り**: ① 家計調査と市区町村の表を取り込み、一致を確かめて verified にする ② pushed の表を ⑧ のとおり解く ③ カタログに目録の無い 32 表を `meta_stat_codes` に足して取る ④ 全表が verified になったら旧経路 (指標ごとに絞った要求) を消し、`values.json` の `meta.source` を必須にする ⑤ 入口の外の直書き: 2026-11-15 に e-Stat は 69 → 43 ファイル、R2 のキー・接続は 902 → 223 ファイル (記録だけのファイルを対象から外した後は 355 → 223)、地域・年は理由つきの例外 12 件まで縮めた。残りはすべて理由つきの例外 (workflow の shell・テストの期待値・説明文・画像の生成器の指紋・next.config など)。新しい直書きは 3 つの検査 (`check-estat-entrypoint`・`check-r2-entrypoint`・`check-area-year-entrypoint`) が止める ⑥ 指標の自動選択を月次のカタログ更新の後に起動する配線 (いまは手動起動で指標を空にしたときだけ)。 ⑦ **済み (2026-11-15)**: 市区町村の社会・人口統計体系の表 11 件は、オーナー決定で地域でも要求を分けて取った (都道府県を割らない `cdAreaFrom`/`cdAreaTo` の範囲、キー `area=<from>-<to>`。計画は `planTablePartitions` の `areaRanges`)。取得中に e-Stat が STATUS 200・203 (「データベースにアクセス中にエラー…時間をおいてやり直して」) を何度か返し、数分おいて取り直すと通った。取得の共通部品 `ingest-client.ts` はこの STATUS を再試行しないので、まとめて取るときは失敗した表だけを数分後に再実行する。 ⑧ **pushed は 1 表 (2026-11-15)**: 公開中の値が古かった 640 指標を `data-refresh.yml` (run 43667554910、オーナー了承) で作り直し、13 表が一致して verified。補助の表 5 件も目録を取って写し、verified (台帳 167 表: verified 165)。残り: (c) 0000010206 の `employment-insurance-daily-receipt-rate`: 写しから作ると 1975〜1989 年が増え、石川県 1978 年 1,571.4% (=110÷7×100)・1979 年 5,025% (=201÷4×100) が出る。被保険者が数人の年の整数比で、福島県 1994 年 (170÷11) と同じ形の公表値と確かめ、2026-11-15 に形状検査の例外の観測値を 5,025 へ上げた。残り: 次の本番反映の後に `gh workflow run data-refresh.yml --ref main -f metric=employment-insurance-daily-receipt-rate -f dry_run=false` で作り直し (data-refresh は main のコードで動くので、例外の更新が main に入るまで同じ検査で止まる)、`verify-table-snapshot-equivalence.ts --table 0000010206 --mark-verified` で verified にする。 (e) 0003445758 (賃金・verified) は 2026-11-15 の照合で 8 指標の順位だけが公開中の値と違う (値は一致。写しから作ると参考値の県を順位から外し、公開中は 11-14 に main のコードで作った順位)。段 4・5 の変更の前のコードでも同じ結果なので、今日の載せ替えが原因ではない。次の本番反映の後に `data-refresh.yml` で 8 指標を作り直して `--table 0003445758` で再確認する (d) 0004006330 (有効な指標から参照されない) はオーナー承認で削除 (2026-11-15)。台帳から外し、R2 は `r2-maintenance.yml` の `retired-estat-table-0004006330` で消す。
- **完了条件**: 指標の値がすべて写しから作られ、e-Stat を叩くのが表の更新のときだけになり、許可リストが空になっている。
- **変更 (2026-12-15)** 最後のコミットが 11-20 で、作業中のセッションの登録も無い。次の一手は本文の残り ① から
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「table-snapshots.json に無い家計調査・市区町村の表を 1 つ選んで取り込み、verified にする」。確かめ方: check-estat 系 3 検査の許可リストが空で、values.json の meta.source が必須になる (①④⑤の完了後)
- **観測 (2026-12-17)** 本文の表の数が古い。12-17 の照合では 166 表が確認済みだった
- **観測 (2026-12-17)** 正規の関数 (collectReferences) で数えると、使っている表は 216、写しの無い表は 51。内訳: いま取り込める主な出典の表 18 (港湾 4・意匠と特許 3・人口移動 2・給与と勤続 2・ジニ係数 2・負債・公民館・中絶・乳牛・フェリー)、前の年を継ぎ足す表 22 (2025 年国勢調査など。公開中の値が次のリリースと data-refresh の後に変わるので、照合はその後)、調査の固有の取得を通る表と目録の無い表 11。写しの書き込み先 estat-tables/ は正本の区分 (authoritative) の非公開 R2
- **変更 (2026-12-17)** 残る 51 表の写しは、非公開 R2 の正本 (estat-tables/) への書き込みが要る。22 表は次のリリースと指標の取り直しの後でないと照合できない
- **観測 (2026-12-19)** 2026-12-19 週次監査 estat-ssds が ❌。a6032246e (#1382・12-17) で監査に足した audit-ssds-observations.mjs が非公開 R2 の表の写しを読むが、Mac の週次監査の専用 clone (/Users/mini/stats47-measurement) には wrangler のログイン (~/.wrangler・~/Library/Preferences/.wrangler とも無し) も S3 の鍵の環境変数も無く 'R2 authentication unavailable' で落ちた。12-12 は段が無かったので通っていた。直すには clone に R2 の読み取り権限を渡す (オーナーの作業) か、この段を R2 secrets のある CI に移す。ログ .local/weekly-audits/2026-12-19/estat-ssds.log

### [YEARS-DOWNSTREAM-FOLLOW-01] 指標の年が増えたあと、AI 解説・ブログ・計算型 metric・年固定の比較カードが古い年のまま残るのを直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-07] [領域:サイト] [待ち:承認]

- **担当工程** [S] `snapshot-exporter` 年が増えた1指標の派生先を列挙し年固定の箇所を検出。
- **2026-11-30 の棚卸し**: 次の 1 段: (a) chicken の再審査

- **済み (2026-11-14・`c110c707a`・`d0f6a692b`・`23309bd7a`)**: 古い年のままの記事 8 本 (米の消費量・製造品出荷額・ペットフード・エアコン・ティッシュ・消費支出・パンと米・かき) を最新年へ取り直し、critic PASS で送り箱に置いた。
- **残り**: (a) `chicken-consumption-quantity` は「宮崎は最多になった年が無い」に期間を足して再審査する (実際は 2011 年に 1 位)。(b) `food-trio-prefecture-map` は 2025 年に前提が崩れた (豆腐の 1 位は富山、宮城の焼酎は 40 位) ので結論から書き直す。(c) `automotive-industry-transformation-map` (表示 14,289) の推移図を 2024 年まで手で延ばす。(d) refresh の対象外の図 (derived・estat・authored) を持つ記事約 7 本 (manufacturing-aichi-dominance・manufacturing-productivity・pharma-medical-device-production-map・welfare-expenses-squeeze・prefectural-debt-future-burden・library-museum-cultural-capital・local-tax-regional-gap) は図を手で取り直す。(e) 一覧の残り約 150 本を 15〜20 本ずつ処理する (1 本あたり critic 2 回)。(f) 例外 5 種 (healthy-life-expectancy-male-female-gap・physical-therapist-annual-income-prefecture-gap・dairy-cattle-count・it-industry-concentration・手順解説)。(g) `per-capita-income-gap` は 2020 年のデータで、quality-gate が止める「## データ出典」節を持ったまま公開されている。最低賃金の 2 本は 2024 年度のまま (BLOG-DUPLICATE-AUDIT-01 の差別化と同時に直す)。③ の年が 1 年だけのカードは `THEME-SINGLE-YEAR-CARDS-01` で扱う。
- **完了条件**: 新しい年が R2 に入った翌週に、AI 解説が作り直しの対象になり、古い年の記事が一覧とキューに出て、計算型のランキングとテーマの比較カードが新しい年を描く。加えて、一覧の件数が週次で減っていく。
- **観測 (2026-12-16)** 2026-12-16: 残りの (a) chicken-consumption-quantity を 2025 年の値と 2007〜2025 年の 19 年分の順位の集計で書き直し、critic PASS・quality-gate 0 件で送り箱に置いた (published: false、公開はオーナーの承認待ち)。豚肉が多い県ほど鶏肉が少ないという旧稿の仮説は 5 年平均の相関 -0.18 で支持されなかったので外し、牛肉との相関 0.61 (2025 年) に替えた。(c) の automotive-industry-transformation-map と (d) のうち manufacturing-aichi-dominance も差し替え稿を送り箱に置いた (76f3b9173)。次の 1 段: (b) food-trio-prefecture-map を結論から書き直す
- **観測 (2026-12-16)** 2026-12-16: 残りの (b) food-trio-prefecture-map を結論から書き直した。1 年の順位で宮城と宮崎を対比する構成をやめ、豆腐・焼酎・昆布が同じ年に 3 つとも 10 位以内に入った回数 (19 年で延べ 31 回、青森県 10 回、2017 年以降は 9 回に減る) を軸にした。critic PASS で、MAJOR 2 件 (2016 年までに 22 回が集中すること・対比の言い切り) は反映済み、quality-gate 0 件。送り箱に未公開で置いた。次の 1 段: (d) の残り 6 本 (manufacturing-productivity・pharma-medical-device-production-map・welfare-expenses-squeeze・prefectural-debt-future-burden・library-museum-cultural-capital・local-tax-regional-gap) の図を手で取り直す
- **観測 (2026-12-16)** 2026-12-16: (d) の残り 6 本を指標の最新年と突き合わせた。welfare-expenses-squeeze (2022)・library-museum-cultural-capital (2020〜2021)・local-tax-regional-gap (2022) は元の統計の最新年と同じで、直す必要がない。manufacturing-productivity も、社会・人口統計体系の 1 人当たり・1 事業所当たりの出荷額 (#C04401・#C04404) が 2023 年までしか無いので最新 (e-Stat で確認)。prefectural-debt-future-burden は県債が 2022 年のままで、混ぜている高齢化率だけ 2025 年があるが、年を離す更新はしない。pharma-medical-device-production-map は全国の製造品出荷額を 10 分の 1 で書いていた (本文と図で 37.3 兆円。正しくは 373.2 兆円。全公開記事 981 本を調べ、同じ誤りはこの 1 本だけ)。化学工業での代用もやめ、2024 年の医薬品製剤製造業 (経済構造実態調査 0004068341) で書き直し中。(d) はこれで終わり
- **観測 (2026-12-16)** 2026-12-16: (d) の医薬品の記事 (pharma-medical-device-production-map) を 2024 年の細分類の値で書き直し、審査 PASS・MAJOR 0。published: false のまま contents/blog に置いた。公開中の版は全国の出荷額を 37.3兆円 (正しくは 373.2兆円) と 1 桁小さく書いているので、公開の承認待ちの中で先に出したい。残る MINOR: まとめの「製剤は18位」に「公表された県で」を補う、化学工業の大半の段落が図の 8 県の話であることを書く、調査範囲の 1 文
- **観測 (2026-12-16)** 2026-12-16 (17ec2e926): (g) per-capita-income-gap を 2021 年度の値で書き直し、審査 PASS。published: false で contents/blog に置いた (公開はオーナーの承認待ち)。1 回目の審査の BLOCK 1・MAJOR 3 は反映済みで、残りは MINOR 9 件。公開する前に、題材の近い per-capita-prefectural-income-h27-prefecture-gap と検索語が重ならないかを GSC で確かめる (未確認)
- **観測 (2026-12-16)** 2026-12-16: 公開待ち 14 本の品質ゲートと審査記録を照合した。14 本とも blocker 0・PASS。審査記録の SHA-256 と今の本文が違うのは automotive-industry-transformation-map・livable-prefecture-composite-ranking・chicken-consumption-quantity・food-trio-prefecture-map の 4 本で、公開の前に差分の再審査をする (published を true に戻した値が記録と一致する本は再審査不要)。per-capita-income-gap は検索語の重なりの確認が先
- **観測 (2026-12-17)** 審査記録と本文が違っていた 4 本 (automotive・livable-prefecture・chicken・food-trio) を公開 R2 の値から再計算して審査し直し、4 本とも PASS (BLOCK・MAJOR 0)。公開の前に直せる MINOR: chicken の「牛肉も年7,300g以上」は大分が 7,299.6g、food-trio の「西日本の県は熊本だけ」は九州・中国・近畿に限る。per-capita-income-gap は GSC 12-13 週に検索語の重なりを確かめてから出す。年の古い記事の残りは是正キュー (data-refresh の段) が週次で扱う
- **変更 (2026-12-17)** 差し替え稿 14 本はすべて審査 PASS・検査 0 件で、残りは公開 (R2 の記事の上書き) の承認
- **観測 (2026-12-19)** 2026-12-19 note の公開記事の採点 (node .claude/scripts/note/audit-note-published.mjs --check) で stale_year が 6 本になり、上限 3 本を超えた。台帳 data/note/published-audit-latest.json (ef20cbc86)

### [CI-SKIPCI-HEAD-BLOCKS-PR-01] 自動コミットが develop の先頭に積まれるたびに develop→main の PR の必須検査が外れる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-09] [領域:管理] [待ち:承認]

- **担当工程** [S] `devops-runner` 自動コミット1件の必須検査と起動条件を照合。
- **事象 (2026-10-09)**: PR #1113 で、検査中に blog-auto-publish の outbox 掃除と、cloudflare・psi の日次計測の commit-back (いずれも skip-ci 指定) が
- **次**: ① commit-back が先頭になったら同じ head で必須検査を起動し直す workflow ② 必須検査を直前の非 skip-ci コミットの結果で満たす判定
  ③ commit-back を別ブランチへ集める、のどれを採るかを決める。
- **観測 (2026-11-18・PR #1285)**: 実コミット ac934b6b9 の PR 検査は全件 pass したが、AI 解説の日次出力 236540d33 (github-actions[bot] が GITHUB_TOKEN で push、skip-ci 指定) が先頭を取って BLOCKED。 (参照: #1282)
- **完了条件**: commit-back が先頭に積まれても、手で push し直さずに develop→main の PR をマージできる。
- **2026-11-30 オーナー判断 (判断表)**: 同じ head で必須検査を再起動。理由: PR #1113・#1285 で BLOCKED
- **観測 (2026-12-17)** 棚卸し: 最初の区切りは「commit-back を書く workflow の workflow_run (または schedule) から、開いている develop→main PR の先頭が skip-ci なら pr-quality-check.yml を workflow_dispatch で起動する案を設計し、既存 guard に足す差分を書く」。確かめ方: commit-back が先頭に積まれても手動 push なしに PR の Code Quality Check が付き、マージできる (次の発生時に実測)
- **観測 (2026-12-17)** pull_request_target は 2026-12-03 に撤去済みなので、それを前提にした案は使えない。別の起動方法から設計し直す
- **観測 (2026-12-17)** pr-skip-ci-head-guard.yml に、記録コミットが PR の先頭を奪ったとき品質チェックを起動し直す job を足した (develop)。残り: main 反映後、次に先頭を奪われた PR で必須チェックが付くかの観測
- **変更 (2026-12-17)** 検査を起動し直す job は develop で済み。main に入った後に、記録コミットが先頭を奪った PR で必須の検査が付くかを見る

### [JAPAN-METRIC-UNIT-AND-RATIO-01] /japan で意味を持たない昼夜間人口比率と、合計特殊出生率の単位「人」を直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-09] [領域:データ] [待ち:承認]

- **担当工程** [S] `ranking-ui-manager` 承認後に全国値の2指標で非表示条件と単位を確認。
- **済み (2026-10-21)**: 昼夜間人口比率は全国値が常に 100 なので `japan-catalog.ts` から外し、`placement-decisions.json` に rejected で記録した (市区町村のカタログには残す)。
- **残り**: 合計特殊出生率 (`data/metrics/total-fertility-rate.ts`) の unit が「人」だが e-Stat の単位は「‐」(単位なし) で、全国時系列の生成器 (`build-japan-series.ts`) がプレースホルダの単位を安全側で拒否する。表示単位を決める必要がある (「人」のまま生成器に単位なしとの対応を宣言するか、単位を表示しない形にするか)。**オーナーの判断待ち**。決まったら /japan に載せ直す (placement-decisions の blocked 行を消す)。R2 に残る `app/japan/day-time-population-ratio/series.json` の削除は R2 の保持ポリシーの手順で別に行う。
- **完了条件**: 上の 2 件が直り、/japan に意味のない系列が残っていない。
- **2026-11-30 オーナー判断 (判断表)**: 単位を出さない。理由: e-Stat の単位は「‐」
- **2026-11-30 (b922bd2c8)**: コードは直した (dry-run で 40 行・単位は空)。順に: ① main へ反映 (いまの本番コードは空の単位で図が落ちる) ② `data-refresh.yml -f metric=total-fertility-rate` ③ `generate-japan-series.ts --metric total-fertility-rate --source-mode official` と `app/japan/total-fertility-rate/` の push ④ `r2-maintenance.yml` の `retired-japan-day-time-population-ratio` を dry-run → 承認後に削除
- **変更 (2026-12-17)** コードは develop で済み。次の本番リリースの後に data-refresh と全国系列の作り直し、昼夜間人口比率の R2 の 1 ファイルの削除 (承認が要る) を順に行う

### [DATA-DV-CONSULTATIONS-01] 配偶者暴力相談支援センターの相談件数を都道府県の指標にする (人口 10 万人当たり)
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-23] [領域:データ] [待ち:承認]

- **担当工程** [S] `estat-researcher` 代表1年の都道府県別件数と人口分母の定義を照合。
- **2026-11-30 の棚卸し**: 次の 1 段: 県の行の設置主体の確認

- **経緯**: 新聞記事から拾った統計ネタ 3 件 (`DATA-SOURCE-NEWS-TOPICS-01`、2026-10-10 起票) を 2026-11-23 に仕分けた。国勢調査の確定値は X に投稿済み。日銀短観の業況判断 DI は見送った (支店ごとに対象地域が 1 県・複数県・地域ブロックとまちまちで 47 県がそろう公式の値が無く、日銀自身が支店間の水準の比較は適当でないと書いている。https://www.boj.or.jp/statistics/outline/exp/tk/faqtk06.htm)。残った DV 相談をこのカードにした。
- **事実 (2026-11-23)**: 内閣府男女共同参画局の「配偶者暴力相談支援センターにおける相談件数等」に、全国と 47 都道府県の相談件数・センター数の表がある (令和6年度: 全国 317 か所・127,796 件。https://www.gender.go.jp/policy/no_violence/e-vaw/data/pdf/2024soudan.pdf)。年度ごとの PDF で、2011・2020・2022〜2024 年度の URL を確かめた。県の行が県内の全センター (県と市町村の設置) の合計かは PDF に明記が無い。`/ranking/domestic-violence-consultations` は無い (404)。
- **次**: ① 年度ごとの PDF の県別の表の列がそろうかを確かめる。② 県の行の定義 (設置主体の合計か) を確かめる。③ オープンデータの台帳に登録し、人口 10 万人当たりの計算型の指標と合わせて作る (`data-provenance-standards.md` の 9 点セット)。
- **停止条件**: 相談件数は相談窓口の数と周知に左右される。県の比較で「DV が多い県」と書かない (指標の note に書く)。
- **完了条件**: 3 年度以上の 47 県の値が R2 に入り、ランキングページが公開されている。
- **進捗 (2026-11-25・64940742a)**: 内閣府の PDF (令和 4〜6 年度) から 47 県の施設数と相談件数を抜くパーサ `parse-dv-consultations.mjs` を足した (47 県の和が全国と一致。令和 6 年度は 317 か所・127,796 件)。県の行が県設置だけか市町村設置を含むかは PDF から読めない。残り: 設置主体の確認、取り込み、人口 10 万人当たりの指標、R2 への投入と公開。
- **変更 (2026-12-17)** 定義・取り込み・利用条件 (内閣府の利用規約 = 公共データ利用規約 1.0) の確認まで済んだ。県の行は県設置と市町村設置の合計 (317 か所に福祉事務所 116 などを含む)。残りは次の本番反映の承認の後に ingest-dv-consultations.mjs の 141 行を R2 へ置き、人口 10 万人当たりを計算して公開を確かめる

### [AUTHOR-PROFILE-UPDATE-01] 著者プロフィールを「土木系公務員退職者」に更新する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-19] [領域:サイト] [待ち:判断]

- **担当工程** [S] `strategy-advisor` 変更を決定した表現1件をBRAND-PROBLEM-FRAMING-FOLLOWUP-01と突合。
サイト・note・SNS の著者紹介の文言を揃える。経歴の書き方は本人に確認してから変える。（出典: obsidian の TODO マスタ ^t-0006 から移管・2026-10-19）

### [THEME-REDESIGN-FOLLOWUP-01] テーマのページの作り直し (少子高齢化の見本) で残したことと、見本の承認後の段 2〜4
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-12-12] [領域:サイト] [待ち:判断]

- **担当工程** [M] `theme-designer` 表示上位の未対応1テーマで章立てと指標の重複を検査。
- **分割順** 1テーマの章立て → 画面検証 → 週次の展開判断。一度に1工程だけ進め、検証結果を同じIDに戻す。
- **前提**: 計画は「先に 1 テーマを作り切り、基準をそこから取り出す」。少子高齢化 (`data/themes/catalogs/aging-society.json`) を 7 章から 4 章にし、共通部品 (タイルの期間・順位の並べ方・ピラミッドの目盛り・固定の章の帯・FAQ の 1 本化) を直した。東京都のページは 1280px で高さ 7,910→5,674px、h2 14→9。develop にあり本番には出していない。
- **段 3 の 10 週目も済み (2026-12-12)**: 地理的アクセス・地域サービス・家計の資産と負債を契約の範囲に収めた (baseline 1/5/5/4)。地理的アクセスは駅の章の埋め込みを駅へのアクセスの地図 1 枚にし、公共施設へのアクセスの地図 (`geo-public-facility-access`) はどのテーマからも使われなくなった (部品は登録簿に残してある)。県のページは 10,155→7,436px (390px)。地域サービスの単年の産業指標 (従業者数・純付加価値額など) は全指標へ回した。**次: 契約を外れるのは家計と食の支出 (17 章・違反 15) だけ。オーナーが分割するか (例: 食料・外食・飲料と酒・光熱と通信などに分ける) を決めてから作り直す。**
- **次**: ① 表示回数の順で次のテーマを portfolio.json から選ぶ。週 3〜5 テーマずつ作り直し、`[page-*]` の baseline を下げる (家計と食の支出 17 章・医療 13 章は先に分割を決める) ② theme-designer の opus 化と theme-critic の sonnet との比較は `npm run model-usage:canary` で、少子高齢化の作り直し前 (`packages/data-configs/src/theme-catalog/__tests__/fixtures/aging-society-before-redesign.json`) を課題にして決める ③ 週次の `quality-suite-weekly.yml` の Theme quality audit に `too-tall` と、超えたテーマだけの theme-critic を足す (段 4) ④ `ask-notebooklm.mjs` の見せ方の型に残る `ranking` (47 都道府県で比べる棒と地図) は 2026-10-31 の決定 (テーマは 1 地域を見せる) と食い違う。apply-design.ts での扱いを確かめ、型から外すか直す。
- **関連の深い指標の自明な組**: 本番の少子高齢化の 8 行のうち「15〜64歳人口割合 × 老年人口指数 (-0.95)」「15歳未満人口割合 × 年少人口指数 (+0.90)」は定義で決まる関係で、読者に新しいことを言わない。相関の生成 (`app/correlation/by-theme/<theme>.json` を作る workflow) で、分母・分子を共有する組を外す。完了条件: 少子高齢化の一覧からこの 2 行が消え、外した組の数を生成の出力に出す。
- **NotebookLM が使えない**: この Mac に `notebooklm` の CLI (`~/bin/notebooklm`・`~/.notebooklm-venv`) が無く、週次の notebooklm-seo は 2026-12-05・12-12 とも 10/10 が失敗。見本の調査は白書の公式ページの取得と Codex で代えた。CLI を入れ直し、ログインはオーナーが行う。完了条件: `ask-notebooklm.mjs` がテーマのノートに 1 問を聞いて答えを返す。
- **撮影の道具の誤り**: `capture-theme-page.mjs` は (a) `view: "tiles"` のグループの題をカードの見出しとして探して見つからず落ちる (tiles は題を描かない) (b) dev サーバーでは数値の取得の前に見出しを読み、切り替えのカードの題を取りこぼす。(a) は tiles を期待から外し、(b) は章の中のカードの描画を待つ。完了条件: 少子高齢化の作り直し後の dev で 5 幅とも exit 0。
- **観測 (2026-12-17)** 「関連の深い指標の自明な組」は実装済み: data/correlation/exclusions.json に定義で決まる 40 のまとまりを足した (年齢 3 区分、可住地と森林、教育費、自動車費、生活保護、下水道など)。今の公開一覧 440 行に当てると 86 行が外れ、少子高齢化の 2 行も消える。main に入ると correlation-refresh が作り直す。「撮影の道具の誤り」も直した: 題を描かないグループ (tiles・table・1 指標) を期待から外し、カードの描画を待ち、章が全部出る県のページを既定にした。本番の 3 テーマで 5 幅とも exit 0
- **観測 (2026-12-17)** ④ 見せ方の型から 47 都道府県の比較 (ranking) を外した。③ 高さの週次検査は、週次の page-quality がテーマの高さの上限をすでに見ているので足さない。② のモデルの比較は品質の不足が見つかるまで行わない
- **変更 (2026-12-17)** 道具と検査の残りは片付いた。残りは、家計と食の支出のテーマ (17 章) を分けるかの決定と、NotebookLM の入れ直しとログイン。推奨は、食料・外食・飲料と酒・光熱と通信に分けること

## 🟢 低 — 再開条件を満たしたら着手する

### [CODE-HELPERS-FOLLOWUP-01] 各ファイルで重複して定義している小さい関数を1か所にまとめ、増えるのを止める
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-12-25] [領域:管理]

- **担当工程** [S] `code-reviewer` `sha256`・`readJson` の定義を読み、同じ動きのものと、違いに意味があるもの (無いときの既定値・BOM・エラー文) に分ける。
- **現状 (2026-12-25 実測・テストを除く)**: 同じ名前の小さい関数を各ファイルで定義している。`parseArgs` 101・`readJson` 47・`sha256` 39 か所。CSV を読む自作の関数 (`parseCsv`・`parseCsvLine` など) は 18 か所あり、依存に入っている `csv-parse` を使わないものがある。`packages/ops/src` の中だけでも `sha256` を 7 ファイルが別々に export している。
- **困ること**: 直しが 1 か所で済まない。CSV は引用符・改行・BOM の扱いがファイルごとに違い、同じ入力で結果が変わりうる (実害の有無は未確認)。
- **次 / 順序**: ① 置き場を 1 つ決める (`packages/ops/src/` の下。素の node からも読める `.mjs`)。引数は Node 標準の `util.parseArgs`、CSV は `csv-parse/sync` を使い、自作を増やさない。② 新しい重複を止める検査を足す。既存の数を基準にした縮小専用で、`maintenance-debt` の検査に相乗りできるかを先に見る。③ 既存は、別の用で触ったファイルから置き換える。CSV は入力の実物で前後の結果を比べてから替える。
- **一緒に片付ける小さいもの**: `apps/web` と `apps/remotion` の `better-sqlite3` の依存は、ソースに import が無い (`apps/web/next.config.ts` の外部化の設定だけが名前を持つ)。消す前に、`packages/gis` と `.claude/scripts/lib/local-resources.mjs` (root に入った実体を読む) が動くこと、Workers のビルドが通ることを確かめる。
- **禁止**: 一括の置き換えをしない。依存を入れない CI の job で動くスクリプトに `csv-parse` などの外部の依存を足さない。
- **完了条件**: 共通の置き場と縮小専用の検査が PR CI で動き、新しい重複を足すと落ちる。`better-sqlite3` の 2 か所は、消したか、残す理由が書かれている。残りの置き換えはこのカードで追わず、検査の基準の縮小に任せる。
- 判断の経緯: `data/reviews/analyses/2026-12-25-repo-maintainability.md`
- **起票元** リポジトリの整理の調査
- **観測 (2026-12-25)** 実装済み (12/25・CI は未確認)。置き場は packages/ops/src/shared/node-io.mjs (sha256・readJson) で、5 ファイルを置き換えた。縮小専用の検査は maintenance-debt の LOCAL_HELPER に相乗りさせ、試しに重複を足すと止まることを確認した。better-sqlite3 は web・remotion から消し、型を使う gis に @types だけ足した。gis と local-resources のテスト、web の next build (CLOUDFLARE_WORKERS=true) は合格。残り: OpenNext がまとめる工程 (デプロイの CI) と、PR か develop の CI で検査が通ることを確かめて閉じる
- **観測 (2026-12-25)** 12/25 develop の CI 51751049531 が合格し、縮小専用の検査も CI で動いた。取り込んだ別の変更の重複 1 件 (audit-public-urls.ts の readJson) をこの検査で見つけて直した。残りは、次のリリースの deploy-workers.yml で OpenNext がまとめる工程が better-sqlite3 なしで通ることの確認だけ

### [AGRI-CENSUS-2025-01] 農業経営体数を 2025 年農林業センサスの値へ差し替える (県のランキングと市区町村ページ)
タグ: [コンテンツ品質] [種類:改善] [実行:機械] [起票:2026-12-24] [領域:サイト]

- **担当工程** [S] `data-ingester` 2025年農林業センサスの市町村別統計が e-Stat の API に載ったかを確かめ、載っていれば市区町村の生成器と県の指標を差し替える。
- **起点**: 2026-12-24 に公開した農業経営体数は、県別ランキング (agricultural-management-entity-count・原表 0001926004) も市区町村ページの「農業と漁業の担い手」も 2020 年の値。同日に statsCode 00500209 を surveyYears=2025 と「経営体数」で引いて 0 件だった。
- **対象**: `data/metrics/agricultural-management-entity-count.ts` と `packages/ranking/src/municipalities/build-city-producers.ts` (取り込みは `commute-flow-ingest.yml` の target=city)。
- **停止条件**: 市町村別の表がまだ無ければ何も変えず、確かめた日を追記する。
- **完了条件**: 県と市区町村の両方が 2025 年の値になり、47 県の合計が全国の行と一致し、本番のページに 2025 年と出る。
- **起票元** REGION-PROFILE-ROLLOUT-01

### [DEPS-DOMUTILS-4-01] domutils の脆弱性の警告 3 件を、cheerio の依存の衝突を解いて閉じる
タグ: [インフラ・計測] [種類:不具合] [実行:機械] [起票:2026-12-24] [領域:サイト]

- **担当工程** [S] `devops-runner` cheerio の新しい版か overrides で domutils を 4.1.0 以上に上げ、cheerio を使うスクリプトのテストを流す。
- **起点**: 2026-12-24 の Dependabot の run 51473046771 が失敗した。cheerio 1.2.0 が domutils ^3.2.2 を要求するため、修正版 4.1.0 へ自動では上げられない。開いている警告は #271 (high)・#270 (medium)・#267 (medium) の 3 件で、どれも開発用の依存 (scope: development)。
- **再現**: `npm ls domutils` で 3.2.2 が 1 本だけ入っていることが見える。
- **注意**: domutils 4 は大きな版の更新なので、overrides で上げる場合は cheerio・css-select・htmlparser2 が動くことを確かめる。
- **完了条件**: 3 件の警告が閉じ、cheerio を使うスクリプトのテストが通る。
- **起票元** Dependabot run 51473046771

### [BLOG-MUNI-ARTICLE-LINT-01] 市区町村の記事で出る照合の誤検知と、図の条件の行の桁区切りの崩れを直す
タグ: [コンテンツ品質] [種類:不具合] [実行:機械] [起票:2026-12-24] [領域:サイト]

- **担当工程** [S] `tdd-guide` 市町村の値を書いた記事で誤検知を再現するテストを足し、照合の対象から外す条件を決める。
- **照合の誤検知**: `article-factual-check.mjs` は、市町村の値を直前に出た県名の値とみなして県別データと比べる。記事 municipality-industry-concentration で 7 件の警告が出たが、本文の値は市区町村の元データと一致していた (2026-12-24)。
- **図の条件の行**: 図の見出しの括弧に「1,000人」と書くと、型の画像の条件の行が桁区切りの読点を区切りとみなし「1・000人」になる (同じ記事の作成中に観測)。
- **完了条件**: 市町村の値だけの文で誤った警告が 0 件になり、県の値の書き間違いは今までどおり止まることをテストで確かめる。「1,000人」がそのまま出るテストが通る。
- **起票元** municipality-industry-concentration
- **変更 (2026-12-25)** backlog:waits の担当名欠落を補い、市町村記事の検証を再開できるようにする。

### [VIZ-CANDIDATES-01] Muse の比較・可視化の案 9 件 (RESAS 引継ぎ・市区町村カルテ・多タブ等) を既存の章と比べ、pilot 1 件に絞る
タグ: [UI・UX] [種類:意思決定] [実行:対話] [起票:2026-12-20] [領域:サイト]

- **担当工程** [S] `theme-component-builder` 既存の章と同じ指標・比較軸がある案を除く。
- **起点**: Muse の週次提案 (2026-12-19) のうち、新しい比較・可視化の表示の案 9 件。#1409 人口増減のウォーターフォール・#1410 産業のスカイライン・#1411 特化係数・#1412 比較 UI・#1419 散布図と回帰 (RESAS を引き継ぐ案) と、#1422 市区町村カルテ (類似団体比較・偏差値バー)・#1423 前回順位差・急上昇表示・#1425 市区町村プロファイルのタブ・#1429 OWID 型の多タブと URL への状態の保存。
- **既にあるもの**: 自然増減率・社会増減率の指標、industry-specialization の章と employment-location-quotient 系の指標、/category/[key]/compare と /geo/compare、ランキングの CorrelationSection、MUNI-IJU-COMPARE-01。#1425 の指標 (elderly-single-person-households・foreign-population-*) は既にあり、新しく作るのはタブ UI だけ。#1422 の類似団体の定義は MUNI-PEER-DATASET-01 (有料データ一式) と同じなので、無料で出すかどうかをこのカードで決める。
- **次**: 9 件を既にある章・ページと 1 件ずつ比べ、足りない部分を 1 表にする。役割の重なり (#1412 と #1429、#1423 と #1452 の順位変動の原稿) を先に切り分ける。
- **禁止**: 検索の需要の根拠が無い案を、表を作る前に実装しない。
- **完了条件**: 9 件それぞれに「やる / やらない」がオーナーの判断で記録され、やるものは pilot 1 件に絞られて、指標・判定日・停止条件が書かれている。
- **起票元** Muse 週次提案 (2026-12-19)
- **観測 (2026-12-20)** 2026-12-20 このカードに Muse の #1409・#1410・#1411・#1412・#1419・#1422・#1423・#1425・#1429 を集めた (2026-12-20)
- **観測 (2026-12-20)** 2026-12-20 前提の確認: social-increase-rate は社会・人口統計体系 (A5301) の系列で 2019 年まで (ページに注記あり)、natural-increase-rate は 2024 年まで。#1409 の人口増減のウォーターフォールは、社会増減を 2020 年以降で出せる別の原典 (住民基本台帳人口移動報告など) を決めないと年がそろわない
- **観測 (2026-12-24)** 12/24 #1422 市区町村カルテのうち、産業17区分の割合と全国との差・人口の推計・通勤と引っ越しの相手先・農漁業の経営体は REGION-PROFILE-ROLLOUT-01 で市区町村ページに公開済み。類似団体との比較と偏差値は未実装のまま
- **観測 (2026-12-24)** 2026-12-24 RESAS の40分析を仕分けた (既にある14・公的統計で作れる10・今は作れない14・対象外2)。data/reviews/analyses/2026-12-24-resas-triage.md。pilot の推奨は市区町村ページの産業構成 (#1410・#1411 の市区町村版)。民営の純付加価値額17産業は配信・公開済みで、足りないのは並べて読み解く表示。着手前に、全産業合計・欠測の記号・計上のしかたを原表で確かめる。採否はオーナーの判断待ち
- **観測 (2026-12-24)** 2026-12-24 上の推奨を改めた。純付加価値は市の原表に全産業合計が無く欠測もあるので主役にしない。民営の従業者数 (2021年) は公開中の1,741市区町村すべてで17産業がそろい、合計も公表値と全件一致。案は全市区町村ページへの『どんな仕事が集まる町か』の追加 (構成・全国との比較・推移・1文)。県は既存の18業種の章を使い、ブログは全国横断の問いに絞る。着手はオーナーの判断待ち

### [SITE-SEARCH-PRECISION-01] サイト内検索で、2 語以上のとき関連の低い結果まで 1,000 件以上並ぶ
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-12-17] [領域:サイト]

- **担当工程** [S] `site-ux-manager` 下の 4 語で、並びを変えずに関連の低い結果だけを落とす条件を試算する。
- **起点**: Muse の提案 #1357。並び順は直っている (2026-12-17 の本番で「製造品出荷額 市区町村」の 1 位は市区町村ランキング、「子育てしやすい県ランキング」の 1 位は該当の記事)。種別とカテゴリの絞り込みもある。残りは件数だけで、2 語以上で引くと 1,769 件・2,047 件と、1 語だけ当たったページまで並ぶ。
- **試算 (2026-12-17)**: 全部の語を含むものだけにする (AND) と、「製造品出荷額」は 11 件に絞れるが、「製造品出荷額 市区町村」「空き家 市区町村」「一人暮らし 家賃 東京」「熊本 犯罪」は 0〜1 件になった。「市区町村」が「市区」と「町村」に割れ、種別の名前は検索の対象 (題と説明) に入っていないため。
- **次**: `apps/web/src/features/search/lib/search-core.ts` で、並びは今のまま、最上位の点数に対して低い結果を切る案と、全部の語を含む結果を先に出して足りない分だけ補う案を、上の 4 語と「子育て」で比べる。手元の索引には市区町村ランキングが入っていないので、本番の索引で試す。
- **停止条件**: 今 1 位に出ているページが外れる案は採らない。0 件が増える案も採らない。
- **完了条件**: 2 語以上の検索で、どの語も題・説明に無いページが並ばず、上の 4 語で 0 件にならない。
- **起票元** #1357
- **観測 (2026-12-20)** 2026-12-20 Muse #1444: サイト内検索の 0 件と言い換えの辞書 (週 10 件まで) を精度の改善の次の段にする
- **観測 (2026-12-25)** TRAFFIC-3D-01 / P1 12/26。既存の一致度判定を維持し、複合語・地域・単位・同義語・0件復帰を固定例で試験。上位3件、再検索、表到達と条件復元を TRAFFIC-READER-01 に渡す。検索語の生データを追加収集しない。
- **観測 (2026-12-25)** 実装済み・公開待ち (e245ef6a15・100e3bcb8c)。検索語を統計・地名・単位・年に分けて照らす。本番の索引 7,621 件で比べ、空き家 市区町村は 81 → 11 件 (上位 3 件は同じ)、製造品出荷額 市区町村の 1 位は総額、熊本 犯罪の 1 位は刑法犯認知件数。0 件は地域ページ・一覧・絞り込みの解除へ案内する。一人暮らし 家賃 東京の 1 位は肉と車の記事のままで、担当 B が確認中
- **観測 (2026-12-25)** 2026-12-25 固定した検索語で上位 3 件を前後比較し、「製造品出荷額 市区町村」「熊本 犯罪」「一人暮らし 家賃 東京」「豊田」を直した (e245ef6a15・100e3bcb8c・855c948995)。公開待ち。検索からの到達率は公開後 28 日で見る

### [HARNESS-SMALL-COSTS-01] Stop hook 6 本の起動と、増え続ける運用の記録 (効果が小さいので、次に触るときにまとめて直す)
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:管理]

- **担当工程** [S] `devops-runner` 台帳変更で再開。週次集計と再起票履歴を欠損させずに過去1か月の分割を試す。原票・現行の台帳への書き込みはしない。
- **照合基準** 12/15時点で約710KB。最終完了月別に8月73・9月44・10月109・11月222・12月57と未完8。分割前後でflow、再試行、隔離、review-cadenceの一致を検証。
- **事実**: Stop 1 回で node が 6 回起動する (起動だけで各 59ms。)
- **再開条件**: Stop hook か backlog-loop の台帳を次に変更するとき、または ledger.json が 1MB を超えたとき。
- **次**: Stop hook を 1 プロセスにまとめる。findings は前回の位置から読む。ledger の完了分を月ごとに分ける。旧置き場も 7 日で prune する。
- **完了条件**: 変更なしの Stop が 0.5 秒未満で、ledger.json が 200KB 未満。
- **進捗 (2026-11-25・339bff842)**: Stop の findings 検査が transcript を前回の位置から読むようにした (79MB で約 4 秒 → 2 回目以降 1ms)。残り: Stop hook 6 本の 1 プロセス化 (`.claude/settings.json` の登録の書き換えが要る)、ledger の月ごとの分割、旧置き場の 7 日 prune。完了条件の 0.5 秒未満・200KB 未満は未測定。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [LOCAL-DATA-CLEANUP-01] 手元データの期限切れ（.local）を片付ける
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run check-local-data] [起票:2026-10-19] [領域:管理] [待ち:判断]

- **担当工程** [S] `devops-runner` 期限超過候補1件を保管規則と照合し削除可否を提示。削除しない。
方針は `.claude/shared-policy/LOCAL-DATA.md`。

- **済み (2026-11-23)**: 申告 `.claude/shared-policy/local-data.json` に区分を足した。ビルドとテストの生成物・キャッシュ (`.wrangler`・`coverage`・`.husky/_`・テストの比較画像・`.local/muni-data-products/_cache` 1.1GB・`.local/r2-manifest`・`data/` の追跡外の写し) は再生成できるもの、エディタの設定は端末固有、`.env.local` と直下の `stats47-*.json` (GCP のサービスアカウントの鍵。git の追跡外) は秘密の値、各アプリの `.local/` は作業中の置き場にした。申告外は 89 件 → 11 件、上限超えは 583 件 → 241 件。
- **残り (オーナー判断)**:
  ① 済み (2026-11-23・オーナー承認): リポジトリ直下の `private/tmp/claude-501/...` (過去のセッションの試作の JSON・268KB) を消し、申告外は 0 件になった。
  ② 上限 60 日を過ぎた 241 件の内訳: `.local/authenticated-measurement` 123 件 (ログイン計測の生の記録。記録は週次で `data/` に残る)・`.local/image-staging` 72 件 (商品画像の下書き)・`.local/kindle-listing-revisions` 24 件・`.local/selection-backfill` 10 件・`.local/blog-imagegen` 6 件・`.local/authenticated-ci-public` 5 件・`.local/geo-content-pipeline` 1 件。採用した画像があれば Google Drive (`drive-archive.mjs`) へ移してから消す。
- **完了条件**: `npm run check-local-data` の申告外と上限超えが 0 件。
- **2026-11-30 オーナー判断 (判断表)**: 退避後に削除。理由: 記録は data/ に残る
- **観測 (2026-12-13)**: `npm run check-local-data` は申告外 0 件・上限超え 1 件 (`.local/authenticated-measurement/vault-key` が 83 日で上限 60 日)。鍵なので消さず、台帳の上限か種類の見直しが要る。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき
- **観測 (2026-12-17)** **観測 (2026-12-17)**: check-local-data は申告外 0 件、上限超え 1 件のまま。超えているのは vault-key だけで、週次の計測 (collect-local.mjs) が今も読む鍵なので消せない。申告 (.claude/shared-policy/local-data.json) でこの 1 件を『staging』から『secret』へ移せば 0 件になる。申告の正本は Obsidian vault 側にあり、このリポジトリの写しは手で編集しない決まりなので、正本の変更をオーナーが決めれば閉じられる。おすすめは移す。
- **変更 (2026-12-17)** 残りは鍵 1 件の区分を vault 側の正本で staging から secret へ移すかの判断だけ

### [BUILD-PERF-PHASE34] CI cacheと型検査重複の実験
タグ: [種類:改善] [実行:対話] [起票:2026-07-12] [領域:管理]

- **担当工程** [M] `devops-runner` 同じ条件のCI実行2回で型検査の重複時間とキャッシュを比較。
- **2026-11-30 の棚卸し**: 次の 1 段: job ごとの壁時間の計測

- **owner**: Claude Code
- **状態**: 未完了範囲はCIのbuild成果物再利用・変更種別ごとの検査分岐・短縮効果の実測。型検査の必須性を維持し、同一入力で合格したローカル検査は変更理由がなければ繰り返さない。
- **trigger**: 1本のPRで現行build jobの壁時間とcache sizeを測れるとき。
- **実測根拠（2026-09-13）**: PR964のCIはStatic Gates 533秒・Full E2E 522秒・Build Check 309秒の並行実行で、テストmatrixだけの修正でも全体build・型・unit・E2Eが再実行された。
- **次（実行順）**: ①jobごとの依存導入・build・検査・cache復元/保存の壁時間を測る。②コード・lockfile・生成設定・データmanifestの組を固定し、同じ入力の検証済みbuildを後続jobで再利用できるか試す。③アプリ変更、テスト変更、運用記録だけの変更に応じたrequired checksを設計し、無関係な全体buildの繰り返しを減らす。④同じscopeの前後時間と費用を比較する。公開R2を候補コードへ組み合わせるE2Eでは、カタログ変更の公開前後で期待値がずれるケースを別途検出する。
- **停止条件**: restore/save込みで短縮しない、cacheが過大、または検査を弱める場合は採用しない。
- **完了条件**: 変更種別ごとに必要な検査が必ず実行され、入力変更時のcache失効と失敗伝播を確認する。復元/保存込みの同条件比較で短縮が実測されるまで高速化完了とはしない。今回のリリースへCI構成変更を追加しない。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき
- **観測 (2026-12-25)** TRAFFIC-3D-01 / P2 12/27。TRAFFIC-WEB-PERF-01 の計測を受け、CI重複、未使用依存・画像、配信差分と再試行を精査。利用元と前後の時間を示せる改善だけ適用し、品質検査は保持。

### [SSOT-CONSOLIDATION-REST-01] 2026-10-06 の定数集約で見送った重複を、挙動の差を解消してから寄せる
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-06] [領域:管理]

- **担当工程** [S] `code-reviewer` 候補1の共有プロファイルの参照先を静的に比較する。ログイン操作は行わない。
- **背景**: 2026-10-06 (`77ba6e36a`・`eef2a0a1a`・`0098430a1`) にサイト識別子・都道府県コード・e-Stat URL などの直書き約 470 ファイルを正本参照へ置き換えた。
- **候補 (上ほど優先)**:
  1. Windows で別の Playwright profile を読む可能性がある絶対パス直書き: `.claude/skills/sns/publish-x/check-x-scheduled.ts`・`.claude/skills/sns/update-x-profile/update-x-profile.cjs` (publish-x と profile を共有するため見送った)。
  2. 県名の短縮処理: `@stats47/area` の `prefectureShortName` へ寄せた (北海道は落とさない)。残りは単一実装の検査 `packages/area/src/utils/__tests__/prefecture-short-name-single-impl.test.ts` の許可リスト 6 件 (縮小のみ。`packages/svg-builder/src/charts/bar-chart.ts:192` は北海道を「北海」にする) と、TS の正本を import できない `.claude/scripts` の .mjs 18 ファイル。
  3. スクリプトの小さな重複ヘルパー: JST 変換 27、getArg 52、fetchText 20、dotenv 読み込み 27、ブラウザ起動引数 16 (ISO 週は `SCRIPT-ISO-WEEK-UNIFY-01`、Google API の認証は `SCRIPT-GOOGLE-CLIENT-UNIFY-01`)。挙動の差を一覧にしてから共通化するか決める。
  4. データ表の重複: 県庁所在地の座標 3 か所 (精度差)、8・10 区分の地方区分。databook のカテゴリ名と migration-flow の FocusFile 変換は寄せ、港湾は 2026-11-11 に ges の写しを消して台帳 `areas.ports` を読む形にした (配布済みの xlsx は再生成していない)。
  5. remotion の一部・ges・migration-flow は `@stats47/area` などを依存に持たず県リスト等を再定義している (svg-builder と product-factory は宣言済み)。依存を足すか (package-lock の更新を伴う) を決める。
- **2026-10-26 の変更で未確認のもの**: 調査名は解決時にマスタ (`surveys.master`) で上書きしているが、`build-estat-provenance.ts` の出力に旧表記が残る。Kindle の単位検査 (`content-invariants.ts`) を `parseUnit` に変えたあと、既存の版の `verify-epub` は再実行していない。remotion の `shared/utils/choropleth.ts` と `features/geo-x/GeoInsightCard.tsx` は 5 桁の市区町村コードを県コードに寄せるようになったので、次にこの 2 つで画像を作るときに前の版と目視で比べる。
- **trigger**: 上のどれかを触る改修が入るとき、または同じ値の不一致で不具合が出たとき。
- **停止条件**: 寄せると出力 (表示文言・ファイル名・URL・画像ハッシュ) が変わるものは、変えてよいとオーナーが決めるまで寄せない。
- **完了条件**: 候補ごとに「正本へ寄せた」か「寄せない理由を正本の近くに書いた」かが決まっている。
- **2026-11-30 オーナー判断 (判断表)**: 候補 1 から順に。理由: 候補 1 は出力不変
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [KAKEI-EXPANSION-02] 家計調査2025 refreshと残品目
タグ: [種類:制作] [実行:ユーザー] [起票:2026-07-10] [領域:データ]

- **担当工程** [S] `data-ingester` オーナーの更新記録から残品目1件の未取得年を確認。
- **owner**: Claude Code
- **正典**: 切り口台帳 `data/surveys/lenses/kakei-chousa.json` (品目の採否は `data/estat/kakei-ledger/decisions.json`)。2025年次の都市表ID・コードの詳細は `.claude/skills/estat/references/household-expenditure-survey.md`。
- **到達 (〜2026-11-02)**: 2025年年報の公表を確認し (trigger 充足)、上位5品目と安全に接続できる指標を2025年表 (支出額 `0004023605`・数量 `0004023606`) へ更新して R2 に反映、PR #1205 を main へ統合した。旧表に残っていた 6 指標も新表へ移し、エンゲル係数・情報通信係数も 2025 年へ伸ばした。ネクタイ・ストッキングは 2025 年改定で統合されたので 2024 年が最終と注記。3 年平均は指標にせず、記事の接地器 `.claude/scripts/blog/fetch-kakei-city-average.mjs` (52 市・N 年平均) で扱う。流入上位の記事 (餃子・豆腐・カレールウ・もち・小麦粉) を書き直し、パンの 52 市 3 年平均の新記事を足した。
- **進み (2026-11-09)**: ① の流入上位 6 本 (チョコレート・すし・緑茶・即席麺・清酒・牛肉) は公開済み。続けて直近 4 週の GSC 表示順の上位 15 本 (京都の食卓・こんにゃく・給食費・豚肉・こんぶ・さつまいも・みそ・小麦粉・ミネラルウォーター・生うどんそば・鶏肉・アイス・福島の食卓・もも・チーズ) を書き直し中。残りは約 109 本で、同じ順で 15 本ずつ進める。書き直しで分かったこと: 本文が他の指標の順位 (外食・乾麺・醤油など) を引いている記事は、`refresh-article-data-years.mjs` が図の指標しか取り直さないので、他指標の順位も 2025 年で数え直す必要がある (福岡の家庭と外食の逆転が成り立たなくなり、醤油は g と ml を取り違えていた)。リンク先の `blog:udon-soba-food-culture-prefecture-map` は 2024 年の値のままで、リンク元の生うどんそばの記事と数値が食い違う。
審査と公開 (2026-11-13 完了): 11-10 に headless で書き直した 109 本は全部公開した (13 本は 11-10 の `63e744a78`、96 本は 11-13 に blog-critic の審査 PASS で公開 run `43422536777`・`43428818197`・`43434762670`)。退避ブランチ `wip/kakei-stale-rewrite-2026-11-09` は削除した。96 本の blog-critic の初回審査は PASS 20・REVISE 76 で、指摘の修正と再審査 (`blog-revise-fix`) の後に全本 PASS。headless の critic が PASS にした 30 本も初回 PASS は 9 本だけだった (差し戻しは題や結論が順位データと矛盾・題の約束に本文が答えていない、が主)。headless の PASS を公開の根拠にしない。費用の実測は full 審査 1 本約 16 万トークン、修正と再審査 1 本約 34 万、合計約 4,300 万。R2 の本文は 96 本とも新しい版だが、本番ページは 18 本が旧版のまま (`BLOG-ISR-STALE-ON-REVISE-01`)。
書き直しの道具の不足 (2026-11-09 の 15 本で実測): ① `refresh-article-data-years.mjs --apply` は `-dark.svg` を作らず gate が落ちる (`generate-article-charts.ts --slug` を続けて実行して補う) ② ランキング以外の図と派生図 (時系列・数量×価格) は「手作業」に回る ③ `build-kakei-quantity-price.mjs --base-dir` に絶対パスを渡すとリポジトリ直下の `var/` に書く ④ 本文に書く前年の値を data に置く場所が無く、quality-gate の `VALUE_MISMATCH` 警告になる。家計調査の市別の値は単年のぶれが大きい (前年比 50% 超が 846 件中 69 件) ので、単年の順位から構造を断定しない書き方を書き手に渡す。
- **次**: ① 題に旧年の値が残る記事の書き直しは完了した (11-13)。次の本番デプロイの後、旧版のままだった 18 本が新版になったかを確かめる。② 合算6件を個別照合し、分類変更5件は新定義に合わせて採否を決める。③ 記事URLの公開判定 (PR #1206) とデプロイ後の全体スモークの失敗 10 件 (変更前と同じ) は別途是正。
- **停止条件**: 未投入の2025値を公開ページへ書かない。3年平均を年次値の指標として代用しない。既存記事の年・図の更新はランキングの値が確認できてから行う。
- **完了条件**: 既存metricの年次更新を検証し、需要確認済みの追加候補だけが小バッチの投入判断に到達する。
- **進捗 (2026-11-24・aa3cb636d)**: ② は済み。合算 6 件を 2024 年の旧表と新表で 53 地域ずつ照合して不一致 0・欠測 0、分類変更 5 件は fr7.pdf の「統合する項目」で確かめ、「他の被服のその他」に系列の終わりを書いた。残りは ① 18 本の本番反映の確認と ③。
- **本番の確認 (2026-11-25)**: 11-13 前後の家計の記事 108 本で、公開 R2 の題と本番の `<h1>` を比べ、107 本が一致した。`natto-consumption-expenditure` だけ本番が 301 (→ `natto-consumption-east-west-divide` は 200)。元の「18 本」の slug は記録に無く特定できなかった。残り: ② 合算 6 件と分類変更 5 件、③ PR #1206 とスモークの失敗。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [AGENT-EFFORT-PIN-01] SEO の作業で使う 5 体の agent の effort を明記し、呼び元からの継承をやめる
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-12-12] [領域:管理]

- **担当工程** [S] `strategy-advisor` 既知のGSC課題1件で現設定の比較基準と合格条件を記録。
- **事実**: `gsc-analyst`・`devops-runner`・`improvement-triage`・`survey-curator`・`ranking-ui-manager` は frontmatter に `effort` が無く、呼び元のセッションの effort を継承する (`.claude/rules/model-prompting.md`「effort を継承させない」)。2026-12-12 の GSC の作業計画で、割り当てを gsc-analyst = high、ほか 4 体 = medium と決めた。
- **次**: `npm run model-usage:canary` で、答えが分かっている課題 (12-12 の GSC の未登録の診断) を使って現状と比べ、品質が落ちなければ frontmatter に `effort` を書く。モデルと effort を同時に変えない。
- **完了条件**: 5 体の frontmatter に `effort` があり、canary の比較結果が `.claude/state/metrics/prompt-evals/` に残っている。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [NOTE-LEDGER-FOLLOWUP-01] note 記事台帳への移行の後片付けと、private R2 を含む照合の定期実行
タグ: [エージェント・SSOT] [種類:改善] [実行:別環境] [検証:npm run note:article -- verify --deep] [起票:2026-10-13] [領域:チャネル]

- **担当工程** [S] `note-manager` 既存記事1本のIDを移行先と突合し記録漏れを確認。
- **済み (2026-11-14・11128deff)**: 週次台本 `note-circulation.sh` に `run ledger-r2-verify npm run --silent note:article -- verify` を足した (`--deep` と `--record` は付けない)。
- **残り**: (1) 次の土曜の `npm run weekly:audits` で ledger-r2-verify が Mac の S3 認証で実際に通ることを確かめる。(2) どのマニフェストにも載らない `note/` 配下の R2 オブジェクトを数える。既知は公開 R2 の `note/a-maximum-temperature/` (7 件) と、有料記事の公開 R2 に残る旧 `public.json` (75 件・読み手なし) である。削除するなら `r2-storage-design.md` の手順 (`r2-maintenance.yml` の allowlist) に従い、旧 `manifest.json` は `NOTE-PROVENANCE-BACKFILL-MANIFEST-01` が済むまで消さない。(3) Mac で `npm run note:article -- verify --deep` を 2 回続けて合格させたら `.local/note-migration-backup-20261013.tar.gz` を削除する。(4) `backfill-note-data-provenance.mjs` が書く source (`r2:app/ranking/<key>/values.json`) と `image-assets-audit.mjs` の `validateRankingProvenance` が要求する `app/stats/<key>/values.json` を、どちらに揃えるか決めて直す (backfill した a- 記事の保存のたびに RANKING_PROVENANCE_INVALID の警告が出ている)。(5) `data/note/cover-records/` は約 1,560 記事で 1MB に届く見込みなので、分割か保持方針を決める。
- **追補 (2026-11-14・`5b254f9a8`)**: 旧雛形 2 本 (A-laborwage-paid-leave-utilization-prefecture・A-laborwage-wages-by-industry-prefecture) を台帳から外したので、R2 の `note/stats47-note/` の 2 つの置き場 (各 5 ファイル・約 100KB、原稿に実データ未記入の差し込み枠が 10 箇所) が台帳から辿れなくなった。R2 で実在を確かめて消す (R2 の書き込みなのでオーナーの承認後)。
- **完了条件**: 週次の weekly:audits で ledger-r2-verify が合格として記録され、R2 の取り残しの件数と扱いが決まり、verify --deep の 2 回合格の後に控えが消えていて、provenance の source の食い違いが解消している。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [KABEUCHI-AGENT-01] サイトと収益化をエージェント相手に「公開壁打ち」できる型を作り、1回目をやる
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:戦略]

- **担当工程** [S] `strategy-advisor` 1つの読者課題を既存の批判的レビューで試し専用役の必要性を判定。
- **やりたいこと**: 運営者が相談者になり、エージェントを壁打ち相手（発想を広げる役）にして、stats47 のサイトと収益化の悩みに1時間で「その手があったか」を出してもらう。参考は GO 三浦崇宏×SHOGUN BURGER の公開壁打ち（The Solutions・2026-10-20 配信 https://pody.jp/player/IYyZ3oo32EztDR6WbOCS/YHBVBosHdRX59xygXsiM）
- **型（案）**: ① 悩みを2つまで聞く → ② 前提を読む（GA4・GSC・販売実績・共通事業方針・既存の戦略文書）→ ③ 第一印象を先に言う → ④ 質問で3〜4往復掘る → ⑤ 勝ち筋を4〜6個、すぐ試せる順に出す（各案に「読者の課題／HARM／支払う理由／需要の証拠か未検証／次の検証」）→ ⑥ 記録し、やると決めた案をカード起票
- **相手役（案）**: 発想を広げる役のほかに、収益の一手を断定する役・「それにお金払う？」と突っ込む読者役を並べるパネル形式も試す
- **完了条件**: 1回目を実施して記録が残り、型をスキル化するか（毎回呼べる形にするか）を決めている
- doboku-note にも同じカードを起票済み（同時に回す）
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: スキルにせず、1 回目を対話で実施して記録する / なし
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [NOTE-CIRCULATION-RECHECK-01] note→ランキング回遊の着地 session を note.com 経由で取り直す
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-27] [領域:管理] [待ち:ログイン]

- **担当工程** [S] `ga4-analyst` note経由の着地1件で記録済みの参照元とセッションを確認。
- **次**: GA4 サービスアカウント鍵のある PC で、その節の再現コマンドを /ranking/real-public-debt-service-ratio・/ranking/annual-sunshine-duration・/ranking/per-capita-prefectural-income-h27 に実行し、着地 session の合計を baseline (86/81/4 = 171、28日) と比べる。遷移先 note の view は dashboard 経路 28 日で置き直す。
- **完了条件**: `[target:]` に根拠付きの想定値を置いて improvements.md に戻すか、置けないなら本カードを削除して観測を打ち切る。起点記事 n04d95ae14bc1 の view 低下 (616 → 107) との対応も記録する。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [BLOG-WHITEPAPER-METRIC-GAP-01] 白書で残った放課後児童クラブの待機児童指標を確認する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト] [待ち:承認]

- **担当工程** [S] `theme-researcher` 放課後児童クラブの待機児童1表を既存指標と突合し取り込み可否を判定。
- **済み (2026-11-14・d8fad9579)**: 救急搬送の病院収容時間の型A の下書き `contents/blog/ambulance-hospital-arrival-time-prefecture-gap/` を published: false で作り、quality-gate と factual gate を blocker 0 で通した。
- **残り**: 救急の下書きを別プロセスの critic で審査し、REVISE なら直して review.md を PASS にする。headless の critic を使うか blog-critic agent を使うかは実行者が決める。
- **残り (判断・新記事か是正か)**: 交通事故死傷者 (`traffic-accident-casualties-per-population`) は公開済みの `traffic-accident-deaths-regional-risk` が事故件数と死者数で同じ主題を扱い、保育の待機 (`nursery-waiting-children-count`) は `waiting-children-progress`「16県がゼロ達成、残る待機児童」が同じ主題を扱っている。選択肢は (a) 新記事を 2 本書く、(b) 新記事は書かず、既存 2 記事の brushup で該当ランキングへのリンクと図を足す、の 2 つである。推奨は (b) で、根拠は同じ問いに答える記事が 2 本になると検索で食い合い、既存記事には既に表示の実績があることである。
- **残り (取り込み・放課後児童クラブの待機児童は取り込む)**: こども家庭庁「放課後児童健全育成事業 (放課後児童クラブ) の実施状況」の令和7年版 PDF (2025-12-23 公表・5月1日現在・毎年 12 月公表) の p32「利用できなかった児童数 (待機児童数) (対前年入り)」に 47 都道府県の人数と前年値がある。p29・p31 には登録児童数もあり、率にできる。ambulance-hospital-arrival-time と同じく `fetcherKey: 'manual'` と provenance (PDF の URL・ページ・列) で指標を作り、令和5〜6年版の PDF で過去年を足す。
- **残り (取り込み・特殊詐欺は見送る)**: 警察庁「令和6年における特殊詐欺及びSNS型投資・ロマンス詐欺の認知・検挙状況等について (確定値版)」(2025-05-23) では、都道府県別の件数は東京など上位の県の文中の記述だけで、47 都道府県の表は確認できなかった。都道府県警察は自県の件数と全国順位を個別に出している (兵庫県警の令和6年確定値など) が、47 本を集める取り込みは出典の形がそろわないため見送る。警察庁か警察白書の統計資料に 47 都道府県の表が見つかれば再検討する。
- **完了条件**: 救急の下書きが審査 PASS で outbox にあり、交通事故死傷者と保育の待機の扱いが決まって実行され、放課後児童クラブの待機児童の指標が取り込まれているか、取り込みのカードが起票されている。
- **オーナー決定 (2026-11-24)**: 推奨どおり (b) 新記事は書かず既存 2 記事の brushup でランキングへのリンクと図を足す を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: traffic-accident-deaths-regional-risk と waiting-children-progress の brushup を起こす
- **済み (2026-11-25)**: 救急の下書きを blog-critic で審査し、因果の断定を弱めて PASS にした (`3928e4f86`)。(b) を実行し、`traffic-accident-deaths-regional-risk` に死傷者数のランキングの図とリンク・交通量×死者数の散布図を足し、出典を確かめられない記述を外した (`f85633c9f`)。`waiting-children-progress` に待機児童数のランキングの図とリンクを足し、元データを失った図を R2 から作り直した (`3880d313a`)。3 本とも published:false で送り箱にあり、quality-gate blocker 0・ci-factual-gate 通過・critic PASS。
- **公開 (2026-11-25)**: 2 本の再公開は本番の h1 が新版になった。救急の新記事は R2 に公開し sitemap の一覧にも入れた (`b928413dc`) が、middleware の `isKnownPublished` はビルド時の一覧を読むので、本番は次の main へのデプロイまで 410 を返す。2026-11-25 のデプロイ (PR #1301・run 45516018452) の後に本番 200 と h1 を確かめた。残りは下の放課後児童クラブの取り込みだけ。
- **残り**: 放課後児童クラブの待機児童の指標の取り込み (上の「取り込み」の項)。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 11-24 オーナー決定で (b) 済み
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき
- **観測 (2026-12-17)** **完了できる所まで済み (2026-12-17)**: 放課後児童クラブの待機児童数・登録児童数・登録児童100人当たりの待機児童数を 2022〜2025 年の 4 年分で取り込めるようにした (packages/ops/src/open-data/ingest-after-school-clubs.mjs、workflow external-metric-ingest の after-school-clubs)。47 県の和は各年の総合計と、2023〜2025 年は報告書の県別マップと全県一致した。残り: 次の本番リリースの後に external-metric-ingest を after-school-clubs で dry run → dry_run=false で動かし、calculated-stats で登録児童100人当たりを作る。完了条件は 3 指標の本番ページが 200 で値が出ること。
- **変更 (2026-12-17)** 指標の定義と取り込みは終わった。値を R2 へ上げる workflow は main の定義で動くので、次の本番リリースの承認を待つ

### [NOTE-KAKEI-GYOZA-DRAFT-01] 家計調査の「餃子日本一は数え方で変わる」の note 原稿を台帳に登録し、カバーと本文の保存をそろえる
タグ: [SNS・マーケ] [種類:制作] [実行:別環境] [起票:2026-11-02] [領域:チャネル] [待ち:ログイン]

- **担当工程** [S] `note-manager` 餃子原稿の年と地域を1表で突合し台帳登録の可否を確認。
- **状態 (2026-11-02)**: 切り口「定義を読む」「都市の間で比べる」から作った無料記事の原稿が作業場 `docs/31_note記事原稿/b-kakei-gyoza-52cities/` (draft.md・chart-data.json。gitignore) にある (Mac の作業場。会社の Windows PC には無いことを 2026-11-13 に確認)。agent が記事台帳 `data/note/articles.json` に下書きとして登録したが、カバーの台帳 (`note:assets:validate` の cover catalog coverage) と本文の R2 保存が無く検査が落ちたため、登録は取り消した。同じ題材の記事は 2026-09-06 に公開済みなので、別稿としての差 (52 市・3 年平均・冷凍とテイクアウトの範囲) を確かめてから進める。
- **次**: ① 既存の公開記事との重複を確かめる ② `npm run note:article` の手順で台帳登録・本文保存・カバー作成をそろえる ③ note-critic の審査。
- **完了条件**: 台帳・カバー・本文の保存がそろい、`npm run note:assets:validate` が通る。公開はオーナーの承認後。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [CONTENT-PUBLIC-WORKS-FISCAL-01] 「公共事業は無駄か」を、都道府県の土木費・普通建設事業費と財政指標の関係で確かめて記事にする
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-07] [領域:サイト] [待ち:承認]

- **担当工程** [S] `analysis-critic` 土木費と普通建設事業費の重複範囲を1年分確認。
- **2026-11-30 の棚卸し**: 次の 1 段: 財政指標が e-Stat で取れるかの確認

- **起点**: issue [#1245](https://github.com/uruhayato373/stats47/issues/1245)（切り口・一次資料）。
- **確かめる関係（どれも未検証の仮説）**: ① 1人あたり普通建設事業費 × 財政力指数（財政力が弱い県ほど高い） ② 1990年代の普通建設事業費 × 今の実質公債費比率・将来負担比率（時間差のある正の相関） ③ 経常収支比率 × 土木費の構成比（負の相関） ④ 地方交付税への依存 × 普通建設事業費（正の相関）。面積あたりの値も並べ、面積・地形という共通の原因と見分ける
- **次**: ① 財政指標（財政力指数・実質公債費比率・将来負担比率・経常収支比率）と目的別歳出の土木費が都道府県別・年次で取れるかを、e-Stat の社会・人口統計体系と総務省「地方財政状況調査」で当てる ② 1990年代まで遡れる系列を確かめる ③ 取れた分で散布図を作り、記事の軸を1本に絞る（第一候補: 1990年代の1人あたり普通建設事業費 × 今の実質公債費比率）
- **注意**: 災害の年（東日本大震災後の岩手・宮城・福島など）は外れ値になるので複数年の平均で見る。都道府県の決算だけでは市町村の道路・下水道が抜ける。相関を因果として書かない
- **完了条件**: 仮説①〜④の判定（支持・棄却・データ不足）を根拠のデータと一緒に issue #1245 に残し、記事を1本公開する
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき
- **変更 (2026-12-17)** 4 仮説を判定した (2026-12-17)。② 1990年代の建設費と今の借金の重さは r=-0.05 で棄却、①④ は人口あたりの値だけで支持、③ は弱い支持。根拠は data/reviews/analyses/2026-12-17-public-works-fiscal.md。下書きは contents/blog/public-works-debt-burden-prefecture (published: false・quality-gate の止める指摘 0)。残りは記事の公開と issue #1245 への判定の投稿で、どちらも外に出るので承認を待つ
- **観測 (2026-12-17)** **審査 (2026-12-17)**: blog-critic は PASS (初回の止める指摘 1 件と重い指摘 4 件は解消)。公開の承認が出たら、最後の項目「図と同じ値から計算しました」を「同じ元データから計算しました」に直し、その 1 句だけ再確認してから published: true にする

### [SKILL-AGENT-RULES-TO-CHECKS-01] skill と agent の定義を、短い規則と機械の検査へ作り替える
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-10] [領域:管理]

- **担当工程** [M] `devops-runner` 手順書1本で残る文章規則を抽出し検査で判定できる項目を1つ選ぶ。
- **2026-11-30 の棚卸し**: 次の 1 段: 置き場を説明する定義の数え上げ (棚卸し表)

2026-11-10 のオーナーの方針: 文書が古くなったり書きすぎたりして agent の判断が増えるなら、短い規則とテスト・機械の検査で守る。データの置き場は `LEDGER-DB-UNIFY-01` でこの形にした (規則 3 行 + `check-datasets`)。skill (`.claude/skills/**/SKILL.md`) と agent (`.claude/agents/*.md`) の定義は範囲が別なので、ここで扱う。
- **次**: 置き場・形・手順を文章で説明している定義を数え (`LEDGER-DB-UNIFY-01` の移行で `RETIRED` が指した文書が最初の材料)、検査へ移せる規則と、消せる説明を分ける
- **禁止**: 検査を作らずに文章だけを消さない (規則が消える)
- **完了条件**: 対象にした定義ごとに、規則が検査かテストに移り、説明の節が消えている
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [DOCS-GOVERNANCE-GAPS-01] 検査の外に溜まった文書 (skill の監査全文・散った設計文書・memory の戦略重複・古い実装計画) を片づけ、検査の範囲に入れる
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run docs:check] [起票:2026-11-13] [領域:管理]

- **担当工程** [S] `knowledge-curator` 監査全文1件の正しい移動先と参照元を確認。
- **2026-11-30 の棚卸し**: 次の 1 段: 残り 2 のデザインシステムの統合

- **済み (2026-11-14・`72eb83f94`)**: 監査とレビューの全文 41 件を data/{themes,surveys,seo}/ へ移し、カタログ 5 行と GOVERNED を足した。
- **済み (2026-11-14・`de05d4afa`)**: 文書と現物のずれ 7 点のうち 6 点半を直した。
- **済み (2026-11-14・`483847b0a`)**: `CLAUDE.md` の定期レビューの置き場の 1 行を `data/<取得元>/` に合わせた。
- **済み (2026-11-14・`550309b88`)**: `setup-memory-symlink.mjs` を `.claude/scripts/lib/` へ移し、DG088 の許可リストを型検査の設定 2 件だけにした。
- **残り 1**: 移した 41 件 (`data/{themes,surveys,seo}/` の監査・レビュー全文) の保持期間が未決である。未完了の対策をカードへ拾い、全文を減らす。portfolio・実験台帳・管理画面が個々のファイルを読んでいるので、読み手を先に確かめる。
- **残り 2**: `.claude/design-system/` の 4 文書を `docs/01_技術設計/04_デザインシステム.md` へ統合する (agent 3 件・skill 2 件・rule 2 件・検査 1 件が参照している)。
- **残り 3 (判断)**: 実装計画 43・44・45・47 を統合するか削除するかを決め、実装計画の INDEX に入れる。4 件とも related_backlog が null で、docs:check が DG042 の warning を出している。
- **残り 4**: 「docs/ の Markdown が文書の台帳に無い」検査を足す。文書の台帳を 1 本にする `STRATEGY-LEDGER-JSON-01` の段 4 の後に行う。
- **残り 5 (main 反映後の確認)**: `550309b88` が main に入ったら `sns-weekly-report.yml` を手動で起動し、レポートが `data/sns/weekly-reports/` に書き戻されることを確かめる。日曜 21:00 (JST) の定期実行は main の workflow 定義で develop のスクリプトを動かすので、develop だけ先に進んだ状態で日曜を挟むと、main の定義が旧置き場を `git add` して「変更なし」で抜け、その週のレポートが残らない。挟んだ場合は、反映後に対象の週を指定して手動で起動して補う。
- **残り 6 (判断)**: `data/blog/winning-pattern-reports/` と `data/sns/` の定期レポートの保持期間が未決である。今は prune-state-snapshots のテストに「消さない置き場」として宣言してある。選択肢は、消さずに残す (今のまま) か、RETENTION_POLICIES に件数の上限を足すかの 2 つ。推奨は今のままで、根拠は、週次レポートが 1 件 2 KB 前後で年 52 件にとどまり、週次レビューが前回との比較に過去分を読むことである。
- **完了条件**: 残り 1・2・4・5 が済み、残り 3 と残り 6 の判断が入っていて、`npm run docs:check` と `npm run check-datasets` が通る。
- **進捗 (2026-11-25・f2e1f7303)**: 残り 2 は済み。`.claude/design-system/` の 4 文書を `04_デザインシステム.md` へ統合して消し、参照 (agents・skills・rules・README・検査の文言) を直した。残り 1・3・4・5・6 は未着手。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき
- **観測 (2026-12-15)** npm run docs:check:all は79テスト通過後に --fail-on-warn で停止。errors 0 / warnings 11。DG030、DG042（実装計画42〜47）、DG077、DG080、DG086、DG093。SNS文書のリンク・コード参照は通過。残り5の週報手動起動はSNS停止中のため再開判断後に限定。
- **観測 (2026-12-25)** TRAFFIC-3D-01 / P1 12/25〜27。提案§6の7項目を docs・rules・スキル・担当定義・記憶から全件照合。古い掲載数の説明、監査日、参照先を生成元から修正。統合判断は DOCS-CONSOLIDATION-2026-12 に戻し、リンクと文書検査を通す。
- **観測 (2026-12-25)** 消えたファイル・規約への参照と、D1 時代のスクリプトの説明を直した (ea68c5c8cc・c9ba2f821d・5c976dac9a)。削除の候補は .claude/memory/project_redesign_bundle.md と manage-theme-portfolio/reference/theme-guidance-implementation.md の 2 件で、消していない

### [STRATEGY-LEDGER-JSON-01] 戦略文書の表・値・決定を `data/` の JSON 台帳へ移し、管理画面が台帳を描く形にする (8 段)
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-11-13] [領域:戦略]

- **担当工程** [M] `strategy-advisor` 事業戦略の表1枚を既存台帳と突合して未収録の列を特定。
- **2026-11-30 の棚卸し**: 次の 1 段: 段 4 の文書台帳の 1 本化

- **済み (2026-11-14・414b30d4e)**: 段 3 として、事業計画の見出しを台帳 business-plan.catalog へ移しました (2026-12-03 に台帳ごと廃止)。
- **残り (段 2 の続き)**: .claude/todo/todo-standards.md の [領域:X] の行は、まだ「§5 の領域表」を指しています。doboku-note と同じ文の規約なので、両方のリポジトリへ同じ差分を当てて台帳 business.domain-stances を指すように直します。.claude/todo/monthly.md の参照は、次の /monthly-plan の上書きで直します。
- **残り (段 4)**: 文書の台帳 (business-plan.documents・2026-12-03 に廃止) を 1 本にまとめ、02 §9 と各文書の「関連ドキュメント」を寄せます。/docs と /strategy/policy をナビに載せます。domains.ts の readDocument の基点を引数にして、改善ログ 7 本と週次・月次レビューの全文を管理画面で開けるようにします。
- **残り (段 5)**: data/business/monetization.json (収益モデル・ページ種別の責務・ゲート・チャネル配分) と data/business/decisions.json (02 §3.1 の日付つきオーナー決定) を足します。ゲートと行政検証の段階は、STRATEGY-GATE-TABLE-01 と STRATEGY-GATE-ADMIN-PILOT-01 の禁止に従い、聞き取り台帳から導ける値を手で写しません。
- **残り (段 6)**: data/business/{project,audiences,competitors}.json を足し、01・03・04 と 02 §2.1・§2.2・§3.6 にある重複した表を消します。競合は 03 の版を元にします。
- **残り (段 7)**: data/business/traffic-roadmap.json を足し、閾値を KPI の id に refs で結びます。
- **残り (段 8)**: data/sns/{platform-specs,profiles,content-plans}.json を足し、docs/10_SNS戦略/ の 02・04・05 を廃止して、update-x-profile.cjs を台帳読みに替えます。data/note/series.json に編集シリーズ A〜D の定義を足します。
- **禁止**: docs/00 の 4 本を廃止せず、見出しと番号も変えません (「事業戦略 §5」の形の参照が 60 か所以上あるため)。data/ の既存フォルダを改名しません。管理画面に編集機能と専用の部品を作りません。
- **完了条件**: 戦略の文書に機械が読む表が残っていないこと。npm run docs:check の DG073〜083 が台帳読みで同じ判定を返すこと。管理画面の戦略区分からすべての台帳を開けること。各段は 1 PR とし、台帳・Schema・カタログの行・管理画面の表示・Markdown の表の削除を 1 組にします。
- **進捗 (2026-11-25・3484be48b2)**: `todo-standards.md` の `[領域:X]` の語彙の参照先を台帳 `business.domain-stances` にした (doboku-note 側の同文コピーは未反映)。KPI の M3・M6・M12 の目標値は同日のオーナー決定で消した (段 5 の前提)。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [DATA-SCHEMA-FOLLOWUP-01] data/ の型と Schema の二重管理・Schema の無い作業状態・寿命の残り
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-11-22] [領域:サイト]

- **担当工程** [S] `code-reviewer` 決定済みの案(b)を1台帳に当て、型とSchemaの差を検証する。
- **済み (2026-11-22・develop・未 push)**: 外部キー 54 本を `config/datasets.mjs` に宣言 (231 → 285 本。)
- **① 型と Schema の二重管理 (オーナー判断)**: `data/` の JSON を読む 168 の読み込み口のうち 131 が手書きの型へ `as` でキャストし、Schema から型を作る仕組みが無い。案 (a) Schema から型を生成して手書きの型を置き換える (json-schema-to-typescript などの依存が 1 つ増える)、案 (b) 手書きの型は残し、型と Schema の項目の一致をテストで固定する (`packages/data-configs/scripts/generate-metric-schema.ts` と同じ考え方)。
- **② Schema の無い作業状態の残り**: コードが読むのに Schema の無い state・series が約 40 行。うち `affiliate.audits` (`data/affiliate/{name}-latest.json` の 9 ファイルが別々の形) と `search-growth.state` (3 ファイル・14MB が別々の形) は 1 つの Schema にできないので、行をファイルごとに分けるか `oneOf` にするかを決める。`affiliate.catalog` は書き手が 2 本 (`affiliate-status.mjs --write`・`affiliate-apply.mjs --commit`) で、afb の項目の識別子が書き手によって `pid` と `promotionId` に分かれる (afb 118 件のうち 19 件が両方を持つ)。識別子を 1 つにそろえてから書き手に形の検査を入れる。
- **③ 書き手と実データの食い違い (2026-11-22 の Schema の引き締めで見つけた分)**: `data/seo/improvement-log.json` の 2026-11-14 の `lastReview`・`reviews[]` は `note`・`reason` を持ち `period`・`snapshotHash` が無い手書きの行で、書き手 (`packages/ops/src/search-growth/lib/keyword-cycle.mjs`) はこの形を書かない。`data/affiliate/affiliate-catalog.json` の moshimo の履歴 16 行 (2026-07-28) は `status` が無く、今の書き手はこの形を書かない。どちらも Schema は任意の項目として受けている。
- **④ `note.dashboard` の寿命**: ファイル名が集計期間の開始日で始まる (`2021-05-01_2026-09-11_<取得時刻>.json`) ので、名前で並べて古いものを消す今の寿命の仕組み (`prune-state-snapshots.mjs`) では、取得の新しい全期間のファイルから消えてしまう。取得時刻で並べる形を寿命の仕組みに足すか、ファイル名を取得時刻から始める形に変えてから寿命を付ける (21 ファイル・8.1MB)。
- **完了条件**: ①の方針が決まり、型と Schema のずれが機械で検出される。②の 2 行が Schema を持つ (または行が分かれる)。`npm run check-datasets` と `npm run type-check` が通る。
- **追補 (2026-11-22)**: 11-22 に足した参照 `sns.buzz-map-specs` の `spec.data.values.$keys` → `areas.cities` が、`no-station-muni.json`・`towns-villages.json` の cityCode 01695〜01700 (北海道の北方領土の 6 村) で警告になる。areas.cities に無いのが正しいなら、spec から外すか参照の `where` で除く。
- **2026-11-30 オーナー判断 (判断表)**: (b)。理由: (a) は依存が 1 つ増える。(b) は既存と同じ考え方
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [KAKEI-PRODUCTION-REMAINS-01] 家計調査の展開の制作の残り (貯蓄・負債のテーマ・県ページの品目・note のカード・楽天の枠)
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-22] [領域:サイト] [待ち:承認] [待ち:ログイン]

- **担当工程** [S] `theme-designer` 貯蓄・負債1テーマで調査母集団と年の適合を判定。
- **2026-12-04 前提の変更**: アフィリエイトは停止中なので、楽天の枠の作業は進めない。
- **2026-11-30 の棚卸し**: 次の 1 段: ① 貯蓄・負債テーマの原典の確認

- **起点**: CONTENT-KAKEI-EXPANSION-01 を反映だけに絞ったときの残り (2026-11-22)。
- **次**: ① 貯蓄・負債のテーマが 2019 年の全国家計構造調査だけ ② 県ページの食の品目が 47 県共通の 6 品目 (area-databook-designer の判断) ③ `KAKEI-MULTIAXIS-01` の残り 1 件 (貯蓄・負債の都市比較) ④ `b-kakei-expense-*` 10 本の note に有料 note のカードとマガジンへのリンクを足すか (#1064。note の編集はオーナー承認) ⑤ 楽天の枠の「納豆」の詰め込み出品の扱い。サービスと家賃の 7 指標の改名はオーナーの保留のまま。
- **停止条件**: 年次値と 3 年平均、県庁所在市と県全体、支出額と購入数量を混同する候補は公開しない。薄い記事を作らない。
- **完了条件**: ①〜⑤ がそれぞれ実装されたか、見送りの理由が書かれている。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき
- **観測 (2026-12-17)** **5 件の判定 (2026-12-17)**: ① 済み。テーマ household-assets-debt は家計調査の貯蓄・負債編の毎年の値 (2002〜2025 年、県庁所在市) を主役に持ち、4 指標のランキングも本番 200。② 見送り。県ページの食の節は 47 県を同じ 6 品目で比べるためのもので、県ごとに違う品目は同じページの『全国上位』『全国下位』の節が出している。③ 済み。①の指標が都市の比較を兼ねる (KAKEI-MULTIAXIS-01 は 11-24 に完了)。⑤ 見送り。12-04 からアフィリエイトを停止している。残りは ④ だけ: 無料の b-kakei-expense-* 10 本の note に、有料 note のカードとマガジンへのリンクを足すか。おすすめは足す (note の編集とログインが要る)。
- **変更 (2026-12-17)** 残りは無料 note 10 本へ有料 note のカードとマガジンのリンクを足すかだけで、note の編集はオーナーの承認が要る

### [SCRIPTS-TO-PACKAGES-01] パッケージのスクリプトが .claude/scripts の道具を呼ぶ 12 ファイルを片付ける
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:node .claude/scripts/lib/check-claude-boundary.mjs] [起票:2026-11-19] [領域:サイト]

- **担当工程** [M] `code-reviewer` 依存1本の呼び出し先と参照元を列挙し移動後のテストを指定。
- **2026-11-30 の棚卸し**: 次の 1 段: 例外 11 ファイルのうち 2〜3 ファイルを移す

- **済み**: アプリと packages が読む `.claude/scripts` の部品 69 を packages へ移した (2026-11-19 リリース・PR #1288)。
- **次**: 基準 `.claude/config/claude-boundary-baseline.json` の理由が「減らす対象」の 11 ファイル (`packages/ai-content/src/scripts/{generate-blog-article,generate-parallel,write-blog-batch,write-blog-headless}.ts`・`packages/data-configs/scripts/{build-estat-availability,validate-business-plan}.ts`・`evidence/japan-zue.ts`・`packages/r2-storage/src/scripts/r2-key-classes.ts`・`packages/r2-storage/vitest.config.mts`・`packages/ranking/src/scripts/audit-survey-taxonomy.ts`・`apps/web/scripts/export-yoy-timeseries.ts`)。呼ぶ側を `.claude/scripts` へ移すか、呼ばれる道具を packages へ移す。記事の lint・e-Stat の API 層・Google 接続は SCRIPTS-TO-PACKAGES-02 で packages/ops へ移したので、それを呼んでいた行は import を書き換えるだけで消せるものがある。
- **次 (2) テーマの取り込みの残り 23 本 (2026-11-22 実測)**: `.claude/scripts/themes/` に `ingest-*.mjs` 23 本と `stage-theme-expansion.mjs` (合計 1.88 万行。最大は `ingest-energy-gender.mjs` 2,657 行) が残り、同じ種類の 26 本は `packages/ops/src/themes/` にある。2026-11-19 の移動 (`df05bfbd2c`) は「テストが読む本体」を基準にしたので、テストの無い取り込みの CLI が残った。テストを書く回に `npm run claude:scripts:move` (`keepEntry: true`) で移す。指標の定義 (`data/metrics/*.ts`) と出典台帳 (`data/themes/sources/*.json`) が旧パスを名指ししているので、旧パスに入口を残し、定義のファイルは書き換えない。
- **停止条件**: 移した部品を使う週次の workflow を、移すたびに動かして確かめる。
- **完了条件**: 基準に残る行が恒久の例外 (品質のゲートの基準・パスを入力として持つだけ) だけになる。テーマの取り込みは `packages/ops/src/themes/` に 1 か所にまとまり、`.claude/scripts/themes/` には入口だけが残る。
- **進捗 (2026-11-25・28dd17db6)**: `apps/web/scripts/export-yoy-timeseries.ts` を消し、`yoy:build` の script から `build-yoy-timeseries.cjs` を直接呼ぶ形にした (基準は 34 → 33 行)。「減らす対象」の残りは 10 ファイル。
- **変更 (2026-12-15)** 2026-12-15 の棚卸しで 🟡 → 🟢。この作業で検索・収益・表示の誤りがどれだけ良くなるかの実測が本文に無く、実行待ちの上限 (30 枚) に入れる根拠が無い。戻す条件: 実測の根拠が付いたとき、ほかのカードの前提になったとき、月次計画で重点に選んだとき

### [KAKEI-MARKET-SIZE-PILOT-01] 品目 × 地域の「1 世帯あたり支出と推計市場規模」のページを 10 品目ほど試し、検索と記事への送客を 8 週測る
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:サイト]

- **担当工程** [S] `theme-designer` 需要を確認後に1品目で世帯支出と推計の計算条件を明示。
- **起点**: 公庫の創業の手引は「世帯数 × 1 世帯あたり消費額 × シェア」で売上を見積もる例を示し、材料に e-Stat の家計調査を挙げている。
- **前提**: `KNOWHOW-SUBSIDY-EVIDENCE-01` の判定の後に始める (1 つずつ試す)。採否は `SUBSIDY-EVIDENCE-STRATEGY-01`。
- **ページの形**: 主役は品目別の 1 世帯あたり支出 (出典・年次・対象の世帯区分つき)。市区町村の世帯数を掛けた推計は「上限の目安」として並べる。利用者が自分の商圏の世帯数とシェアを入れる計算欄を付ける。「市区町村の市場規模」を主役にしない。
- **弱点と対処**: 家計調査の品目別の値は 52 市 (県庁所在市と政令市) だけ。ほかの市区町村は県庁所在市の値で代えるか按分する推計になるので、「推計」と方法を値のそばに書く。世帯区分をそろえる。市区町村は商圏より粗いので、これだけで売上の予測は作れないと書く。
- **次 (実行順)**: ① 品目を選ぶ (創業の多い業種に当たるもの: パン・外食・理美容・菓子・コーヒーなど。既存の家計調査ページの検索語と重ねて決める) ② 世帯区分と推計の方法を決めて `packages/` の既存の家計調査の指標に乗せる (新しい取得は増やさない) ③ 雑学の読者向けの既存ページとは別の入口として出す (事業戦略 §4.6: 雑学の流入を商品へ流す前提を置かない) ④ `nav_click` で記事への送客を数える。
- **判定 (提案値)**: 続ける = パイロットのクリックの合計が既存の家計調査ページ 1 本あたりの中央値以上で、有料記事への送客が月 10 クリック以上。やめる = 中央値の半分未満。広告の収入では評価しない。
- **完了条件**: 8 週のクリック・検索語・送客が記録され、品目を広げるか・やめるかを決めた。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 前提カードの判定の後。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す
- **統合 (2026-11-30・WAGE-RULE-PAGE-01)**: 拡張候補: 賃上げ要件の地域別最低賃金 (+30〜50 円) と物価上昇率のページ。物価の指標が要領に定義されていない。このカードを再開したときに作るか決める (11-30 判断で今は作らない)
- **(WAGE-RULE-PAGE-01) 2026-11-30 オーナー判断 (判断表)**: 作らない。理由: 再開条件が未成立。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [BLOG-LIVABILITY-PURPOSE-SERIES-01] 「住みやすい県ランキング」を目的別 (子育て・老後・一人暮らし・移住) に分けたシリーズを作るか決める
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **担当工程** [S] `blog-seo-strategist` 既存記事の是正後に子育て目的の検索語1群の重なりを確認。
- **検索対象** /blog/livable-prefecture-composite-ranking
- **証拠 (GSC 2026-W42)**: 「住みやすい県ランキング」2,229・「住みやすさランキング 都道府県」451・「住みやすい都道府県ランキング」418 など、計約 3,700 表示。
- **案**: 目的ごとに指標と重みを明示した 4 本 (子育て・老後・単身・移住)。重みと指標は記事内に書き、読者が組み替えられることを示す。市区町村の子育て (`MUNI-KOSODATE-RANKING-01`) と指標を揃える。
- **決めること**: 総合の 1 本の 4 週の実績を見てから作るか、今作るか。合成指標は恣意的に見えるので、重みの根拠を書けない目的は作らない。
- **2026-11-30 オーナー判断 (判断表)**: 総合の実績を待つ。理由: 重みの根拠を書けない目的は作らない。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す
- **観測 (2026-12-20)** 2026-12-20 Muse 由来: #1428・#1435 の重み付きの「住みたい県」診断と共有カードを目的別シリーズの形の候補にする (重みと算出式を公開できない目的は作らない。ふるさと納税の控除上限の計算は採らない); #1447 子育て特集を出生率・小児科医・待機児童・家賃の 4 基準に分ける案を子育ての回の案にする

### [MUNI-ROUGO-CARFREE-01] 老後に車なしで暮らせる町を、子育てと同じ型で 3 ページだけ試す
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **担当工程** [S] `ranking-expander` 子育て試験の判定後に車なし生活の指標1件の収録範囲を確認。
- **打ち手台帳**: EXP-009。前提は `MUNI-PREF-RANKING-ROUTE-01` (型ができていること)。追加の能動時間は使わない範囲でやる。
- **読者の課題 / HARM**: 本人・親の老後の住まいで、車がなくても買い物・病院に行けるか (H・M)。推定検索数「老後 住みやすい街」月 384 で需要は小さい (調査 §8)。
- **指標の候補 (既存)**: `elderly-population-ratio`・`retail-store-count-per-1000`・`general-clinic-count-per-100k`・`general-hospital-count-per-100k`・`single-person-household-old-population-ratio`。公共交通は既存指標に無いので、最初は入れない。
- **次**: ① 3 ページ分の指標を決めて公開する ② 台帳 EXP-009 を running にして 8 週後に子育てと同じ基準で判定する。
- **完了条件**: 3 ページが公開され、8 週の判定が台帳にある。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 前提カードが未完・需要が小さい。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [MUNI-IJU-COMPARE-01] 移住先選び (雪・車・仕事) の市区町村比較を、子育てと同じ型で試す
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **担当工程** [S] `ranking-expander` MUNI-ROUGO-CARFREE-01の試験後に積雪1指標の比較可能な市を確認。
- **打ち手台帳**: EXP-010。前提は `MUNI-PREF-RANKING-ROUTE-01`。老後の 3 ページの後に出す。
- **読者の課題 / HARM**: 地方移住を考える人が、雪・車・仕事の条件で候補を絞れない (A・M)。推定検索数「移住 おすすめ」月 4,320、移住相談 73,003 件 (2025 年・過去最多)。JOIN・自治体広報など競合が強い (調査 §8)。
- **次**: ① 雪 (降雪日数・積雪)・車の必要度・求人の市区町村指標が取れるかを確かめる (既存の `movers-in` / `movers-out` は使える) ② 取れる指標で 3 ページ公開し、台帳 EXP-010 を running にして 8 週後に判定する。
- **完了条件**: 指標が足りずに見送るか、3 ページが公開されて 8 週の判定が台帳にある。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 老後の後と決めてある。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [FUNNEL-CTA-01] 非表示にした ranking 末尾の商品案内を、商品・導線・計測を整えて再評価する
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-10-05] [領域:サイト]

- **担当工程** [S] `growth-orchestrator` 商品の計測復旧後に代表1ページで導線の再評価条件を確認。
- **2026-12-04 前提の変更**: 案内先のマガジンは止めるので、案内先は e-Stat × Claude Code キットにする (キットの公開後)。

- **判断 (2026-11-12 オーナー指示)**: 「e-Stat × Claude Code 完全ガイド」の案内をランキング共通レイアウトから外す。商品展開と導線を整えてから再評価し、自動では再表示しない。
- **根拠と限界**: 保存済み GA4 `data/ga4/snapshots/2026-W44/` (2026-10-04〜10-31) は `cta_click` 全体 11 件、ランキングページ 3 件。ただし、この商品案内へのクリックとは特定できない。`product-referrals` は 0 行だが商品計測追加 (11-03) より前の期間で、クリック率 0 と判断しない。旧カードのカスタムディメンション未登録は 09-24 時点の記録であり、再開時に最新の保存済み計測で確認する。
- **再開条件**: 想定購入者・解決する業務・無料情報との差・販売内容を説明でき、関連するランキング面からの導線を定義できること。計測が有効な期間と判定基準をそろえ、オーナーが限定的な再表示を判断する。
- **実行順**: ① 商品と対象読者、案内するページ、購入先を整理する ② `data/note/magazines.json` の `koumuin-estat-claude-code` と ID で結び、表示可否・対象面・リンクを既存の商品台帳へ統合する (専用 TS の URL やカテゴリ列挙に戻さない) ③ `PRODUCT-REFERRAL-MEASURE-01` と連携し、商品 ID・配置別の表示→クリックと販売実績を確認する。遷移先の購入まで追跡できない場合は限界を明記する ④ 期間・継続/停止条件を先に決め、関連性の高い面だけで試す。
- **停止条件**: 購入理由・対象面が未確定、表示数の分母や商品別クリックが取れない、または試行の停止条件に該当した場合は非表示を維持する。
- **完了条件**: 台帳からの配線と計測を確認し、限定試行の結果から継続・修正・撤去を判断して記録する。全ランキングへの一律再表示を完了扱いにしない。
- **注意 (2026-11-24)**: 参照が無かった `apps/web/src/features/ranking/funnel/funnel-cta-config.ts` を APPS-KNIP-UNUSED-01 で消した (8d3a25868)。再表示を決めたら git から戻す。
- **2026-11-30 オーナー判断 (判断表)**: 非表示を維持。理由: 再開条件の購入者像が未整理。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [SUBSIDY-FIELD-MAP-01] 「どの制度のどの欄に、どの統計を、どの粒度で」の対応表を無料で出し、推計ページと記事の入口にする
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:サイト]

- **担当工程** [S] `note-manager` キットの判定後に制度の1欄と利用可能な統計を照合。
- **起点**: 公式の資料は統計の名前をほとんど挙げていない (名指しは統合補助金の RESAS だけ。)
- **材料**: `docs/02_実装計画/49_補助金の根拠データとAIノウハウ展開仕様.md` §7 の表 (持続化 第 20 回、新事業進出・ものづくり統合補助金、経営革新計画、公庫の創業計画書、賃上げの要件、事業承継・M&A、統計が要らない制度)。要領の原文で確認済みの範囲と、未確認の範囲 (統合補助金の第 2 回の日程、持続化の記入例) が分かれている。
- **形**: ブログのハブ記事 1 本。制度ごとに、欄の名前・求められる中身・使える統計 (e-Stat のどの調査・どの粒度)・stats47 のどのページで見られるか・見られないものは jSTAT MAP など公式の無料ツール。要領の版と確認日を必ず書く。欄に書く文章の例は載せない。
- **前提**: `KAKEI-MARKET-SIZE-PILOT-01` と同じ時期に出す (表から送る先が要る)。制度の事実は公開の前に公募要領で確かめ直す (回が変わると欄も変わる)。
- **維持**: 公募の回が変わったら更新する。更新できないなら古い回の記述を残さず、確認日を見出しの近くに置く。
- **完了条件**: 記事が公開され、表から推計ページ・有料記事への遷移が計測できる状態になっている。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 親カードが未決。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [SNS-REEL-OPENING-01] 次週リールの自動制作で、冒頭の２案（予想・結末先出し）を交互に作れるようにする
タグ: [SNS・マーケ] [種類:改善] [実行:対話] [検証:node --test packages/ops/src/sns/lib/__tests__/next-week.test.mjs] [起票:2026-12-24] [期日:2027-01-02] [領域:チャネル]

- **背景**: 2026-12-24 のオーナー決定で、次の７日分のリールは冒頭の２案を比べる（[設計](../../docs/10_SNS戦略/01_SNSコンテンツ設計.md#次週リールの冒頭の比較)）。今の `apps/remotion/scripts/pipeline/next-week.ts` は見出しが `winners[0] + 'の次の首位は？'` の１種類だけで、このままだと比較にならない。自動制作は 2027-01-03 から動き、一度作ると作り直さない。
- **済 (2026-12-24)**: 割り当て・見出しの出し分け・審査した版との照合・管理画面の表示を実装した。候補の食費15題材のうち10題材で結末先出しを作れる。見本２本（パンの支出額）は見出しだけが違い、文字の重なり検査と出力検査を通った。
- **次**: 01-02 までに、朝の定例が動く Mac で develop を取り込む。予約時の照合と Instagram の配信はどちらも develop のコードを使うので、main への反映は要らない。
- **停止条件**: 投稿・予約・承認の処理は変えない。01-02 までに develop へ入らなければ、予想だけで制作し、比較は見送る。
- **完了条件**: 割り当て・除外・照合のテストが通り、見本２本で見出しだけが違い、文字の重なり検査を通る。

### [SNS-KAKEI-EXPANSION-01] 家計調査のnote・サイト内容をX・Instagramへ展開する（再開指示待ち）
タグ: [SNS・マーケ] [種類:制作] [実行:対話] [起票:2026-10-19] [領域:チャネル]

- **担当工程** [S] `x-strategist` 再開指示後に家計の1記事と既存投稿の重複を確認。
- **判断・再開条件**: 2026-10-19のユーザー指示でSNS展開は後回し。note・サイトの既存公開分は維持し、SNSはユーザーが再開を指示するまで保留する。note・サイトの拡充は `CONTENT-KAKEI-EXPANSION-01`。
- **次・担当**: 再開時にx-strategist / instagram-strategistが既存note・サイトから家計支出の10分類・個別品目比較・都市ごとの特徴品目の候補を選び、共通4:5・1枚型で管理画面のnote・X・Instagramを比較して確認する。既存の試作素材を維持する。
- **停止条件・完了条件**: 今は制作・レンダリング・投稿を行わない。候補の3媒体比較・確認ができれば制作準備完了とし、投稿・予約は別途ユーザーの明示指示を得る。
- **2026-11-30 オーナー判断 (判断表)**: 保留継続。理由: 10-19 オーナー指示で保留。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [IMAGE-BOUNDARY-CONSOLIDATE-01] 画像まわりの依存の向きと重複を直す
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-06] [領域:管理]

- **担当工程** [S] `image-prompt-curator` 該当経路の改修時に1依存の向きと重複呼び出しを確認。
2026-11-06 の監査で出た指摘 4・9・10 に対応する。手順は vault の `memos/stats47画像まわり_次セッションの指示.md`、指摘の全文は `memos/stats47画像まわり監査_2026-11.md`。

- **範囲**: `GONE_BLOG_SLUGS` と `BRAND` を共有パッケージへ移す。`OgpVisualType` を `as const` の配列から導出する。`generate-blog-thumbnails.ts` と `generate-blog-thumbnails-cloud.ts` の重複を lib へ移す
- **判断待ち**: `BRAND` を移すと `rendererHash` が変わり、全画像の fingerprint が変わる。週次の自動修復は種別ごとに500件までなので、既定のままでは ranking で5週ほど [OGP Alert] が続く。手動で上限を上げるか、`BRAND` だけ後回しにするかをオーナーが決める
- **完了条件**: 別ブランチの PR が作られ、型検査と関連テストが通っていること。本番デプロイと R2 への書き込みはしない
- **2026-11-30 オーナー判断 (判断表)**: 後回し。理由: そのままだと OGP Alert が約 5 週続く。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

## 🟣 判断待ち — やるかどうかの意思決定が未了

### [MACBOOK-SCHEDULED-TASKS-RETIRE-01] MacBook の Claude 予定タスクを退避した。Mac mini で必要な定例を決めて登録し、MacBook で再発しないことを確かめる
タグ: [エージェント・SSOT] [種類:意思決定] [実行:対話] [起票:2026-12-06] [領域:管理]

- **担当工程** [S] `devops-runner` Mac mini側の対応する1件の稼働記録を確認。元の退避は保持。
- **証拠 (2026-12-06)**: 2026-12-05 07:32 JST の認証付き計測 (実行 ID 1796423668463・commit 0ab8b43a4) は、MacBook の Claude デスクトップの予定タスク `stats47-weekly-review` が起動したものだった。launchd・cron には stats47 の項目が無く、予定タスクの一覧ツールも空を返していた。それでも実行されたので、スケジュール定義の保存先は未特定。
- **対応済み**: 定義ファイルを `~/.claude/scheduled-tasks-disabled/` へ退避した (削除はしていない)。stats47 の `stats47-weekly-review`・`stats47-daily`・`stats47-cpu-isr-judge`・`stats47-measurement-cycle-first-scheduled-check`・`threads-topup-log-check-0924` と、両リポジトリ共用の `morning-login-check`。土木ノートの 9 件は doboku-note の backlog に別カードがある。
- **次**: (1) Mac mini で必要な定例を決めて登録する (退避した SKILL.md が元の指示文)。(2) 2026-12-12 07:30 以降に MacBook の `~/Library/Logs/stats47/weekly-saturday.log` へ新しい start が出ないことを確かめる。出たら別の起動元があるので調べ直す。(3) 2026-12-05 に MacBook が書いた週次レビュー (commit 1f0bef3df4 など) と Mac mini 側の W48 レビューが重複・競合していないか照合する。
- **完了条件**: Mac mini の定例が決まり、12-12 に MacBook からの起動が無かったと確認できる。
- **Mac mini の棚卸し (2026-12-06・読むだけ)**: stats47 の定期実行は予定タスク 3 本 (`stats47-daily` 毎日 09:05・`stats47-weekly-review-2` 土曜 07:30・`stats47-growth-levers` 日曜 08:05) だけで、launchd は `com.stats47.ollama` (常駐の ollama) だけ、crontab は無い。12-05 07:34 に Mac mini で週次の取得を起動したのは `stats47-weekly-review-2` (lastRunAt 2026-12-04T22:34:26Z、`weekly-saturday.log` の start 07:34:36)。MacBook の launchd 5 本は Mac mini で二重になっていない: `local-resources`・`session-preflight` は `daily-task.sh` の朝の段に統合 (86b7ec639)、`threads-topup` は停止 (41f82c002)、`x-verify-posted`・`sns-image-review` は停止 (91b78de7d)。MacBook の予定タスク 3 本のうち `stats47-daily` は Mac mini の新しい `stats47-daily` (daily-task.sh を回す) が置き換え済み、`morning-login-check` のログイン点検は daily-task の段と launchd `com.minamidaisuke.login-check` (doboku-note 管理) が持つ。(3) の照合: 1f0bef3df4 は origin に無く、develop の W48 レビューは 6e7b2c04c の 1 本だけで重複なし。
- **済み (2026-12-06・オーナー承認)**: 下の ① ② を両方行った (① は `~/.claude/scheduled-tasks-disabled/stats47-weekly-review/` へ移した。② はコメントを直した)。残りは 12-12 の確かめだけ。
- **残り (オーナー判断・済み)**: ① Mac mini の `~/.claude/scheduled-tasks/stats47-weekly-review/` は一覧に出ない旧定義 (cwd が旧パス) の残骸。`~/.claude/scheduled-tasks-disabled/` へ退避する案。② `scripts/scheduled/weekly-saturday.sh` の冒頭コメントは「無人の自動起動はやめた (2026-11-08)」のままで、2026-11-14 の決定 (予定タスクが土曜 07:30 に無人で回す。weekly-review の SKILL.md「無人で実行するとき」) と食い違う。コメントを 11-14 の決定に合わせる案。

### [DOCS-CONSOLIDATION-2026-12] 文書・カード・agent の構造の統合を、オーナーが 1 つずつ決めて進める
タグ: [エージェント・SSOT] [種類:意思決定] [実行:対話] [検証:npm run docs:check] [起票:2026-12-04] [領域:管理]

- **担当工程** [S] `strategy-advisor` 未決の計画の写し1件を原典と照合し残す理由を確認。
- **分割順** 計画の写し → effortの検証 → 残る判断を1つずつ照合。一度に1工程だけ進め、検証結果を同じIDに戻す。
- **2026-12-13 オーナー決定 (推奨案で一括承認)**: (1) 土曜の取得から scout-asp の段だけ先に外す (agent・skill の退役はまだしない) (2) 判断ゲート「計測」の判定元と KPI「アフィリエイト収益効率」は AdSense の指標に替える (3) rules の統合 2 組 (admin-ui.md → ui-components.md、browser-use-cleanup.md → local-environment.md) と docs/INDEX.md の規則の写しの削除を行う。
- **残り**: ④ (計画の写し)・⑥ (agent の effort)・(a)〜(d) は未決のまま。
- **判断 (効果が大きい順)**: ① 事業戦略 (761 行) を方針だけに絞り、商品ごとの価格・判定の数値・期日は台帳 (`product-strategy.json`・`experiments.json`) を正本にして参照だけにする ② `annual.md` を `backlog.md` に統合し、待ちのタグと期日で絞り込む (2026-11-14 の決定と検査 DG090・DG091 の変更が要る。annual の 80 枚のうち期日超過が約 40 枚) ③ 親子のカードをまとめる (GSC 11 枚・AdSense 5 枚・CI 6 枚・ノウハウ商品の入口 4 枚) ④ 今月・今週の計画から KPI の値と施策の行の写しをやめる (計画を作る skill の書式の変更) ⑤ rules の統合 2 組 (`admin-ui.md` → `ui-components.md`、`browser-use-cleanup.md` → `local-environment.md`) と `docs/INDEX.md` 62〜139 行の規則の写しの削除 ⑥ agent 60 体のうち effort を書いていない 54 体に、canary で比べたうえで effort を書く (`note-critic` の opus → sonnet の提案は canary 未実施)。
- **実物を確かめて見送ったもの (判断が要る)**: (a) アフィリエイトの agent（統合後の `affiliate-operator`・`a8-csv-auditor`） と skill 6 本の退役。`affiliate-ads-standards.md` に「部品と台帳は戦略を練り直すときのために残している」とあり、`scout-asp` は土曜の定期実行・`package.json`・A8 の取得に、`audit-affiliate-relevance` は PR の検査に配線されているので、消すなら停止ではなく撤退の決定と配線の撤去が要る (b) `docs/10_SNS戦略/04_地方財政テーマSNS展開.md` の削除。`sns/generate-compare` の SKILL がテーマ定義として読んでいる (c) `docs/30_note記事企画/backlog/` の整理。コンテンツ backlog の置き場として CLAUDE.md と `weekly-plan` が指しており、`H-howto-maps-data.md` は進行中のカードが使う。D 系 16 本の「有料化候補」の一文だけ直した (d) `sns-content-standards.md`・`ogp-image-standards.md`・`recorded-measurement-first.md` に残る YouTube・TikTok・Kindle の表紙・A8・KDP の記述の削除 (土曜の取得がまだ読んでいるかを先に確かめる)。
- **見つけた不具合 (小さいもの)**: 広告の停止後も `affiliate-dashboard-refresh.yml`・`publish-affiliate-ads.yml`・`scripts/scheduled/scout-asp-weekly.sh` が残っている (動いているかは未確認) / `docs/INDEX.md` 53〜60・117 行が `00_プロジェクト管理` を 4 ファイルと書いている (実物は 2) / `improvements.md` 11 行の詳細ログの置き場が旧パス / `data/note/paid-landing/` に無料化した 3 本の spec が残る / カテゴリのタグが語彙外・無しのカードが約 13 枚 / キット (e-Stat × Claude Code) を扱う rule・agent・skill が無い。
- **管理画面で確かめて残ったもの (2026-12-04)**: (e) 判断ゲート「計測」の判定元と KPI の「アフィリエイト収益効率」が、12-03 に消した週次の計測を前提にしている。AdSense に替えるか外すかを決める。(f) `KDP_PUBLICATION_PLAN`・`kindle-publishing-standards.md` §1 末尾・`kdp:weekly` は 11-14 の方針のまま ((d) と一緒に扱う)。(g) Kindle の売上 ¥413 が「取り下げ・未出品」の群に出る理由は未確認。
- **完了条件**: ①〜⑥ と (a)〜(d) のそれぞれに、やる・やらないの決定が記録され、やるものは実行して `npm run docs:check`・`npm run check-datasets`・`node .claude/scripts/lib/check-agent-skill-consistency.cjs` が error 0。
- **禁止**: 事業戦略の方針の段落を承認なしに変えない。配線の残るスクリプト・skill を、参照を確かめずに消さない。
- ②③は統合しない。済みの①と土曜の取得・広告指標・rulesの対応は履歴を参照。A8機能の停止は維持し、窓口のみaffiliate-operatorに統合。⑥の比較はAGENT-EFFORT-PIN-01で行う。
- **観測 (2026-12-20)** 2026-12-20 Muse #1407: 事業戦略の YouTube の撤退理由「収益化の見込みが無い」を「市場はあるが、勝つための投稿量と表現が事業戦略と両立しない」に書き換えるかを、事業戦略の整理と一緒にオーナーが決める

### [BLOG-GEMINI-AUTHOR-01] Gemini 無料枠でブログ下書き3本を小試験し、型別の通過率を比べる
タグ: [コンテンツ品質] [種類:制作] [実行:ユーザー] [起票:2026-10-28] [領域:サイト] [待ち:ログイン]

- **担当工程** [S] `blog-editor` ログイン完了後に先頭の下書き1本の型と通過条件を確認。
- **2026-11-01 オーナー判断**: Gemini を量産手段として再採用する。新しい無料枠キーを登録する。ブログは当面 author=Gemini、critic=Claude headless で3本を小試験し、型別の PASS 率・事実誤り・費用を既存の Claude author と比べる。品質ゲートは緩めない。
- **用意済み (branch `claude/determined-newton-2d077c`)**: `write-blog-headless.ts --author gemini-api` で既存の `gemini-text-client.ts` を使って下書きを書き、決定的ゲートと Claude の critic に通す。run の最初に極小の実生成で鍵を確かめ、HTTP 402 / クレジット枯渇は billing として止まる (以前は 402 を bad-request に分類していたので直し、単体テストを足した)。手元の `.env.local` に `GEMINI_API_KEY` は無い (GitHub Secrets 専任) ので、実際の生成は試していない。
- **根拠**: 公式料金表 (https://ai.google.dev/gemini-api/docs/pricing・2026-10-28 確認) では 2.5 Pro / 2.5 Flash / 2.5 Flash-Lite / 3.x Flash / 3.5 Flash-Lite に無料枠があり、3.1 Pro Preview と画像系には無い。無料枠の入出力は Google の製品改善に使われうるので、公開データ (R2 の観測値と記事) だけを渡す。今の鍵は課金 project の前払いクレジット枯渇で 402 (ランキング解説の日次 run で 48 run 中 44)。2026-10-26 にオーナー判断で Gemini の経路は中止した。
- **次**: キーを `.env.local` に置くか、コマンド実行時の環境変数として渡す。`--author gemini-api --critic claude-sonnet` で3本試し、`headless-runs.csv` で Claude author と通過率を比べる。GitHub Secret だけでは手元の blog CLI は鍵を読めない。

