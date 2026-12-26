---
title: stats47 がまだ使っていない全国のデータ源で、今足せるものはどれか
date: 2026-12-26
domain: data
author: Claude
tasks: []
---

# stats47 がまだ使っていない全国のデータ源で、今足せるものはどれか

足すのは気象庁の「過去の気象データ・ダウンロード」の画面から作る「酷暑日を観測した日数」(`day-count-max-temperature-40c-plus`) の1件。検索の表示があるほかの源は、ファイルの取得が要るか、公開済みの指標で読めるか、利用条件か取得の可否が満たせなかった。

## 調べ方

- 需要は `npm run -s gsc:unanswered -- --min 30 --limit 250` と、記録にある全週の検索語を語ごとの最大値で足した表示回数とクリック数。2026-12-26 に集計した。
- 一次資料のページを読み、ファイル (PDF・Excel・CSV・ZIP) は取得していない。
- 特定の市・県だけの源と、e-Stat に載る統計は対象にしていない。

## 判定

表示/クリックは検索の需要。利用条件の「PDL1.0」は、そのページが「公共データ利用規約（第1.0版）」と書いていることを指す。

|データ源|一次資料|利用条件の根拠|粒度・年・更新|取得方法|需要 (表示/クリック)|既存との重なり|判定|
|---|---|---|---|---|---|---|---|
|気象庁 過去の気象データ・ダウンロード (酷暑日)|https://www.data.jma.go.jp/risk/obsdl/index.php|https://www.jma.go.jp/jma/kishou/info/coment.html 「権利表記の記載がない限り公共データ利用規約（第1.0版）に準拠」|観測地点と日、今回は2016〜2026年を取得、日次|画面の POST が JSON を返す|2,089/0 (酷暑日の都道府県数)|35℃の平年値だけ|採用|
|厚生労働省 地域別最低賃金の全国一覧|https://saiteichingin.mhlw.go.jp/table/page_list_nationallist.php|https://www.mhlw.go.jp/chosakuken/index.html PDL1.0|47県、令和8年度まで、年次|HTML の表。長い系列は PDF と Excel|1,337/9|`minimum-wage-by-region` が2024年度まで|新しい指標にしない (既存の指標の年の更新)|
|資源エネルギー庁 再エネ特措法の情報公表用ウェブサイト|https://www.fit-portal.go.jp/PublicInfoSummary|https://www.fit-portal.go.jp/Terms 「商用利用も可能」|47県と市町村、2026年6月末まで、四半期|Excel だけ|605/14 (風力)|`wind-power-capacity` は2017年まで|保留 (ファイル取得)|
|NEDO 日本における風力発電導入量|https://www.nedo.go.jp/library/fuuryoku/|利用条件のページは未確認 (推定した URL は404)|1990〜2017年度末、最終更新2018年6月|ファイル|605/14|同上|不採用 (更新が止まっている)|
|損害保険料率算出機構 自動車保険の概況|https://www.giroj.or.jp/publication/outline_j/|https://www.giroj.or.jp/sitepolicy.html 転載などは事前の連絡を求める|都道府県、年次 (未確認)|PDF|496/12|任意保険の加入率は公開済み|不採用 (事前の連絡が要る)|
|総務省 普通交付税の算定結果 (不交付団体)|https://www.soumu.go.jp/main_sosiki/c-zaisei/kouhu.html|https://www.soumu.go.jp/menu_kyotsuu/policy/tyosaku.html PDL1.0|団体別、年度|Excel|188/3|財政力指数はあるが不交付の別は無い|保留 (ファイル取得)|
|国土交通省 汚水処理・下水道の処理人口普及率|https://www.mlit.go.jp/mizukokudo/sewerage/crd_sewerage_tk_000104.html|https://www.mlit.go.jp/link.html PDL1.0|47県と市町村、令和7年度末、年次|PDF|794/22|`sewage-treatment-coverage-rate` は2023年度だけ|保留 (ファイル取得)|
|環境省 大気汚染物質広域監視システム (そらまめくん)|https://soramame.env.go.jp/|https://www.env.go.jp/mail.html PDL1.0|測定局、更新頻度は未確認|JavaScript の画面。応答の中身は未確認|172/7|PM2.5 の指標がある|不採用 (県の値への集計の定義が無い)|
|消防庁 救急・救助の現況|https://www.fdma.go.jp/publication/rescue/|https://www.fdma.go.jp/about/others/post3.html PDL1.0|47県、年版|報告書のファイル|179/2|`ambulance-hospital-arrival-time` は2024年|保留 (現場到着時間の県別の表は未確認)|
|観光庁 宿泊旅行統計調査|https://www.mlit.go.jp/kankocho/tokei_hakusyo/shukuhakutokei.html|https://www.mlit.go.jp/kankocho/site-policy.html PDL1.0|47県、月次|Excel|1,211/46 (訪日・外国人観光客)|外国人延べ宿泊者数などが公開済み|不採用 (重なる)|
|環境省 自治体排出量カルテ|https://policies.env.go.jp/policy/roadmap/local_keikaku/kuiki/karte.html|このページの利用条件は未確認|市区町村、年次 (未確認)|県ごとの ZIP|37/0|CO2 排出量の推計の指標がある|不採用 (需要が小さく重なる)|
|国土交通省 空港一覧|https://www.mlit.go.jp/koku/15_bf_000310.html|https://www.mlit.go.jp/link.html PDL1.0|空港ごと、更新頻度は未確認|PDF|2,886/15 (空港の有無)|`airport-count` は2007年の国土数値情報|保留 (ファイル取得)|
|水産庁 漁港一覧|https://www.jfa.maff.go.jp/j/gyoko_gyozyo/g_zyoho_bako/gyoko_itiran/|取得が403で未確認|未確認|未確認|2,432/20|`fishing-port-count-ksj` が2026年の値で公開済み|不採用 (重なる)|
|厚生労働省 地域における自殺の基礎資料|https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000140901.html|https://www.mhlw.go.jp/chosakuken/index.html PDL1.0|市区町村、月次と年次、令和8年分まで|ZIP|1,276/35|`suicide-rate-per-100k` は2023年まで|保留 (ファイル取得)|
|総務省 衆議院議員総選挙の結果調|https://www.soumu.go.jp/senkyo/senkyo_s/data/shugiin51/index.html|https://www.soumu.go.jp/menu_kyotsuu/policy/tyosaku.html PDL1.0|47県、第51回 (2026年2月) まで、選挙ごと|Excel|175/19 (投票率)|`voter-turnout-house-*` は2021年まで|保留 (ファイル取得)|
|国土交通省 水害統計調査|https://www.mlit.go.jp/river/toukei_chousa/kasen/suigaitoukei/index.html|https://www.mlit.go.jp/link.html PDL1.0|47県、年次|公表は e-Stat|561/12|e-Stat の統計|対象外 (e-Stat に載る)|
|資源エネルギー庁 石油製品価格調査|https://www.enecho.meti.go.jp/statistics/petroleum_and_lpgas/pl007/results.html|取得が403で未確認|未確認|未確認|267/5 (多くは消費量の検索)|ガソリンの消費量と販売量がある|不採用 (取得できない)|
|環境省 クマに関する各種情報|https://www.env.go.jp/nature/choju/effort/effort12/effort12.html|https://www.env.go.jp/mail.html PDL1.0|都道府県、年度と月|PDF|0/0|無し|不採用 (需要が無い)|
|警察庁 特殊詐欺の認知状況|https://www.npa.go.jp/publications/statistics/sousa/sagi.html|https://www.npa.go.jp/rules/index.html PDL1.0|未確認|未確認|2/0|無し|不採用 (需要が無い)|
|総務省 マイナンバーカード交付状況|https://www.soumu.go.jp/kojinbango_card/kofujokyo.html|https://www.soumu.go.jp/menu_kyotsuu/policy/tyosaku.html PDL1.0|市区町村、更新頻度は未確認|未確認|0/0|無し|不採用 (需要が無い)|

## 酷暑日を観測した日数

- 値は、暦年の5月1日〜10月15日に、県内の気象庁の観測点のどれかで日最高気温が40.0℃以上だった日の数。同じ日に複数の地点で観測しても1日。2016〜2026年の11年分で517行 (47県×11年)。
- 2026年は1位が岐阜県の5日で、40℃以上の日があったのは12県。2025年は13県、2018年は1位が岐阜県の6日で6県。2016年と2017年は全県が0日。
- 取得の確認 (2026-12-26、dry run): 気温を観測する974地点、要求125回、約14分。該当した117の地点と日のすべてで、日別値の日数と28日ごとの集計が一致した。
- 公表の表との突き合わせ: 2024〜2026年の6〜8月の75件は、気象庁の「40度以上の日最高気温を観測した地点」(https://www.data.jma.go.jp/stats/stat/202615/amd_mxtem_ov40_202615.html ほか2年分) と、日付・県・地点・気温がすべて一致した。表にあって取得に無い件も、その逆も0件。
- 別の仕組みとの突き合わせ: 2016〜2023年の42件は「過去の気象データ検索」の日ごとの表 (https://www.data.jma.go.jp/stats/etrn/) の値と一致し、同じ地点と月に取得していない40℃以上の日は無かった。同じ検索の「観測史上の順位」の最高気温の表 (20行、40.8℃以上) のうち2016年以降の17行は、すべて取得結果にある。
- 確かめていないこと: 40℃以上の日が無い年と県 (2016年と2017年を含む) は別の経路で確かめていない。5月1日〜10月15日の外は数えていない。地点の観測期間の長短と欠測は補正していない。
- 画面には、自動化ツール等による過度のアクセスを控えるよう求める注意がある。取り込みは要求の間隔を1.5秒空け、年に1回の更新を想定する。公開の API ではないので、応答の形が変わると取り込みは何も書かずに失敗する。
- 翌年の値を足すときは、指標の `years.to` を直して同じ workflow を実行する。

## 公開の順序

1. この定義 (`isActive: false`) と取り込みの道具を main に入れる。
2. `external-metric-ingest.yml` を `ingest=jma-hot-days` で実行し、dry run の報告を確かめてから `dry_run=false` で値を R2 に上げる。
3. `isActive: true` にする。最新年で40℃以上の日が0の県が過半なので、値の分布の検証 (`data/metrics/quality/verified-value-profiles.ts`) に根拠を足す。
4. `sync-snapshots.yml` の `ranking-items`、`ranking-values` の順で配信用の値を作り、既知キーと sitemap を作り直す。
5. デプロイのあと、`/ranking/day-count-max-temperature-40c-plus` が200を返すことを確かめる。

## 保留した源を進めるときの手順

- 再エネの導入量: https://www.fit-portal.go.jp/PublicInfoSummary の都道府県別認定・導入量 (A表、Excel) を取得し、県の行の導入容量を読む。FIT と FIP の認定設備だけで、すべての発電設備ではないことを指標の注意に書く。
- 不交付団体: 総務省の算定結果のページから市町村別の交付決定額 (Excel) を取得し、普通交付税が0の団体を県ごとに数える。
- 下水道の普及率: 国土交通省のページの都道府県別の PDF を取得し、`sewage-treatment-coverage-rate` に年を足す。定義が SSDS の値と同じかを重なる年で確かめる。
- 空港: 国土交通省の空港一覧 (PDF) を取得し、`airport-count` の定義 (どの空港を数えるか) を決め直す。
- 自殺: 厚生労働省の年次の ZIP を取得し、`suicide-rate-per-100k` と率の分母が違うので、別の指標にするかを先に決める。
- 衆議院選挙の投票率: 総務省の第50回と第51回の都道府県別投票率 (Excel) を取得し、`voter-turnout-house-single` と `voter-turnout-house-proportional` に年を足す。
- 最低賃金: `minimum-wage-by-region` は SSDS の系列で2024年度まで。厚生労働省の値を足すときは、SSDS と重なる年で値が一致することを確かめてから足す。
