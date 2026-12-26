---
title: 検索流入が減った268ページのどれを直し、どれを待つか
date: 2026-12-25
domain: site
author: Claude
tasks: [TRAFFIC-3D-01, SEARCH-EXISTING-PAGES-01, BLOG-GROWTH-2026-01]
---

# 検索流入が減った268ページのどれを直し、どれを待つか

[アクセス分析の付録268件](2026-12-25-traffic-growth.md)に、URLごとの処置を1つずつ付けた。同じ指標を扱う他ページへ検索が移った形は6件だけで、多くは表示そのものが減っている。

## 処置の内訳

|処置|A1|A2|A3|A4|B|C|計|
|---|---:|---:|---:|---:|---:|---:|---:|
|変更しない（需要・季節を照合）|51|0|0|26|0|0|77|
|変更しない（上振れの戻り）|34|0|3|6|4|14|61|
|到達経路を点検（C1）|0|0|0|0|0|50|50|
|順位の再判定まで本文を維持|0|28|0|0|0|0|28|
|差し替え稿を審査へ|8|1|0|3|2|1|15|
|検索語を照合してから冒頭と題を判断|0|0|0|0|14|0|14|
|年を更新|2|1|0|3|1|3|10|
|役割の書き分けと相互リンク|2|2|0|0|1|1|6|
|順位帯・端末を固定して再計測|0|0|5|0|0|0|5|
|変更しない（題名変更の観測中）|1|0|0|1|0|0|2|
|計|98|32|8|39|22|69|268|

付録の区分の数（A1 98・A2 32・A3 8・A4 39・B 22・C 69）と合計268、重複URL 0を照合した。処置は上から順に当てはめ、最初に当たったものを採る。順は、観測中、差し替え稿あり、年が古い、他ページへの移動、区分ごとの既定。読んで直したページは個別の判定で上書きする。

**実施の結果（2026-12-25）**: 「年を更新」の10件は差し替えて公開した。「役割の書き分け」の6件のうち記事3件（求人と失業率・小学生の児童数・人口密度）も差し替えて公開し、ランキング3件は相互リンクが既にあるので変えていない。

**12-26 の計測後**: 「検索語を照合」の14件は、題と冒頭を直した2件（空港数・汚水処理と水洗化）と、変えない12件に分けた。「再計測」の5件は、表示がほぼ同じなので変えない。詳しくは[3日間の結果](2026-12-25-traffic-3d-results.md)。

## 優先10例のうち付録に無い5ページ

10例のURLを重ねて数えると268件に5件が加わり、対象は273 URLになる。残りの例は下の表にある。

|パス|クリック|表示|順位|処置と理由|
|---|---|---|---|---|
|/municipalities/ranking/manufacturing-shipment-amount|390→440→406|1687→3871→2786|4.3→5.21→5.56|全国版の計測をB1が再現するまで本文・リンクを維持。検索クリックは440→406で小さい減り|
|/municipalities/ranking/junior-high-school-students-count/04000|—→—→28|—→—→298|—→—→5.15|A3の学校企画の接続先。県内版は公開直後の日を含むので前後比較に使わない|
|/ranking/local-allocation-tax-prefecture|38→53→53|942→691→1044|5.08→4.23→5.84|クリックは53→53で維持。関連施策（既存のキーワード追跡）の観測を優先し変更しない|
|/blog/livable-prefecture-composite-ranking|175→195→31|8156→6659→2109|6.88→6.61→7.81|12/23更新（#1481）。1/24の判定まで変更しない|
|/blog/automotive-industry-transformation-map|307→450→80|8424→13880→3695|5.39→5.17→6.23|12/23更新（#1481）。1/24の判定まで変更しない|

## 読み方と限界

- クリック・表示・順位は、各週の28日値を W42→W46→W50 の順に並べた。W46 は 10/16〜11/12、W50 は 11/13〜12/10。W42 は W46 と期間が一部重なるので、W46 が一時的に高かったかを見る目安にだけ使う。A群177件のうち59件は、後期のクリックが W42 の8割以上ある。
- 7日クリックは W46〜W50 の確定7日。区分ごとの合計は次のとおりで、減りの大半は W46→W47 に起きた。原因の切り分けは SEARCH-IMPRESSIONS-STEP-1112-01 が持つ。

|区分|W46|W47|W48|W49|W50|
|---|---:|---:|---:|---:|---:|
|A1|946|435|439|340|335|
|A2|161|41|32|42|31|
|A3|42|20|21|12|27|
|A4|218|76|94|90|58|
|B|55|22|21|26|13|
|C|130|73|56|53|68|

- 「同じ指標の他ページ」は、同じ指標キーを主に使う記事、県ランキング、市区町村ランキングの合計。記事の主な指標は、本文で最初に案内するランキングとした。検索語が同じかどうかは確かめていない。
- 対照は、同じ種類・同じ分野で、268件に入らず、11/12以前から変更がなく、W46の表示が3分の1〜3倍、順位差3以内のページ。近い順に2件。
- 変更日は、記事が更新日、県ランキングが値のファイルの更新日。題・解説・共通部品の変更は含まない。
- **未取得**: URL別の検索語、URL別の端末、前年同期。サイトの記録は2026年4月下旬からなので、季節の影響は前年と比べて確かめられない。
- 指標の公開データは2026-12-25に `https://storage.stats47.jp/app/ranking/<key>/values.json` から取得した。検索の値は `data/gsc/snapshots/2026-W{42,46..50}/`。

## 268件の表

### A1（98件）

|パス|問い|クリック|表示|順位|7日クリック|同じ指標の他ページ|変更日|対照|処置|根拠|
|---|---|---|---|---|---|---|---|---|---|---|
|/blog/foreign-residents-diversity-map|外国人が最も多い県、少ない県|290→164→32|4105→3405→1345|4.7→4.5→4.53|19→9→12→6→5|2件 0→0|2026-05-28|条件に合うページなし|差し替え稿を審査へ|題の年と値の年の食い違い、国籍の説明の誤りを直した稿がある|
|/ranking/avg-height-high-school-2nd-male|平均身長（高校2年・男子）|278→237→121|7547→7460→5156|6.08→5.99→6.63|78→46→55→14→6|4件 32→17|2026-11-05|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに44%|
|/blog/rice-harvest-volume-prefecture-gap|日本の米作はなぜ東北・北陸に集中するのか|68→124→38|5288→8110→3435|6.89→6.68→7.17|17→10→7→16→5|1件 0→0|2026-06-04|条件に合うページなし|差し替え稿を審査へ|contents/blog に未公開の差し替え稿がある|
|/blog/academic-achievement-test-prefecture-ranking|学力トップは東京｜なぜ都市部と北陸が並ぶ?|190→131→47|4200→5445→1769|6.42→6.52→7.31|35→17→12→16→2|1件 15→11|2026-09-05|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに55%|
|/ranking/police-officer-count|警察官数（総数）|13→95→27|500→2210→887|5.57→4.86→5.54|22→12→8→3→4|1件 0→0|2026-11-27|条件に合うページなし|変更しない（上振れの戻り）|W42の13クリックに対し後期27|
|/blog/alcohol-prefecture-map|酒の販売量が東京で最多に見える理由は?|144→139→74|2060→1960→1046|6.0→4.92→4.48|13→12→21→23→18|2件 1→3|2026-10-23|/blog/curry-roux-consumption-gap、/blog/tofu-consumption-prefecture-gap|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/blog/annual-precipitation-rainy-season-gap|降水量トップは静岡だが雨の日数トップは富山｜梅雨で分かれる47都道府県の雨タイプ (2024)|12→88→32|1338→5083→1212|7.78→7.42→8.41|29→17→12→1→2|2件 45→22|2026-06-06|条件に合うページなし|差し替え稿を審査へ|県の単純平均を全国平均と呼んだ箇所を直した稿がある|
|/ranking/specific-health-checkup-participation-rate|特定健診受診率（40～74歳・県別推計対象者が分母）|60→118→67|533→1139→681|5.68→5.74→5.47|19→19→12→20→16|4件 6→3|2026-09-10|/ranking/psychiatric-hospital-avg-length-of-stay、/ranking/abortion-rate|変更しない（上振れの戻り）|W42の60クリックに対し後期67|
|/ranking/raw-milk-production|生乳生産量（年間の生乳生産量（出荷・未出荷を含む））|15→57→11|420→2177→668|4.73→5.33→5.24|9→2→5→3→1|0件 0→0|2026-09-10|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに88%|
|/blog/frozen-gyoza-spending-prefecture-gap|宇都宮と浜松、餃子日本一はどっち?|20→51→8|1310→2412→1169|9.2→6.65→6.08|18→2→6→0→0|2件 10→2|2026-11-02|/blog/potato-consumption-quantity、/blog/chicken-consumption-prefecture-gap|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに89%|
|/blog/suicide-rate-aging-nexus|自殺率と高齢化の相関|28→67→24|1132→2767→1022|8.76→7.49→7.95|10→6→9→5→4|0件 0→0|2026-05-28|条件に合うページなし|差し替え稿を審査へ|contents/blog に未公開の差し替え稿がある|
|/ranking/dining-out-consumption-expenditure|外食消費支出額（一般外食+学校給食）|31→77→34|231→501→418|4.74→4.05→4.96|19→16→11→4→3|1件 8→3|2026-11-15|/ranking/pasta-consumption-quantity、/ranking/apple-consumption-quantity|変更しない（上振れの戻り）|W42の31クリックに対し後期34|
|/ranking/sleep-avg-time-female|睡眠の平均時間（女性）|34→46→5|289→363→68|8.43→7.58→8.49|7→0→2→2→1|1件 1→3|2026-11-05|/ranking/starting-salary-highschool、/ranking/secondary-industry-employees-per-establishment-census|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに117%|
|/blog/sports-urban-paradox|都会ほどスポーツをする逆説|80→59→20|1312→1200→500|5.6→5.62→6.23|13→3→4→4→9|1件 5→2|2026-06-07|/blog/university-advancement-capacity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに250%|
|/ranking/sugar-consumption-quantity|砂糖消費量|10→39→4|294→712→203|5.41→5.46→4.92|1→0→1→2→1|1件 6→7|2026-11-05|/ranking/beef-consumption-quantity、/ranking/pork-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/milk-consumption-quantity|牛乳消費量|6→37→3|120→382→239|4.3→4.7→5.36|3→0→3→0→0|1件 7→16|2026-11-05|/ranking/potato-consumption-quantity、/ranking/bonito-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/blog/konnyaku-expenditure-ranking|こんにゃく消費、山形は沖縄の2.75倍｜生産地の群馬が下位5に沈む|35→50→17|741→1086→357|6.22→6.26→6.68|14→5→4→3→5|2件 14→13|2026-11-09|/blog/potato-consumption-quantity、/blog/pork-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/blog/wheat-flour-consumption-prefecture|小麦粉の購入量、なぜ長野は福井の4倍超?|57→64→31|780→758→538|5.01→4.59→4.51|36→10→7→4→10|1件 12→5|2026-11-14|/blog/curry-roux-consumption-gap、/blog/tofu-consumption-prefecture-gap|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/pachinko-shop-density-per-10k|パチンコ店舗数（人口1万人当たり）|73→89→56|2984→2478→1198|5.52→6.12→6.66|38→10→11→8→27|3件 14→4|2026-10-21|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに255%|
|/blog/households-on-public-assistance-per-1000-prefecture-gap|生活保護率、なぜ大阪と沖縄で高いのか|20→46→14|1084→2243→653|8.04→7.62→8.44|17→5→3→3→3|0件 0→0|2026-08-30|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに86%|
|/ranking/elementary-school-children-count|小学校児童数（総数）|31→52→23|1961→2073→1295|7.2→7.06→8.02|12→4→6→9→4|49件 275→363|2026-11-05|/ranking/junior-high-club-per100-soft-tennis|役割の書き分けと相互リンク|同じ指標の他ページ 275→363クリック|
|/blog/energy-infrastructure-gas-electricity|都市ガス世帯率107%の県と23%の県|17→38→10|627→936→545|7.72→7.32→7.36|12→1→0→5→4|1件 0→1|2026-05-28|/blog/unmarried-rate-40years-crisis、/blog/household-structure-daytime-population-gap|差し替え稿を審査へ|発電電力量の図に別の指標が描かれていた。直した稿がある|
|/blog/local-tax-revenue-gap|地方税だけで回る県、回らない県|37→57→29|1095→1683→1291|6.73→6.59→7.54|16→5→3→13→8|1件 0→0|2026-05-28|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに138%|
|/blog/prefecture-population-city-concentration|県の人口が1つの都市に集まる県はどこか|34→36→9|958→927→523|7.23→7.66→7.49|9→1→3→1→4|35件 33→27|2026-07-16|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに160%|
|/ranking/confectionery-consumption-expenditure|菓子類消費支出額|2→28→1|60→366→73|5.63→5.6→5.82|6→1→0→0→0|1件 11→4|2026-11-15|/ranking/per-capita-fixed-asset-tax-pref-municipal、/ranking/potato-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに83%|
|/ranking/foreign-worker-count|外国人労働者数（雇用届出・10月末時点）|17→40→13|224→750→399|6.1→3.99→4.64|14→4→1→3→5|1件 4→0|2026-09-10|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに111%|
|/ranking/rice-consumption-quantity|米消費量|98→124→97|1460→1414→857|5.61→4.96→4.8|46→43→16→11→27|1件 50→37|2026-11-05|/ranking/bread-consumption-quantity、/ranking/pork-consumption-quantity|変更しない（上振れの戻り）|W42の98クリックに対し後期97|
|/blog/self-financing-ratio-prefecture-gap|自主財源が最多なのは東京89%・最下位高知26%｜なぜ37県が歳入の半分を国に頼る? (2022)|15→47→21|332→2173→1005|4.41→5.35→5.95|9→7→4→5→5|1件 0→0|2026-06-23|条件に合うページなし|変更しない（上振れの戻り）|W42の15クリックに対し後期21|
|/ranking/manufacturing-establishments|製造業事業所数|5→49→23|141→1113→773|4.53→5.55→6.2|11→3→6→5→9|28件 18→22|2026-11-05|条件に合うページなし|変更しない（上振れの戻り）|W42の5クリックに対し後期23|
|/ranking/meal-avg-time-male|食事の平均時間（男性）|7→26→0|61→215→29|6.02→5.57→5.45|6→0→0→0→0|1件 0→0|2026-11-05|/ranking/scheduled-salary-male、/ranking/disabled-employment-rate|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/blog/household-structure-transformation|日本の世帯は「小さく」なった|40→38→13|1063→1307→659|6.78→6.94→6.29|10→2→4→4→3|3件 47→8|2026-05-28|条件に合うページなし|差し替え稿を審査へ|順位の誤りと図の年を直した稿がある|
|/ranking/kerosene-consumption-quantity|灯油消費量|25→51→26|263→481→266|4.57→4.64→4.15|3→9→6→4→7|1件 0→0|2026-11-05|/ranking/pasta-consumption-quantity、/ranking/bacon-consumption-quantity|変更しない（上振れの戻り）|W42の25クリックに対し後期26|
|/ranking/food-manufacturing-establishments|食料品製造業の事業所数（中分類09・個人経営を除く全規模・再集計参考値）|6→32→9|471→1256→482|6.0→4.79→5.13|2→3→3→1→2|2件 13→2|2026-10-08|条件に合うページなし|変更しない（上振れの戻り）|W42の6クリックに対し後期9|
|/blog/mobile-contracts-over-population|携帯契約数が人口を超える県|11→31→10|397→776→311|7.03→7.46→8.19|11→2→3→2→3|1件 0→0|2026-05-28|/blog/public-phone-prefecture-vanishing|変更しない（上振れの戻り）|W42の11クリックに対し後期10|
|/ranking/miso-consumption-quantity|みそ消費量|39→53→32|537→614→362|3.99→4.1→3.69|26→6→11→5→10|1件 18→6|2026-11-05|/ranking/tuna-consumption-quantity、/ranking/gasoline-consumption-quantity|変更しない（上振れの戻り）|W42の39クリックに対し後期32|
|/ranking/sauce-consumption-quantity|ソース消費量|38→31→10|533→374→163|4.37→4.6→3.96|3→4→3→0→3|0件 0→0|2026-11-05|/ranking/potato-consumption-quantity、/ranking/bonito-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/soba-udon-dining-consumption-expenditure|日本そば・うどん消費支出額（外食の食事代）|35→53→32|684→1008→601|5.49→4.35→5.34|15→7→8→4→13|1件 2→0|2026-11-15|/ranking/gasoline-consumption-quantity、/ranking/pork-consumption-quantity|変更しない（上振れの戻り）|W42の35クリックに対し後期32|
|/blog/future-population-tokyo-paradox|東京だけが増える2050年の日本|39→22→3|1271→825→262|6.89→7.51→8.16|5→0→1→1→1|1件 37→11|2026-05-28|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|差し替え稿を審査へ|contents/blog に未公開の差し替え稿がある|
|/blog/green-tea-consumption-quantity|緑茶の首位、静岡が福岡に抜かれた?|15→21→2|314→390→98|5.85→5.89→6.11|9→0→0→1→1|1件 52→33|2026-11-09|/blog/cheese-expenditure-ranking、/blog/okinawa-food-culture|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに112%|
|/ranking/green-tea-consumption-quantity|緑茶消費量|67→52→33|655→617→344|4.43→4.27→4.11|11→7→6→12→8|1件 21→2|2026-11-05|/ranking/gasoline-consumption-quantity、/ranking/tuna-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに133%|
|/ranking/health-checkup-breakfast-skipping-rate|朝食欠食が週3回以上の割合|12→30→11|86→158→137|4.91→4.21→3.87|3→3→0→6→2|1件 0→0|2026-09-10|/ranking/child-abuse-consultation-cases、/ranking/nursery-waiting-children-count|変更しない（上振れの戻り）|W42の12クリックに対し後期11|
|/ranking/toilet-paper-consumption-expenditure|トイレットペーパー消費支出額|25→33→14|377→464→246|4.88→5.13→4.28|5→5→5→1→3|1件 0→0|2026-11-15|/ranking/fresh-seafood-consumption-quantity、/ranking/pasta-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに0%|
|/blog/marriage-unmarried-crisis|東京は婚姻率トップなのに出生率は全国最低──結婚と出産が切り離された都市の構造|31→26→8|1151→1373→377|7.19→7.47→7.53|8→1→0→4→3|2件 14→2|2026-06-07|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに140%|
|/ranking/beer-consumption-quantity|ビール消費量|1→19→1|65→249→36|6.28→7.34→7.97|4→0→0→0→1|0件 0→0|2026-11-05|/ranking/gpp-public-service、/ranking/vacuum-cleaner-consumption-quantity|変更しない（上振れの戻り）|W42の1クリックに対し後期1|
|/ranking/coffee-consumption-quantity|コーヒー消費量|38→31→13|1099→631→248|5.52→5.1→4.21|2→6→4→1→2|1件 5→0|2026-11-05|/ranking/fresh-seafood-consumption-quantity、/ranking/bacon-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/drinking-out-consumption-expenditure|飲酒代消費支出額|25→27→9|168→125→62|4.67→5.14→5.18|2→5→0→2→2|1件 1→3|2026-11-15|/ranking/chinese-noodles-consumption-quantity、/ranking/onion-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/hobby-participation-rate-reading|趣味としての読書の行動者率|10→22→4|128→230→87|4.9→5.32→5.92|6→2→1→1→0|1件 0→0|2026-11-05|/ranking/library-lending-books、/ranking/sports-participation-rate-basketball|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに67%|
|/blog/avg-salary-police-prefecture-prefecture-gap|警察職の給与、東京と長野で14万円差|17→61→44|377→1303→920|6.87→6.3→7.04|20→10→14→6→14|2件 48→31|2026-08-31|/blog/okinawa-municipal-finance|変更しない（上振れの戻り）|W42の17クリックに対し後期44|
|/blog/chocolate-expenditure-ranking|チョコ消費の王者、なぜ毎年入れ替わる?|28→32→15|792→851→504|5.66→5.36→4.43|9→1→5→6→3|2件 24→15|2026-11-02|/blog/tofu-consumption-prefecture-gap、/blog/sake-consumption-prefecture-gap|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに133%|
|/ranking/designated-difficult-disease|指定難病受給者証所持者数（都道府県別・疾患総数）|30→30→13|1034→849→325|7.42→7.74→7.88|2→5→4→1→3|1件 4→2|2026-11-05|/ranking/death-count、/ranking/psychiatric-hospital-avg-length-of-stay|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/average-age-of-first-marriage-wife|平均初婚年齢（妻）（妻の年齢）|3→22→6|207→495→228|9.25→6.66→6.23|7→1→4→1→0|1件 2→2|2026-11-05|/ranking/nuclear-family-household-count、/ranking/densely-populated-area|変更しない（上振れの戻り）|W42の3クリックに対し後期6|
|/ranking/cheese-consumption-quantity|チーズ消費量|16→28→12|339→501→255|5.21→4.73→4.08|5→2→5→3→2|0件 0→0|2026-11-05|/ranking/pasta-consumption-quantity、/ranking/bacon-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/cup-noodles-consumption-quantity|カップ麺消費量|25→37→21|732→641→426|4.68→4.96→4.26|4→9→8→0→4|0件 0→0|2026-11-05|/ranking/fresh-seafood-consumption-quantity、/ranking/bacon-consumption-quantity|変更しない（上振れの戻り）|W42の25クリックに対し後期21|
|/blog/avg-height-high-school-2nd-male|高校2年男子の身長、新潟・福井171cmが沖縄より3.4cm高い理由とは|39→31→16|5864→6260→3267|7.7→7.93→7.33|11→0→8→3→5|4件 238→122|2026-06-21|条件に合うページなし|差し替え稿を審査へ|書き直した稿がある|
|/blog/sewerage-coverage-rate-prefecture-gap|下水道普及率、なぜ東京と徳島で差が開くのか|9→20→5|682→1470→515|7.38→7.22→7.85|5→3→0→2→0|1件 15→5|2026-09-02|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに40%|
|/ranking/convenience-store-count-commercial|コンビニエンスストア店舗数|81→23→8|2552→1065→230|5.18→7.89→8.54|4→1→5→1→1|2件 8→7|2026-11-05|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/food-manufacturing-shipment-amount|食料品製造業の製造品出荷額等（中分類09・個人経営を除く全規模・再集計参考値）|10→22→7|502→646→193|5.61→5.04→5.22|5→2→2→3→0|1件 0→1|2026-10-08|/ranking/manufacturing-industry-added-value|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに60%|
|/blog/convenience-store-density-map|コンビニが最も多い県、少ない県|90→29→15|3784→970→381|7.62→7.14→6.95|6→2→3→6→4|1件 0→0|2026-05-28|/blog/convenience-store-count-commercial-prefecture-gap、/blog/retail-sales-amount-by-prefecture-prefecture-gap|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに200%|
|/ranking/railway-passengers|鉄道駅 乗降客数|18→25→11|291→371→113|7.33→8.13→8.18|6→1→5→3→2|1件 0→0|2026-08-27|/ranking/airport-count、/ranking/road-tunnel-diagnosed-count|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに125%|
|/ranking/yogurt-consumption-expenditure|ヨーグルト消費支出額|7→20→6|125→163→107|5.79→4.49→4.29|5→1→3→1→1|1件 1→3|2026-11-15|/ranking/black-tea-consumption-quantity、/ranking/tablet-ownership-multi-person-households-per-1000|変更しない（上振れの戻り）|W42の7クリックに対し後期6|
|/blog/semiconductor-electronics-regional-map|TSMC前夜の半導体地図、なぜ主役は九州でなく三重と東北なのか|26→36→23|1022→1342→794|5.99→5.98→6.75|4→1→7→7→8|58件 1058→626|2026-05-28|/blog/manufacturing-output-outlier-cities|年を更新|manufacturing-shipment-amount 2023→2024|
|/ranking/salmon-consumption-quantity|さけ消費量|18→22→9|518→400→141|5.22→4.95→5.04|6→2→6→1→0|0件 0→0|2026-11-05|/ranking/potato-consumption-quantity、/ranking/bonito-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに67%|
|/ranking/tobacco-consumption-expenditure|たばこ消費支出額|15→21→8|382→448→174|5.56→5.32→4.49|8→3→4→1→0|1件 0→2|2026-11-15|/ranking/fresh-seafood-consumption-quantity、/ranking/potato-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに62%|
|/blog/food-manufacturing-establishments-prefecture-gap|食料品製造業の事業所は北海道が最多なのでしょうか|—→13→1|—→424→250|—→5.79→6.02|7→1→0→0→0|2件 32→10|2026-10-28|/blog/manufacturing-output-outlier-cities|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに86%|
|/blog/miso-consumption-quantity-prefecture-gap|みそ消費量、長野vs沖縄で2.4倍|6→18→6|317→540→169|6.83→6.02→5.59|7→0→3→1→2|1件 53→32|2026-11-09|/blog/instant-noodles-consumption-prefecture-gap、/blog/sake-consumption-prefecture-gap|変更しない（上振れの戻り）|W42の6クリックに対し後期6|
|/blog/piano-ownership-prefecture-gap|山梨が全国トップのピアノ保有数｜なぜ大都市が沈み内陸県が強い? (2014年度)|3→27→15|106→576→297|6.34→6.66→6.52|4→0→5→5→5|1件 17→3|2026-06-04|/blog/pork-consumption-quantity、/blog/instant-noodles-consumption-prefecture-gap|変更しない（上振れの戻り）|W42の3クリックに対し後期15|
|/blog/road-length-per-km2-vs-average-road-traffic-volume|道路密度と交通量、なぜ同じ都府県が並ぶ?|1→12→0|62→326→105|6.5→5.77→6.12|3→0→0→0→0|3件 35→21|2026-08-30|/blog/road-infrastructure-density|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/blog/udon-soba-food-culture-prefecture-map|近畿は家、関東は外食｜生うどん・そばの地図|7→13→1|116→180→68|6.78→6.47→6.41|6→0→0→0→1|3件 220→188|2026-11-14|/blog/food-price-regional-2026、/blog/saitama-food-culture|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに120%|
|/ranking/employed-people-ratio-primary|第1次産業就業者比率|3→25→13|75→836→394|5.81→4.77→4.58|8→8→2→1→2|24件 14→29|2026-11-05|条件に合うページなし|役割の書き分けと相互リンク|同じ指標の他ページ 14→29クリック|
|/ranking/game-console-consumption-expenditure|ゲーム機消費支出額|8→14→2|122→166→27|4.84→4.2→4.56|0→2→0→0→0|1件 0→1|2026-11-15|/ranking/black-tea-consumption-quantity、/ranking/green-beans-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/konbu-consumption-expenditure|こんぶ消費支出額|10→20→8|185→186→137|7.92→4.99→4.78|1→3→3→1→1|0件 0→0|2026-11-15|/ranking/cooking-oil-consumption-quantity、/ranking/shrimp-consumption-quantity|変更しない（上振れの戻り）|W42の10クリックに対し後期8|
|/ranking/new-hire-count|入職者数|9→12→0|219→245→84|6.72→6.77→6.36|4→0→0→0→0|1件 1→0|2026-11-05|/ranking/secondary-industry-employees-per-establishment-census、/ranking/starting-salary-university|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/non-regular-employment-rate|非正規雇用率|12→23→11|113→150→91|4.66→4.88→5.0|8→0→5→4→2|1件 4→3|2026-11-05|/ranking/scheduled-salary-male、/ranking/regular-cash-salary-male-pre2019|変更しない（上振れの戻り）|W42の12クリックに対し後期11|
|/ranking/whisky-consumption-expenditure|ウイスキー消費支出額|3→15→3|49→158→44|5.51→4.51→5.39|5→2→0→1→0|0件 0→0|2026-11-15|/ranking/tablet-ownership-multi-person-households-per-1000、/ranking/black-tea-consumption-quantity|変更しない（上振れの戻り）|W42の3クリックに対し後期3|
|/ranking/wine-consumption-expenditure|ワイン消費支出額|2→16→4|64→159→68|10.73→5.0→5.31|6→0→3→1→0|1件 1→0|2026-11-15|/ranking/squid-consumption-quantity、/ranking/cooking-oil-consumption-quantity|変更しない（上振れの戻り）|W42の2クリックに対し後期4|
|/blog/croquette-consumption-expenditure-prefecture-gap|コロッケ支出、富山市は札幌市の2.4倍|1→15→4|38→182→60|5.16→5.41→5.62|11→1→1→2→0|1件 4→0|2026-11-25|/blog/aomori-food-culture、/blog/toyama-food-culture|変更しない（上振れの戻り）|W42の1クリックに対し後期4|
|/blog/development-history-place-name-map|「新田」の地名はどこに多く残るのか|9→19→8|709→1091→696|6.37→6.19→7.19|3→1→1→5→1|0件 0→0|2026-07-16|/blog/students-per-teacher-class-size-gap、/blog/barber-beauty-salon-regional-gap|変更しない（上振れの戻り）|W42の9クリックに対し後期8|
|/ranking/air-conditioner-consumption-quantity|エアコン購入数量|4→12→1|202→243→81|4.48→4.58→5.05|2→0→1→0→0|1件 7→2|2026-11-05|/ranking/taro-consumption-quantity、/ranking/sweet-potato-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/banana-consumption-quantity|バナナ消費量|13→30→19|398→414→250|5.83→4.0→3.83|24→7→4→4→4|1件 6→6|2026-11-05|/ranking/apple-consumption-quantity、/ranking/bonito-consumption-quantity|変更しない（上振れの戻り）|W42の13クリックに対し後期19|
|/ranking/beer-consumption-expenditure|ビール消費支出額|4→14→3|23→138→30|5.52→5.07→4.6|0→1→1→0→1|2件 7→6|2026-11-15|/ranking/chinese-noodles-consumption-quantity、/ranking/butter-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/cake-consumption-expenditure|ケーキ消費支出額|37→25→14|308→330→204|5.59→4.78→4.15|6→6→4→1→3|1件 0→1|2026-11-15|/ranking/potato-consumption-quantity、/ranking/wholesale-annual-sales-amount|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに0%|
|/ranking/commute-by-bicycle|自宅外通勤・通学者数（自転車）（自転車通勤・通学）|5→20→9|183→420→247|6.99→6.28→5.79|5→1→3→1→4|19件 17→10|2026-11-05|条件に合うページなし|変更しない（上振れの戻り）|W42の5クリックに対し後期9|
|/ranking/fishery-species-catch-mackerel|サバ類漁獲量|10→19→8|875→1263→523|7.25→5.53→5.53|3→3→1→3→1|0件 0→0|2026-11-05|/ranking/fishery-species-catch-snow-crab、/ranking/forestry-mushroom-output-value|変更しない（上振れの戻り）|W42の10クリックに対し後期8|
|/ranking/instant-noodles-consumption-quantity|即席麺消費量|12→17→6|240→249→89|6.17→4.8→5.0|1→4→2→0→0|1件 15→12|2026-11-05|/ranking/sweet-potato-consumption-quantity、/ranking/taro-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに-300%|
|/ranking/shampoo-consumption-expenditure|シャンプー消費支出額|2→14→3|15→92→58|6.07→6.15→6.03|1→1→0→2→0|1件 0→0|2026-11-15|/ranking/curry-roux-consumption-quantity、/ranking/konbu-consumption-quantity|変更しない（上振れの戻り）|W42の2クリックに対し後期3|
|/blog/agriculture-output-employment-productivity-gap|農業就業人口が多い県ほど産出額は大きい?|1→10→0|60→338→112|6.0→7.41→7.92|0→0→0→0→0|5件 9→5|2026-10-09|/blog/agriculture-hokkaido-dominance、/blog/sixth-industry-direct-sales|年を更新|agricultural-output 2014→2024|
|/blog/lake-count-prefecture-gap|湖沼の数はなぜ北海道だけ突出するのか|6→12→2|304→530→276|5.95→6.28→6.98|1→0→0→1→1|1件 12→14|2026-08-30|/blog/road-infrastructure-density、/blog/sunshine-pacific-vs-nihonkai|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/blog/public-bath-count-per-100k-prefecture-gap|人口10万人当たりの一般公衆浴場数が最も多い県は？青森県が首位|—→10→0|—→2300→1843|—→8.09→8.22|8→0→0→0→0|0件 0→0|2026-11-29|条件に合うページなし|変更しない（題名変更の観測中）|12/14題名変更(BLOG-CTR-TITLE-BATCH-04、12/28判定)|
|/ranking/consumer-price-difference-index-housing|消費者物価地域差指数（住居）|8→11→1|66→801→117|8.58→8.23→7.94|3→0→0→1→0|0件 0→0|2026-11-05|/ranking/beef-consumption-quantity、/ranking/dried-udon-soba-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/cut-flowers-consumption-expenditure|切り花消費支出額|30→24→14|196→155→90|4.26→4.21→3.61|3→3→5→5→1|1件 0→0|2026-11-15|/ranking/green-beans-consumption-quantity、/ranking/tablet-ownership-multi-person-households-per-1000|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに0%|
|/ranking/fire-deaths-per-100k|火災死亡者数|3→14→4|113→202→193|6.19→5.58→5.64|7→0→3→0→1|1件 0→1|2026-11-05|/ranking/natural-disaster-missing-persons、/ranking/individual-evacuation-plan-coverage-rate|変更しない（上振れの戻り）|W42の3クリックに対し後期4|
|/ranking/food-expenditure-total|食料費（総数）|3→19→9|43→193→89|5.4→4.89→5.47|6→4→2→3→0|0件 0→0|2026-11-15|/ranking/shrimp-consumption-quantity、/ranking/cooking-oil-consumption-quantity|変更しない（上振れの戻り）|W42の3クリックに対し後期9|
|/ranking/hobby-participation-rate-video-games|ゲームの行動者率|0→11→1|44→294→131|5.66→5.69→5.24|0→1→0→0→0|1件 0→0|2026-11-05|/ranking/hobby-participation-rate-pachinko、/ranking/sports-participation-rate-softball|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/hospital-staff-by-occupation|保健所常勤職員数（総数）（地域保健事業報告）|10→12→2|66→88→47|4.71→5.89→6.74|1→2→0→0→0|0件 0→0|2026-11-05|/ranking/average-length-of-stay、/ranking/single-mother-public-assistance-households|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに-100%|
|/ranking/metabolic-syndrome-prevalence-among-checkup-recipients|健診受診者のメタボ該当割合（40～74歳・特定健診受診者が分母）|12→32→22|113→261→260|4.42→4.05→3.2|3→3→5→9→5|1件 0→4|2026-09-10|/ranking/inpatient-rate-per-100k、/ranking/pharmaceutical-sales-count|変更しない（上振れの戻り）|W42の12クリックに対し後期22|
|/ranking/prefectural-manager-female-share|都道府県の管理職に占める女性の割合|8→16→6|84→157→137|6.23→5.48→5.28|2→0→0→6→0|0件 0→0|2026-09-10|/ranking/independent-revenue-prefecture、/ranking/voter-turnout-mayor|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/regional-industry-co2-emissions-estimate|産業部門のCO₂排出量推計（製造業・建設業・鉱業・農林水産業）|2→14→4|43→356→158|6.47→6.72→7.45|3→2→1→0→1|0件 0→0|2026-09-10|/ranking/waste-recycling-rate、/ranking/ambulance-hospital-arrival-time|変更しない（上振れの戻り）|W42の2クリックに対し後期4|
|/ranking/sewerage-coverage-rate|下水道処理人口普及率|1→15→5|90→531→298|6.82→6.14→5.74|4→3→2→0→0|1件 20→5|2026-11-05|/ranking/road-expressway-length、/ranking/port-count|変更しない（上振れの戻り）|W42の1クリックに対し後期5|

### A2（32件）

|パス|問い|クリック|表示|順位|7日クリック|同じ指標の他ページ|変更日|対照|処置|根拠|
|---|---|---|---|---|---|---|---|---|---|---|
|/ranking/dual-income-household-ratio|共働き世帯割合|62→117→20|805→2576→1354|5.44→6.99→21.14|12→5→5→5→5|10件 12→7|2026-11-05|条件に合うページなし|順位の再判定まで本文を維持|平均順位 6.99→21.14。コアアップデート完了から7日後に比べる|
|/ranking/annual-sunshine-duration|年間日照時間|238→75→9|4727→2065→276|4.8→4.83→8.85|12→4→4→1→0|3件 33→33|2026-11-05|条件に合うページなし|順位の再判定まで本文を維持|平均順位 4.83→8.85。コアアップデート完了から7日後に比べる|
|/ranking/fishing-port-count-by-type|漁港数（漁港種類計）（種類別）|5→43→1|257→4438→108|7.51→6.28→9.96|3→1→0→0→0|0件 0→0|2026-11-05|条件に合うページなし|順位の再判定まで本文を維持|平均順位 6.28→9.96。コアアップデート完了から7日後に比べる|
|/ranking/local-bonds-prefecture|地方債（都道府県財政）|14→45→4|207→560→202|5.27→4.31→10.34|12→2→1→0→1|0件 0→0|2026-11-05|/ranking/local-allocation-tax-prefecture、/ranking/national-treasury-disbursement-prefecture|順位の再判定まで本文を維持|平均順位 4.31→10.34。コアアップデート完了から7日後に比べる|
|/blog/high-school-teacher-salary-prefecture-gap|高校教員年収、なぜ和歌山が東京超え｜2.4倍差の理由 (2023)|48→42→6|1991→1740→478|7.79→8.05→13.23|14→1→0→3→2|2件 29→16|2026-07-09|/blog/chicken-consumption-prefecture-gap、/blog/potato-consumption-quantity|順位の再判定まで本文を維持|平均順位 8.05→13.23。コアアップデート完了から7日後に比べる|
|/blog/health-life-expectancy-structure|健康寿命トップはなぜ3年で変わる?|41→34→1|2946→1455→279|6.68→8.32→11.43|4→1→0→0→0|2件 7→5|2026-10-07|/blog/abortion-rate-prefecture-gap|順位の再判定まで本文を維持|平均順位 8.32→11.43。コアアップデート完了から7日後に比べる|
|/ranking/garbage-total-output|ごみ総排出量（総数）|1→44→11|37→1650→734|5.84→5.33→7.38|21→5→1→4→1|30件 39→35|2026-11-05|条件に合うページなし|順位の再判定まで本文を維持|平均順位 5.33→7.38。コアアップデート完了から7日後に比べる|
|/ranking/wine-consumption-quantity|ワイン消費量|11→34→2|185→232→54|4.66→3.91→6.3|0→0→2→0→0|0件 0→0|2026-11-05|/ranking/pickled-plum-consumption-quantity、/ranking/cabbage-consumption-quantity|順位の再判定まで本文を維持|平均順位 3.91→6.3。コアアップデート完了から7日後に比べる|
|/blog/household-solo-vs-dualincome|都市は独居、地方は共働き|2→34→4|157→1022→220|7.2→6.7→12.24|4→1→1→2→0|3件 51→17|2026-05-28|/blog/half-population-elderly-municipalities、/blog/unmarried-rate-40years-crisis|差し替え稿を審査へ|世帯数の誤りを直した稿がある|
|/blog/carpenter-income-prefecture-gap|大工の最高年収は広島682万円｜大都市を超える地方の県、なぜ稼げる? (2023)|1→24→0|25→284→99|6.24→9.99→13.55|2→0→0→0→0|1件 3→2|2026-06-04|/blog/housing-cost-livability-trend、/blog/earthquake-renovation-rate-prefecture-gap|順位の再判定まで本文を維持|平均順位 9.99→13.55。コアアップデート完了から7日後に比べる|
|/blog/railway-theme-overview|鉄道3指標でみる県差、沖縄はなぜ特異なのか|18→31→7|799→1219→327|7.75→6.87→9.73|6→2→4→0→1|2件 27→6|2026-08-30|条件に合うページなし|順位の再判定まで本文を維持|平均順位 6.87→9.73。コアアップデート完了から7日後に比べる|
|/blog/unemployment-structure|求人が多い県ほど失業者が少ない──なぜ北陸は「雇用最強」になれたのか|21→27→4|1095→1346→265|6.28→6.15→9.65|5→1→1→1→1|22件 8→22|2026-05-28|/blog/working-hours-overtime-gap|役割の書き分けと相互リンク|同じ指標の他ページ 8→22クリック|
|/ranking/average-weight-middle-school-second-grade-male|平均体重（中学2年・男子）|30→28→5|191→249→106|5.19→4.59→6.6|5→3→2→0→0|0件 0→0|2026-11-05|/ranking/swimming-pool-public、/ranking/child-consultation-center-cases|順位の再判定まで本文を維持|平均順位 4.59→6.6。コアアップデート完了から7日後に比べる|
|/blog/nurse-income-prefecture-gap|看護師年収は大阪568万・宮崎416万で1.4倍差｜なぜ給与水準トップの東京が中位に沈むのか|1→19→0|228→358→24|14.07→13.6→23.13|2→0→0→0→0|2件 3→0|2026-06-13|条件に合うページなし|年を更新|avg-salary-all-prefecture 2023→2024|
|/blog/police-officer-density-vs-crime-gap|なぜ警察官が手薄な埼玉ほど犯罪が多い｜守りと犯罪のズレ|33→26→8|1191→1227→462|6.62→5.86→8.81|4→5→1→1→1|0件 0→0|2026-05-30|/blog/students-per-teacher-class-size-gap、/blog/barber-beauty-salon-regional-gap|順位の再判定まで本文を維持|平均順位 5.86→8.81。コアアップデート完了から7日後に比べる|
|/ranking/voter-turnout-governor|都道府県知事選挙投票率|10→19→1|136→191→101|5.4→7.87→13.26|1→0→0→1→0|1件 6→3|2026-11-05|/ranking/voter-turnout-pref-assembly、/ranking/local-tax-prefecture|順位の再判定まで本文を維持|平均順位 7.87→13.26。コアアップデート完了から7日後に比べる|
|/ranking/avg-salary-police-prefecture|警察職 平均給与月額|26→48→31|615→754→615|6.31→7.09→14.21|11→1→4→14→12|2件 61→44|2026-08-27|/ranking/national-treasury-disbursement-prefecture、/ranking/local-allocation-tax-prefecture|順位の再判定まで本文を維持|平均順位 7.09→14.21。コアアップデート完了から7日後に比べる|
|/ranking/day-time-population-ratio|昼夜間人口比率（社会・人口統計体系）|—→22→5|—→933→339|—→6.45→9.49|7→2→1→1→1|30件 30→12|2026-11-05|/ranking/nuclear-family-household-count|順位の再判定まで本文を維持|平均順位 6.45→9.49。コアアップデート完了から7日後に比べる|
|/ranking/sleep-avg-time-male|睡眠の平均時間（男性）|19→17→2|127→210→33|8.57→7.37→10.58|4→0→1→0→1|1件 0→0|2026-11-05|/ranking/secondary-industry-employees-per-establishment-census、/ranking/starting-salary-university|順位の再判定まで本文を維持|平均順位 7.37→10.58。コアアップデート完了から7日後に比べる|
|/ranking/general-hospital-count|一般病院数（総数）|261→17→3|16433→818→262|5.53→6.22→10.01|3→1→0→2→0|2件 2→4|2026-11-23|/ranking/psychiatric-hospital-avg-length-of-stay、/ranking/death-count|順位の再判定まで本文を維持|平均順位 6.22→10.01。コアアップデート完了から7日後に比べる|
|/blog/day-time-population-prefecture-gap|昼間人口1位だけでは吸引力は分からない|5→12→0|464→672→151|8.68→8.33→12.08|0→0→0→0→0|14件 11→7|2026-08-29|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|順位の再判定まで本文を維持|平均順位 8.33→12.08。コアアップデート完了から7日後に比べる|
|/blog/income-quintile-overview|年収で消費支出はどこまで変わるのか|1→13→1|66→273→81|6.38→6.85→9.12|2→1→0→0→0|0件 0→0|2026-09-05|/blog/yato-yatsu-place-name-boundary、/blog/safe-driving-5-features|順位の再判定まで本文を維持|平均順位 6.85→9.12。コアアップデート完了から7日後に比べる|
|/blog/manufacturing-establishments-prefecture-gap|製造業の事業所はどこに集まるのか|14→18→6|1065→1477→562|7.36→6.98→9.05|5→2→1→0→3|2件 4→2|2026-08-29|条件に合うページなし|順位の再判定まで本文を維持|平均順位 6.98→9.05。コアアップデート完了から7日後に比べる|
|/blog/marriage-divorce-okinawa|結婚が多い県は離婚も多い、東京は例外|4→14→2|212→426→158|8.65→9.01→12.41|3→0→1→1→0|2件 26→8|2026-11-05|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|順位の再判定まで本文を維持|平均順位 9.01→12.41。コアアップデート完了から7日後に比べる|
|/blog/railway-station-count-prefecture-gap|鉄道駅の数はなぜ北海道が上位に入るのか|3→13→1|450→1272→383|9.18→8.27→11.18|4→0→0→1→0|2件 45→12|2026-08-30|条件に合うページなし|順位の再判定まで本文を維持|平均順位 8.27→11.18。コアアップデート完了から7日後に比べる|
|/ranking/sales-amount-private|売上金額（個人事業所（商業統計））|5→12→0|41→83→29|11.12→5.1→10.38|1→0→0→0→0|13件 2→2|2026-11-05|/ranking/sake-consumption-quantity、/ranking/vinegar-consumption-quantity|順位の再判定まで本文を維持|平均順位 5.1→10.38。コアアップデート完了から7日後に比べる|
|/blog/high-school-teacher-annual-income-vs-new-graduate-starting|教員の年収が高い県は初任給も高いのか?|—→17→6|—→320→206|—→6.87→10.15|6→1→2→2→1|2件 54→16|2026-10-28|/blog/coffee-consumption-prefecture-gap、/blog/real-income-taxpayer|順位の再判定まで本文を維持|平均順位 6.87→10.15。コアアップデート完了から7日後に比べる|
|/ranking/telework-rate|テレワーク実施率（有業者のうちテレワークを実施した人の割合）|8→11→0|65→95→69|4.68→6.78→9.88|3→0→0→0→0|3件 7→1|2026-11-05|/ranking/hobby-leisure-avg-time-unemployed-male、/ranking/female-parttime-workers|順位の再判定まで本文を維持|平均順位 6.78→9.88。コアアップデート完了から7日後に比べる|
|/blog/elementary-school-children-count|小学生はなぜ東京に集まるのか｜620,624人と26,620人を分ける都市集中の構造 (2024年度)|6→11→1|1075→1306→346|8.04→7.94→11.8|2→1→0→0→0|49件 316→385|2026-06-14|/blog/university-advancement-capacity|役割の書き分けと相互リンク|同じ指標の他ページ 316→385クリック|
|/blog/fishery-catch-aquaculture-shift|漁獲量85万トンの北海道 vs 愛媛｜なぜ「育てる漁業」が稼ぐのか|18→13→3|2869→1655→228|8.96→8.58→12.65|1→1→0→2→0|1件 0→0|2026-06-23|条件に合うページなし|順位の再判定まで本文を維持|平均順位 8.58→12.65。コアアップデート完了から7日後に比べる|
|/ranking/beef-cattle-count|肉用牛飼養頭数（肉用目的の牛の合計・肉用種と乳用種を含む）|2→12→2|221→497→95|6.43→5.86→7.92|2→0→0→1→1|1件 0→0|2026-10-08|/ranking/fishery-species-catch-snow-crab、/ranking/dairy-cattle-count|順位の再判定まで本文を維持|平均順位 5.86→7.92。コアアップデート完了から7日後に比べる|
|/ranking/golf-course-public|ゴルフ場数（公共）|3→10→0|493→640→26|9.54→8.9→26.04|0→0→0→0→0|1件 0→1|2026-11-05|/ranking/miscellaneous-school-students、/ranking/public-school-closures-cumulative|順位の再判定まで本文を維持|平均順位 8.9→26.04。コアアップデート完了から7日後に比べる|

### A3（8件）

|パス|問い|クリック|表示|順位|7日クリック|同じ指標の他ページ|変更日|対照|処置|根拠|
|---|---|---|---|---|---|---|---|---|---|---|
|/ranking/associate-professor-annual-income|大学准教授の平均年収|0→25→3|2→113→218|10.0→10.08→10.36|1→0→0→1→2|1件 0→0|2026-11-23|/ranking/fabric-softener-consumption-expenditure、/ranking/other-fresh-fish-consumption-quantity|順位帯・端末を固定して再計測|表示113→218で維持|
|/ranking/katsuobushi-consumption-quantity|かつお節・削り節消費量|37→29→14|534→350→584|4.55→3.83→4.6|1→4→4→4→2|0件 0→0|2026-11-05|/ranking/apple-consumption-quantity、/ranking/bonito-consumption-quantity|順位帯・端末を固定して再計測|表示350→584で維持|
|/ranking/regional-co2-emissions-estimate|地域のCO₂排出量推計（標準的手法・エネルギー起源と一般廃棄物焼却）|8→35→20|249→490→682|4.75→4.57→5.78|10→6→6→2→6|1件 0→0|2026-09-10|/ranking/ambulance-hospital-arrival-time、/ranking/tsunami-evacuation-tower-count|変更しない（上振れの戻り）|W42の8クリックに対し後期20|
|/ranking/psychiatric-bed-count|精神病床数（総数）|25→19→5|781→565→802|7.31→5.42→4.47|4→0→2→2→1|3件 1→1|2026-11-23|/ranking/abortion-rate、/ranking/pharmaceutical-sales-count|順位帯・端末を固定して再計測|表示565→802で維持|
|/ranking/gini-coefficient-disposable-income|等価可処分所得ジニ係数（総世帯・OECD新基準準拠）|4→14→3|78→149→176|7.0→6.57→9.49|6→2→0→0→1|1件 0→0|2026-11-05|/ranking/other-mushroom-consumption-quantity、/ranking/white-bread-consumption-quantity|順位帯・端末を固定して再計測|表示149→176で維持|
|/ranking/midwife-count|助産師数|2→12→1|37→97→109|5.73→5.62→8.39|6→0→0→0→1|0件 0→0|2026-11-05|/ranking/public-health-nurse-count、/ranking/deaths-cerebrovascular-disease|順位帯・端末を固定して再計測|表示97→109で維持|
|/ranking/turnover-rate|離職率|8→24→13|400→331→362|3.97→4.51→5.45|4→2→2→0→9|1件 0→3|2026-11-05|/ranking/scheduled-salary-male、/ranking/regular-cash-salary-male-pre2019|変更しない（上振れの戻り）|W42の8クリックに対し後期13|
|/ranking/deaths-lifestyle-diseases|生活習慣病による死亡者数（総数）|24→31→21|193→239→256|4.2→4.22→4.36|10→6→7→3→5|1件 0→0|2026-11-05|/ranking/densely-populated-area、/ranking/population-density-per-km2-total-area|変更しない（上振れの戻り）|W42の24クリックに対し後期21|

### A4（39件）

|パス|問い|クリック|表示|順位|7日クリック|同じ指標の他ページ|変更日|対照|処置|根拠|
|---|---|---|---|---|---|---|---|---|---|---|
|/ranking/hair-coloring-consumption-expenditure|ヘアカラーリング剤消費支出額|1→112→6|13→350→31|3.62→2.5→3.58|4→1→5→0→0|1件 0→0|2026-11-05|/ranking/apple-consumption-quantity、/ranking/bonito-consumption-quantity|変更しない（上振れの戻り）|W42の1クリックに対し後期6|
|/ranking/physical-disability-certificates-issued|身体障害者手帳交付数（総数）|17→62→9|931→1408→291|4.99→4.34→5.45|4→1→2→3→3|1件 0→0|2026-11-05|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに300%|
|/blog/professor-income-prefecture-gap|大学教授の年収は県で426万円違う｜東京1225万vs宮崎799万、なぜ?|3→57→6|85→1175→305|8.39→9.15→10.73|11→2→0→2→2|2件 14→1|2026-06-04|/blog/university-advancement-capacity|変更しない（上振れの戻り）|W42の3クリックに対し後期6|
|/ranking/school-teacher-annual-income|小中学校教員の平均年収|41→71→26|715→1130→692|7.25→7.88→8.98|26→10→3→8→5|1件 6→1|2026-11-23|/ranking/junior-high-club-per100-soft-tennis、/ranking/miscellaneous-school-students|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに76%|
|/ranking/table-salt-consumption-quantity|食塩消費量|14→54→12|347→784→170|6.26→6.17→4.89|0→1→6→2→3|1件 0→0|2026-11-05|/ranking/beef-consumption-quantity、/ranking/pork-consumption-quantity|変更しない（上振れの戻り）|W42の14クリックに対し後期12|
|/ranking/pm25-general-station-compliance-rate|PM2.5の環境基準達成率（一般環境大気測定局）|11→37→7|126→484→157|7.14→5.13→6.99|2→2→5→0→0|1件 0→4|2026-09-10|/ranking/ambulance-hospital-arrival-time、/ranking/waste-recycling-rate|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに0%|
|/ranking/future-population|将来推計人口（IPSS令和5年推計）|9→37→11|81→412→264|5.98→4.6→5.92|13→6→3→2→0|1件 22→3|2026-08-27|/ranking/densely-populated-area、/ranking/nuclear-family-household-count|変更しない（上振れの戻り）|W42の9クリックに対し後期11|
|/blog/local-government-debt-burden|地方債残高は歳出の何倍か|209→55→30|2365→1477→689|4.79→5.55→7.17|18→7→5→14→4|3件 10→2|2026-12-01|/blog/okinawa-municipal-finance|年を更新|future-burden-ratio 2022→2024|
|/blog/precipitation-snow-regional-gap|「雨が多い」と「雨の日が多い」は別物──47都道府県を4タイプに分類すると見えてくること|52→45→20|4257→2805→1023|7.09→7.45→9.11|15→5→6→2→7|2件 88→34|2026-05-28|/blog/annual-sunshine-duration-prefecture-gap、/blog/sunshine-pacific-vs-nihonkai|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに125%|
|/ranking/single-person-households|単独世帯数|3→25→2|74→294→45|7.14→6.37→5.18|10→0→0→2→0|1件 3→3|2026-11-05|/ranking/densely-populated-area、/ranking/nuclear-family-household-count|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/high-school-count|高等学校数（総数）|12→29→7|392→1352→608|6.38→6.84→8.54|6→3→3→1→0|24件 8→9|2026-11-05|/ranking/junior-high-club-per100-soft-tennis、/ranking/miscellaneous-school-students|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに50%|
|/blog/aging-solo-living-crisis|高齢者の5人に1人がひとり暮らし|43→45→24|1725→1900→596|8.07→7.71→9.02|4→7→6→6→5|2件 0→1|2026-05-28|条件に合うページなし|差し替え稿を審査へ|平均の呼び方を直した稿がある。年の更新は YEARS-DOWNSTREAM-FOLLOW-01 に残る|
|/blog/farmland-crisis-abandoned-land|耕作放棄地42.3万ha、なぜ東北に集中?|36→37→16|1188→1223→465|6.27→6.85→8.6|8→7→3→4→2|2件 0→0|2026-05-28|/blog/dairy-cattle-hokkaido-monopoly、/blog/fishery-workers-prefecture-gap|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに17%|
|/ranking/food-self-sufficiency-rate-calorie|食料自給率（カロリーベース）|19→26→5|4084→2418→515|4.58→5.48→7.29|6→2→2→1→0|3件 3→0|2026-12-01|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに67%|
|/blog/food-spending-pattern|「食」の消費パターン県間比較|17→31→11|390→468→279|6.21→5.76→7.59|5→1→3→2→5|2件 10→13|2026-05-28|/blog/instant-noodles-consumption-prefecture-gap、/blog/sake-consumption-prefecture-gap|年を更新|bread-consumption-expenditure 2024→2025・cup-noodles-consumption-expenditure 2024→2025・fresh-udon-soba-consumption-expenditure 2024→2025・rice-consumption-expenditure 2024→2025|
|/blog/renewable-energy-regional-gap|再エネが届く県、届かない県|22→31→12|463→577→251|6.55→8.34→6.48|6→3→3→3→3|3件 3→3|2026-05-28|/blog/new-housing-starts-prefecture-gap|差し替え稿を審査へ|風力の図に太陽光の住宅数が描かれていた。直した稿がある|
|/ranking/grilled-eel-consumption-expenditure|うなぎのかば焼き消費支出額|44→24→5|712→499→202|4.58→4.26→6.1|1→1→3→1→0|1件 0→0|2026-11-15|/ranking/pasta-consumption-quantity、/ranking/bacon-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに0%|
|/ranking/pig-count|豚飼養頭数（子取り用めす・種おす・肥育豚等の合計）|6→19→0|375→1017→224|7.29→5.84→6.89|3→0→0→0→0|1件 0→0|2026-10-08|/ranking/fishery-species-catch-snow-crab、/ranking/forestry-mushroom-output-value|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/retail-store-count|小売店数（総数）|19→25→7|422→446→297|4.05→3.9→5.64|4→3→1→2→1|27件 3→9|2026-11-05|/ranking/convenience-store-sales-monthly、/ranking/manufacturing-establishment-site-area|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに33%|
|/blog/estat-7-techniques-from-unusable-to-usable|e-Stat の「使えない」を「使える」に変える 7 つのテクニック|10→17→2|470→550→125|7.7→7.83→6.3|2→0→0→1→1|24件 8→2|2026-06-04|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに200%|
|/blog/prefectural-income-gdp-ranking|所得上位の福井がGDPでは下位なのはなぜ?|27→22→7|1546→1728→356|8.53→8.83→10.67|9→1→2→1→3|10件 218→42|2026-11-05|/blog/chicken-consumption-prefecture-gap、/blog/potato-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに133%|
|/ranking/long-term-care-certified-persons|要支援・要介護認定者数|7→24→10|142→398→164|8.07→6.56→7.69|8→0→4→4→2|0件 0→0|2026-09-10|/ranking/death-count、/ranking/psychiatric-hospital-avg-length-of-stay|変更しない（上振れの戻り）|W42の7クリックに対し後期10|
|/ranking/piano-ownership-multi-person-households-per-1000|ピアノ・電子ピアノ所有数量（千世帯当たり）|0→17→3|25→262→54|6.88→6.93→8.65|1→1→0→1→1|1件 27→15|2026-11-05|/ranking/gpp-public-service、/ranking/vacuum-cleaner-consumption-quantity|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/blog/food-consumption-prefecture-battle|なぜ山形はラーメン王者なのか｜家計調査で見る食の県民性対決|28→15→2|1418→1163→181|6.67→8.05→9.15|1→1→1→0→0|2件 4→2|2026-09-05|/blog/chicken-consumption-prefecture-gap、/blog/potato-consumption-quantity|年を更新|beer-consumption-expenditure 2024→2025・coffee-consumption-expenditure 2024→2025・gyoza-frozen-consumption-expenditure 2024→2025・icecream-consumption-expenditure 2024→2025・ramen-dining-consumption-expenditure 2024→2025・sushi-dining-consumption-expenditure 2024→2025・white-bread-consumption-expenditure 2024→2025・wine-consumption-expenditure 2024→2025・yakiniku-consumption-expenditure 2024→2025|
|/blog/municipality-count-prefecture-gap|市町村数179対15をどう読むか|13→14→1|2155→6287→1237|8.72→8.84→10.16|1→1→0→0→0|1件 0→0|2026-08-29|条件に合うページなし|変更しない（題名変更の観測中）|12/14題名変更(BLOG-CTR-TITLE-BATCH-04、12/28判定)|
|/blog/rice-consumption-quantity-ranking|米どころ新潟、消費トップに届かず|72→50→37|2181→2634→972|5.88→6.18→4.94|7→6→11→18→2|1件 124→97|2026-11-14|/blog/potato-consumption-quantity、/blog/chicken-consumption-prefecture-gap|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに20%|
|/ranking/fishery-workers|漁業就業者数|16→21→8|733→793→256|6.45→6.45→5.42|5→1→2→3→2|1件 6→1|2026-11-05|/ranking/forestry-mushroom-output-value、/ranking/fishery-species-catch-snow-crab|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに133%|
|/ranking/university-professor-annual-income|大学教授の平均年収|1→14→1|19→243→45|7.63→13.31→14.82|3→0→0→1→0|2件 57→6|2026-11-23|条件に合うページなし|変更しない（上振れの戻り）|W42の1クリックに対し後期1|
|/ranking/chicken-consumption-quantity|鶏肉消費量|12→13→1|304→405→76|6.01→6.61→4.26|3→0→0→1→0|2件 99→36|2026-11-05|/ranking/other-bread-consumption-quantity、/ranking/dried-udon-soba-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/blog/public-phone-count|公衆電話は東京だけ残った？1位10,717個vs最下位509個・21倍差の理由|14→19→8|4802→1199→618|7.9→6.54→8.06|5→1→4→1→2|4件 18→9|2026-06-14|条件に合うページなし|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに133%|
|/blog/temperature-extremes-map|最も猛暑日が多い県は沖縄ではなく京都|10→11→0|1612→4195→782|7.46→8.06→9.31|6→0→0→0→0|1件 0→2|2026-05-28|/blog/annual-sunshine-duration-prefecture-gap|差し替え稿を審査へ|contents/blog に未公開の差し替え稿がある|
|/blog/urban-parks-green-infrastructure|都市公園、1人何m2？|20→15→4|647→655→182|6.86→6.38→8.07|2→0→0→1→3|0件 0→0|2026-05-28|/blog/students-per-teacher-class-size-gap、/blog/barber-beauty-salon-regional-gap|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/ranking/road-total-length|道路実延長（合計（高速道路を除く））|20→18→7|590→643→272|6.03→5.11→6.45|1→0→5→1→1|1件 0→0|2026-11-05|/ranking/road-expressway-length、/ranking/port-count|変更しない（需要・季節を照合）|7日クリックは減っていない|
|/blog/census-2025-population-change-rate-prefecture|5年で人口が増えたのは東京だけ|4→10→0|316→417→122|7.94→8.38→10.0|2→0→0→0→0|32件 6→8|2026-09-30|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/blog/habitable-area-land-use|土地が少ない県ほど効率的に使っている逆説|19→14→4|2172→1877→704|7.68→7.85→9.22|7→2→1→0→1|21件 1→3|2026-05-28|/blog/annual-sunshine-duration-prefecture-gap、/blog/sunshine-pacific-vs-nihonkai|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに83%|
|/ranking/chuhai-consumption-quantity|チューハイ・カクテル消費量|2→11→1|30→58→11|3.83→3.45→2.18|1→0→0→1→0|0件 0→0|2026-11-05|/ranking/microwave-ownership-multi-person-households-per-1000、/ranking/amusement-industry-establishments|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/education-cost-all-households|教育費（全世帯）|10→14→4|30→81→33|5.07→3.95→5.64|5→0→4→0→0|0件 0→0|2026-11-05|/ranking/pumpkin-consumption-quantity、/ranking/dried-shiitake-consumption-quantity|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/retail-sales-amount-by-prefecture|小売業年間商品販売額（経済センサス活動調査）|7→12→2|314→326→223|6.69→6.44→7.5|3→0→1→1→0|1件 2→1|2026-11-05|/ranking/convenience-store-sales-monthly、/ranking/retail-store-count-alt|変更しない（需要・季節を照合）|7日クリックの減りのうちW47までに100%|
|/ranking/stillbirths-after-22-weeks|死産数（妊娠22週以後）|3→10→0|47→172→16|5.85→3.98→5.81|0→0→0→0→0|0件 0→0|2026-11-05|/ranking/child-abuse-consultation-cases、/ranking/nursery-waiting-children-count|変更しない（需要・季節を照合）|7日クリックは減っていない|

### B（22件）

|パス|問い|クリック|表示|順位|7日クリック|同じ指標の他ページ|変更日|対照|処置|根拠|
|---|---|---|---|---|---|---|---|---|---|---|
|/ranking/public-bath-count|一般公衆浴場数（総数）|0→1→6|6→185→1986|7.83→7.48→6.25|1→0→0→2→4|0件 0→0|2026-11-05|/ranking/tertiary-industry-establishment-ratio-census、/ranking/number-of-hotel-rooms|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/roadside-station-count-prefecture-gap|道の駅が多い県は休憩しやすい？|18→12→8|9134→3413→1178|8.63→7.65→8.3|7→0→5→1→2|3件 4→2|2026-09-06|条件に合うページなし|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/towns-villages-larger-than-cities|市より人口が多い町があるのはなぜか|0→1→0|10→118→1086|9.5→8.45→8.52|1→0→0→0→0|35件 68→36|2026-07-16|/blog/municipality-population-decline-tiers、/blog/aging-rate-akita-vs-okinawa|差し替え稿を審査へ|書き直した稿がある|
|/blog/kanagawa-food-culture|神奈川の食卓｜ハムとしゅうまいの首位、なぜ横浜?|3→4→7|87→99→593|5.97→5.23→4.74|1→0→3→4→0|1件 2→4|2026-11-09|/blog/okayama-food-culture、/blog/fukui-food-culture|変更しない（上振れの戻り）|W42の3クリックに対し後期7|
|/ranking/average-height-high-school-second-grade-female|平均身長（高校2年・女子）|2→1→1|23→69→586|6.96→6.81→7.29|1→0→0→0→1|0件 0→0|2026-11-05|/ranking/hobby-participation-rate-cinema、/ranking/hobby-participation-rate-classical-music|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/child-height-regional-gap|牛乳をよく飲む高知が身長最下位|6→6→7|485→510→571|8.68→7.51→8.14|2→0→4→2→1|2件 16→11|2026-05-28|/blog/university-advancement-capacity、/blog/library-museum-cultural-capital|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/nuclear-power-plant-count-prefecture-gap|原発の「0か所」は施設なし？33基と15発電所の違い|2→8→0|837→1119→532|5.63→4.56→4.45|1→0→0→0→0|0件 0→0|2026-09-01|/blog/students-per-teacher-class-size-gap、/blog/ishikawa-municipal-finance|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/welfare-expenses-squeeze|民生費が土木費を逆転したのは2009年度|0→13→7|113→1678→527|5.97→3.19→5.03|10→2→2→3→0|1件 0→0|2026-11-29|条件に合うページなし|年を更新|total-population 2022→2025|
|/blog/airport-count-prefecture-gap|空港ゼロの県はなぜ内陸に集中するのか|8→4→3|679→1372→475|8.24→9.49→11.61|2→0→1→2→0|3件 6→0|2026-08-30|条件に合うページなし|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/population-density-urbanization|埼玉が昼夜人口比率で全国最下位の理由──高密度なのに昼間だれもいない|12→7→3|989→1029→449|7.79→7.62→7.36|0→1→1→0→1|23件 3→9|2026-05-28|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|役割の書き分けと相互リンク|同じ指標の他ページ 3→9クリック|
|/ranking/fishery-species-catch-tuna|マグロ類漁獲量|0→3→3|145→373→446|7.43→6.61→6.51|2→2→1→0→0|1件 4→0|2026-11-05|/ranking/roundwood-production-volume、/ranking/fishery-species-catch-snow-crab|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/distinctive-place-name-kanji-by-prefecture|47都道府県、地名で一番「特徴的」な漢字は何か|13→10→1|1073→956→444|7.37→7.17→7.99|2→0→0→1→0|0件 0→0|2026-07-17|/blog/barber-beauty-salon-regional-gap、/blog/ishikawa-municipal-finance|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/natural-increase-rate-prefecture-gap|自然増減率1位でも人口は減っている|4→8→2|331→939→361|7.42→5.71→4.2|3→0→1→0→1|2件 1→0|2026-08-29|/blog/osaka-migration-flow、/blog/half-population-elderly-municipalities|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/ranking/public-phone-count|公衆電話設置台数（総数）|19→11→5|6661→509→360|6.47→6.5→6.22|2→1→0→2→2|4件 26→12|2026-11-05|/ranking/post-office-count、/ranking/pc-ownership-multi-person-households-per-1000|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/sewage-treatment-coverage-rate-vs-flush-toilet-population|汚水処理人口普及率はなぜ水洗化率と一致しないのか|9→11→5|412→809→341|7.23→7.19→8.22|2→1→1→2→1|3件 14→3|2026-08-31|/blog/main-road-paving-rate-prefecture-gap、/blog/paved-road-total-length|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/ranking/fishery-species-catch-bonito|カツオ漁獲量|3→8→4|413→918→338|7.75→6.83→8.6|1→3→1→0→0|2件 69→34|2026-11-05|/ranking/forestry-mushroom-output-value、/ranking/fishery-species-catch-snow-crab|変更しない（上振れの戻り）|W42の3クリックに対し後期4|
|/blog/local-tax-regional-gap|埼玉に733万人いても地方税が薄い真因──法人税収が東京に流れるベッドタウン構造|12→10→3|492→552→333|6.12→5.84→6.64|6→3→0→0→0|2件 10→8|2026-05-28|/blog/okinawa-municipal-finance、/blog/prefectural-debt-future-burden|差し替え稿を審査へ|平均の呼び方を直した稿がある。年の更新は YEARS-DOWNSTREAM-FOLLOW-01 に残る|
|/blog/wholesale-annual-sales-amount-prefecture-gap|卸売業の販売額はなぜ東京都に集中するのか|5→3→4|228→395→333|5.48→5.79→5.05|1→1→0→3→0|18件 29→32|2026-09-02|/blog/banana-consumption-quantity、/blog/cheese-expenditure-ranking|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/prefectural-height-male-female-gap|なぜ東北の子は背が高い?──小5身長は青森141.4cm vs 愛媛138.5cm、半世紀続く東西差|1→5→4|18→388→328|5.33→7.08→6.9|1→2→1→1→0|3件 8→10|2026-06-23|/blog/library-museum-cultural-capital、/blog/education-cost-per-child|変更しない（上振れの戻り）|W42の1クリックに対し後期4|
|/blog/manufacturing-shipment-prefecture-ranking|製造品出荷額は愛知59兆円が別格──なぜ太平洋ベルトに集中するのか|2→11→4|53→731→323|6.21→6.77→8.3|2→3→0→1→0|58件 1083→645|2026-11-14|/blog/manufacturing-output-outlier-cities|変更しない（上振れの戻り）|W42の2クリックに対し後期4|
|/ranking/fishery-species-catch-yellowtail|ブリ類漁獲量|0→9→2|8→266→310|7.25→5.86→7.55|6→0→0→2→0|0件 0→0|2026-11-05|/ranking/marine-fishery-aquaculture-output-value、/ranking/fishery-species-catch-scallop|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|
|/blog/sports-participation-rate-kendo-prefecture-gap|剣道をした人が多い県と少ない県の顔ぶれは？|—→1→3|—→9→300|—→6.67→5.5|1→3→0→0→0|1件 6→0|2026-10-28|/blog/female-lecture-prefecture-gap、/blog/new-graduate-scheduled-salary-university-male-prefecture-gap|検索語を照合してから冒頭と題を判断|URL別の検索語が保存されていない|

### C（69件）

|パス|問い|クリック|表示|順位|7日クリック|同じ指標の他ページ|変更日|対照|処置|根拠|
|---|---|---|---|---|---|---|---|---|---|---|
|/blog/library-books-prefecture-gap|図書館の蔵書数は東京と高知で15.8倍｜上位を大都市が独占、でも人口あたりでは?(2021)|6→17→14|164→1145→792|7.63→7.56→8.19|4→4→6→2→2|1件 2→3|2026-06-10|/blog/university-advancement-capacity、/blog/municipalities-without-schools|変更しない（上振れの戻り）|W42の6クリックに対し後期14|
|/ranking/elementary-school-count|小学校数（総数）|4→12→9|91→646→378|7.21→6.28→9.57|1→1→1→2→5|30件 41→47|2026-11-05|/ranking/miscellaneous-school-students、/ranking/junior-high-club-per100-soft-tennis|役割の書き分けと相互リンク|同じ指標の他ページ 41→47クリック|
|/ranking/academic-achievement-test-average-rate|全国学力テスト平均正答率（公立小学校6年生の国語・算数と公立中学校3年生の国語・数学の平均正答率の単純平均）|6→15→11|134→385→331|7.07→6.65→8.16|7→4→2→1→4|1件 131→47|2026-12-01|/ranking/public-school-closures-cumulative、/ranking/sports-participation-rate-kendo|変更しない（上振れの戻り）|W42の6クリックに対し後期11|
|/ranking/high-school-teacher-annual-income|高等学校教員の平均年収|23→12→10|649→437→322|10.22→10.79→13.93|6→2→1→5→2|2件 59→12|2026-11-23|/ranking/patent-application-count、/ranking/culture-recreation-cost-all-households|到達経路を点検（C1）|平均13.93位。リンクの到達距離はC1の値で決める|
|/blog/fiscal-self-reliance-gap|自前で稼げる自治体はどこか|36→12→3|1405→1071→280|7.38→8.02→10.02|2→0→1→1→1|9件 82→44|2026-10-07|/blog/okinawa-municipal-finance|年を更新|current-balance-ratio 2022→2024・fiscal-strength-index-prefecture 2022→2024・real-public-debt-service-ratio 2022→2024|
|/blog/park-green-space-gap|自然豊かな滋賀に国立公園はゼロ──3指標で変わる47都道府県の「緑」の本当の姿|4→5→2|524→505→277|7.67→7.66→8.46|0→1→1→0→0|1件 0→0|2026-06-21|/blog/road-infrastructure-density、/blog/area-ratio-prefecture-gap|到達経路を点検（C1）|平均8.46位。リンクの到達距離はC1の値で決める|
|/blog/natto-consumption-east-west-divide|納豆を食べる県・食べない県の境界はどこか｜福島7658円vs和歌山2733円|1→10→10|36→599→276|6.81→6.76→10.21|3→5→3→2→0|3件 96→91|2026-11-14|/blog/pork-consumption-quantity、/blog/instant-noodles-consumption-prefecture-gap|変更しない（上振れの戻り）|W42の1クリックに対し後期10|
|/blog/forest-coverage-woodland-economy|森林大国なのに林業は稼げない|6→4→4|265→823→264|8.18→7.55→8.69|1→0→0→2→2|1件 0→0|2026-05-28|/blog/dairy-cattle-hokkaido-monopoly、/blog/fishery-workers-prefecture-gap|到達経路を点検（C1）|平均8.69位。リンクの到達距離はC1の値で決める|
|/blog/fertility-rate-prefecture-gap|出生率は沖縄1.60・東京0.99｜早婚の県ほど高い? 婚姻年齢が映す少子化の地域差 (2023)|5→3→1|1249→665→240|5.27→6.67→13.28|1→1→0→0→0|4件 312→207|2026-11-14|/blog/half-population-elderly-municipalities、/blog/osaka-migration-flow|年を更新|total-fertility-rate 2023→2024|
|/ranking/bonus-admin-prefecture|一般行政職 期末・勤勉手当（ボーナス）|0→4→9|21→87→238|6.95→9.43→9.97|1→3→0→0→6|1件 0→0|2026-08-27|/ranking/furusato-fundraising-cost-prefecture、/ranking/ordinary-tax-local|到達経路を点検（C1）|平均9.97位。リンクの到達距離はC1の値で決める|
|/blog/other-bread-consumption-quantity|他のパン消費、埼玉県が首位に立った2025年をどう読むか|3→15→15|70→344→232|6.84→7.93→8.33|2→9→4→0→2|1件 8→3|2026-11-09|/blog/konbu-consumption-quantity、/blog/price-index-high-low-prefecture|変更しない（上振れの戻り）|W42の3クリックに対し後期15|
|/blog/dentist-income-prefecture-gap|歯科医の年収が県でこれだけ違う｜三重4118万vs新潟456万、なぜ?|12→11→3|254→289→223|7.74→6.77→10.85|4→0→1→1→1|1件 0→0|2026-06-04|/blog/nursing-care-shortage-2040、/blog/national-pension-payment-rate-prefecture-gap|到達経路を点検（C1）|平均10.85位。リンクの到達距離はC1の値で決める|
|/blog/workplace-accident-regional-map|労災が多い県には理由がある|11→13→9|514→668→222|7.54→8.19→8.59|5→2→1→3→3|1件 0→0|2026-05-28|条件に合うページなし|到達経路を点検（C1）|平均8.59位。リンクの到達距離はC1の値で決める|
|/ranking/average-height-primary-school-fifth-grade-male|平均身長（小学5年・男子）|18→6→9|1381→489→222|9.29→8.58→11.19|2→3→5→0→1|3件 7→5|2026-11-05|/ranking/miscellaneous-school-students、/ranking/public-school-closures-cumulative|到達経路を点検（C1）|平均11.19位。リンクの到達距離はC1の値で決める|
|/ranking/aquarium-count|登録・相当水族館数（登録博物館と博物館相当施設の合計（博物館類似施設を除く））|3→5→2|345→276→219|8.63→7.17→8.28|4→1→0→0→1|0件 0→0|2026-11-05|/ranking/miscellaneous-school-count、/ranking/junior-high-school-students-count|到達経路を点検（C1）|平均8.28位。リンクの到達距離はC1の値で決める|
|/blog/natto-production-vs-consumption|納豆消費、水戸は首位ではなかった|0→2→2|10→139→212|7.8→8.11→9.49|1→0→1→1→0|3件 104→99|2026-11-09|/blog/tuna-consumption-quantity-vs-national-medical-expense-per、/blog/freshwater-clam-expenditure-ranking|到達経路を点検（C1）|平均9.49位。リンクの到達距離はC1の値で決める|
|/blog/kochi-municipal-finance|高知県34市町村、なぜ借金比率がマイナスの町があるのか|2→11→4|129→312→209|6.4→6.56→8.81|2→2→1→0→1|9件 83→43|2026-08-30|/blog/miyazaki-municipal-finance、/blog/prefectural-debt-future-burden|変更しない（上振れの戻り）|W42の2クリックに対し後期4|
|/blog/layer-hen-count-prefecture-gap|採卵鶏が最も多い千葉県、首都圏に近いからだけか|—→5→3|—→176→201|—→6.05→8.02|5→1→0→0→2|1件 5→1|2026-10-28|/blog/dairy-cattle-count、/blog/dairy-cattle-holdings-prefecture-gap|到達経路を点検（C1）|平均8.02位。リンクの到達距離はC1の値で決める|
|/ranking/fishery-species-catch-sardine|イワシ類漁獲量|3→8→1|623→812→193|7.89→6.76→8.01|1→0→1→0→0|0件 0→0|2026-11-05|/ranking/forestry-mushroom-output-value、/ranking/fishery-species-catch-snow-crab|到達経路を点検（C1）|平均8.01位。リンクの到達距離はC1の値で決める|
|/blog/final-disposal-site-remaining-capacity-prefecture-gap|最終処分場の残余容量が最も多い県はどこ？|—→7→2|—→184→189|—→5.84→8.3|2→0→1→1→0|1件 11→9|2026-10-28|/blog/industrial-water-manufacturing-nexus、/blog/electricity-demand-gap|到達経路を点検（C1）|平均8.3位。リンクの到達距離はC1の値で決める|
|/ranking/railway-station-count|鉄道駅数|4→14→5|261→568→188|7.27→7.96→9.27|4→1→1→1→2|2件 44→8|2026-08-17|/ranking/port-count、/ranking/airport-count|変更しない（上振れの戻り）|W42の4クリックに対し後期5|
|/ranking/fishery-species-catch-pacific-saury|サンマ漁獲量|11→10→3|997→832→187|8.61→7.67→9.78|1→0→3→0→0|0件 0→0|2026-11-05|/ranking/forestry-mushroom-output-value、/ranking/fishery-species-catch-snow-crab|到達経路を点検（C1）|平均9.78位。リンクの到達距離はC1の値で決める|
|/blog/local-finance-theme-overview|財政3指標、東京は1位でも47位でもある|7→11→3|234→533→182|7.67→7.9→8.38|4→1→1→1→0|9件 83→44|2026-08-30|/blog/okinawa-municipal-finance、/blog/avg-salary-admin-prefecture-prefecture-gap|年を更新|current-balance-ratio 2022→2024・fiscal-strength-index-prefecture 2022→2024・future-burden-ratio 2022→2024|
|/ranking/theft-offenses-recognized|窃盗犯認知件数（総数）|6→12→7|188→283→182|7.29→5.45→9.38|1→3→0→1→3|1件 0→0|2026-11-05|/ranking/individual-evacuation-plan-coverage-rate、/ranking/natural-disaster-injured-persons|変更しない（上振れの戻り）|W42の6クリックに対し後期7|
|/blog/nagano-municipal-finance|財政力指数に14倍の差、長野県77市町村の内実|—→6→2|—→445→175|—→7.91→8.62|1→0→1→0→1|0件 0→0|2026-09-02|/blog/barber-beauty-salon-regional-gap、/blog/ishikawa-municipal-finance|到達経路を点検（C1）|平均8.62位。リンクの到達距離はC1の値で決める|
|/blog/sewage-treatment-coverage-rate-vs-sewerage-penetration-rate|汚水処理と下水道、なぜ差が開く県が?|2→8→1|205→516→175|10.37→6.44→9.37|1→0→0→1→0|3件 17→7|2026-08-31|/blog/main-road-paving-rate-prefecture-gap、/blog/paved-road-total-length|到達経路を点検（C1）|平均9.37位。リンクの到達距離はC1の値で決める|
|/ranking/manufacturing-shipment-amount|製造品出荷額等（総額）|—→—→4|—→—→171|—→—→11.24|0→0→0→2→2|58件 1094→645|2026-11-05|条件に合うページなし|到達経路を点検（C1）|平均11.24位。リンクの到達距離はC1の値で決める|
|/ranking/marine-fishery-catch|海面漁業漁獲量|—→9→2|—→143→167|—→6.86→8.14|8→2→0→0→0|1件 0→0|2026-11-05|/ranking/dairy-cattle-holdings、/ranking/fishery-species-catch-sea-bream|到達経路を点検（C1）|平均8.14位。リンクの到達距離はC1の値で決める|
|/blog/healthy-life-expectancy-male-female-gap|健康寿命、男女で順位がずれる県はどこ?|3→3→4|125→376→165|8.19→8.47→8.71|1→2→0→2→0|2件 38→2|2026-10-07|/blog/nursing-care-shortage-2040、/blog/treatment-rate-diabetes-outpatient-prefecture-gap|到達経路を点検（C1）|平均8.71位。リンクの到達距離はC1の値で決める|
|/blog/roadside-station-prefecture-gap|道の駅128か所でも密度は低い|3→4→2|107→161→157|9.2→9.18→9.14|1→1→1→0→0|3件 12→8|2026-09-06|/blog/inbound-overnight-guests-prefecture、/blog/commute-by-bicycle-prefecture-gap|到達経路を点検（C1）|平均9.14位。リンクの到達距離はC1の値で決める|
|/blog/toyama-municipal-finance|富山県15市町村、財政力はなぜここまで違うのか|1→10→1|117→330→153|7.95→7.71→9.24|2→0→1→0→0|9件 84→46|2026-08-30|/blog/dual-income-reversal、/blog/avg-salary-admin-prefecture-prefecture-gap|変更しない（上振れの戻り）|W42の1クリックに対し後期1|
|/blog/dog-registration-prefecture-gap|なぜ犬の登録頭数ランキングは大都市圏だらけ? 絶対数が「人口規模」を映す限界 (2020)|0→2→2|6→136→151|7.5→7.78→8.8|0→1→0→0→1|1件 1→0|2026-06-15|/blog/treatment-rate-diabetes-outpatient-prefecture-gap、/blog/doctor-income-prefecture-gap|到達経路を点検（C1）|平均8.8位。リンクの到達距離はC1の値で決める|
|/ranking/crude-birth-rate|粗出生率（人口千人当たり）|1→4→1|300→245→149|8.33→6.35→11.37|3→0→0→1→0|1件 0→0|2026-11-05|/ranking/densely-populated-area、/ranking/population-density-per-km2-total-area|変更しない（上振れの戻り）|W42の1クリックに対し後期1|
|/ranking/sewage-treatment-coverage-rate|汚水処理人口普及率|13→3→1|396→312→149|6.76→8.74→9.03|1→0→0→1→0|3件 22→7|2026-11-05|/ranking/airport-count、/ranking/road-bridge-diagnosed-count|到達経路を点検（C1）|平均9.03位。リンクの到達距離はC1の値で決める|
|/blog/convenience-store-count-commercial-vs-ratio-of-general|コンビニ店舗数は世帯集中と連動する?|5→3→1|170→271→143|6.18→7.25→8.01|1→0→1→0→0|2件 28→14|2026-08-29|/blog/retail-sales-amount-by-prefecture-prefecture-gap、/blog/convenience-store-count-commercial-prefecture-gap|到達経路を点検（C1）|平均8.01位。リンクの到達距離はC1の値で決める|
|/blog/garbage-total-output|ごみ排出量は東京が鳥取の21倍——なぜ上位10県のほぼ全てが三大都市圏に集中するのか (2023年度)|16→12→5|973→627→143|6.53→7.03→9.01|2→2→2→0→1|30件 71→41|2026-06-21|/blog/tsunami-evacuation-tower-count-prefecture-gap、/blog/flood-damage-total-prefecture-gap|到達経路を点検（C1）|平均9.01位。リンクの到達距離はC1の値で決める|
|/ranking/university-count|大学数（総数）|—→—→2|—→—→143|—→—→12.08|0→0→0→1→1|0件 0→0|2026-11-05|/ranking/hobby-participation-rate-japanese-music、/ranking/hobby-participation-rate-painting|到達経路を点検（C1）|平均12.08位。リンクの到達距離はC1の値で決める|
|/blog/future-population-change-rate-2050-prefecture-gap|2050年、人口が増える県は東京だけ?|3→9→2|267→467→140|7.02→7.6→8.74|2→1→1→0→0|3件 2→1|2026-09-02|/blog/household-structure-daytime-population-gap、/blog/unmarried-rate-40years-crisis|到達経路を点検（C1）|平均8.74位。リンクの到達距離はC1の値で決める|
|/blog/water-sewage-crisis|上水道は98%完備、下水道は徳島22%──同じ水インフラで77ポイントの格差が生じた理由|0→2→1|19→132→138|8.37→7.05→11.22|1→0→0→1→0|2件 0→0|2026-06-04|/blog/industrial-water-manufacturing-nexus、/blog/electricity-demand-gap|到達経路を点検（C1）|平均11.22位。リンクの到達距離はC1の値で決める|
|/ranking/auto-mechanic-annual-income|自動車整備・修理従事者の平均年収|0→0→0|12→82→135|8.33→10.54→8.98|0→0→0→0→0|1件 0→0|2026-11-23|/ranking/manufacturing-industry-annual-income、/ranking/employees-weekly-hours-60plus-rate|到達経路を点検（C1）|平均8.98位。リンクの到達距離はC1の値で決める|
|/blog/pachinko-education-cost|パチンコが多い県は教育費も高い?|4→7→1|138→231→132|7.18→7.85→9.26|3→0→0→0→1|3件 96→59|2026-08-28|/blog/retail-sales-amount-by-prefecture-prefecture-gap、/blog/convenience-store-count-commercial-prefecture-gap|到達経路を点検（C1）|平均9.26位。リンクの到達距離はC1の値で決める|
|/blog/school-lunch-expenditure-ranking|学校給食の支出額、山形と和歌山で約38倍の差|12→5→5|509→425→131|7.26→8.42→8.43|0→0→0→2→3|1件 8→0|2026-11-09|/blog/chinese-noodles-expenditure-ranking、/blog/konbu-consumption-quantity|到達経路を点検（C1）|平均8.43位。リンクの到達距離はC1の値で決める|
|/ranking/port-container-count|コンテナ取扱個数（港湾統計）|1→9→2|22→652→131|6.77→8.28→9.07|2→0→0→1→1|0件 0→0|2026-11-05|/ranking/port-count、/ranking/airport-count|変更しない（上振れの戻り）|W42の1クリックに対し後期2|
|/blog/kiwi-consumption-quantity-prefecture-gap|キウイ消費量、日本一はなぜ奈良?|—→5→3|—→33→129|—→4.48→8.36|5→1→0→0→2|1件 8→4|2026-11-04|/blog/gifu-food-culture、/blog/fish-canned-consumption-expenditure-prefecture-gap|到達経路を点検（C1）|平均8.36位。リンクの到達距離はC1の値で決める|
|/blog/sewage-treatment-coverage-rate-prefecture-gap|汚水処理人口普及率はなぜ徳島が最下位か|4→3→1|83→327→125|7.29→6.34→8.57|2→0→0→1→0|3件 22→7|2026-08-31|/blog/main-road-paving-rate-prefecture-gap、/blog/water-supply-population-prefecture-gap|到達経路を点検（C1）|平均8.57位。リンクの到達距離はC1の値で決める|
|/blog/specific-health-checkup-participation-rate-prefecture-gap|特定健診受診率、東京都と北海道の差は何倍か？|—→5→3|—→130→124|—→6.06→9.41|1→2→0→0→1|4件 119→67|2026-10-28|/blog/general-perinatal-center-count-prefecture-gap、/blog/unhealthy-period-gender-prefecture-gap|到達経路を点検（C1）|平均9.41位。リンクの到達距離はC1の値で決める|
|/blog/pachinko-shop-density-per-10k-vs-high-school-education-cost|パチンコ店と教育費、なぜ同じ方向に動く?|2→4→3|40→118→121|7.22→7.67→8.74|3→2→0→0→1|3件 99→57|2026-08-29|/blog/pachinko-shop-density-per-10k-vs-dependent-population-index、/blog/retail-establishments-by-prefecture|変更しない（上振れの戻り）|W42の2クリックに対し後期3|
|/ranking/average-height-primary-school-fifth-grade-female|平均身長（小学5年・女子）|1→3→4|90→234→121|9.26→8.85→11.21|1→0→1→1→2|0件 0→0|2026-11-05|/ranking/prefecture-designated-cultural-property-count、/ranking/junior-high-school-students-count|変更しない（上振れの戻り）|W42の1クリックに対し後期4|
|/blog/waste-management-recycling-gap|ごみリサイクル率29%の県と12%の県|2→8→0|80→405→120|8.46→7.18→8.28|2→0→0→0→0|29件 9→11|2026-05-28|/blog/tsunami-evacuation-tower-count-prefecture-gap、/blog/garbage-final-disposal-prefecture-gap|到達経路を点検（C1）|平均8.28位。リンクの到達距離はC1の値で決める|
|/ranking/annual-minimum-relative-humidity|年間最小相対湿度|1→4→1|152→309→120|8.92→8.26→8.91|1→1→0→0→0|1件 0→0|2026-11-05|/ranking/national-park-area、/ranking/road-length-per-km2|変更しない（上振れの戻り）|W42の1クリックに対し後期1|
|/blog/major-lake-area-prefecture-gap|湖の面積差はなぜ北海道と滋賀に集中するのか|2→2→1|177→286→117|7.27→8.54→9.59|0→0→1→0→0|2件 2→5|2026-09-02|/blog/area-ratio-prefecture-gap、/blog/road-infrastructure-density|到達経路を点検（C1）|平均9.59位。リンクの到達距離はC1の値で決める|
|/ranking/wind-power-capacity|風力発電導入量（設備容量）（発電容量）|—→0→2|—→26→116|—→11.73→8.59|0→1→0→1→0|1件 9→1|2026-11-05|/ranking/regional-industry-final-energy-consumption、/ranking/regional-household-final-energy-consumption|到達経路を点検（C1）|平均8.59位。リンクの到達距離はC1の値で決める|
|/ranking/delivery-hospital-count|分娩取扱病院数（2023年10月1日・分娩取扱あり）|5→13→9|74→234→115|10.64→7.69→8.14|3→4→2→1→2|1件 1→1|2026-09-10|/ranking/pharmacy-count-by-prefecture、/ranking/nurse-count|変更しない（上振れの戻り）|W42の5クリックに対し後期9|
|/blog/pharmacy-count-prefecture-ranking|沖縄はかつて薬局密度の全国最高だった──医薬分業で他県に追い抜かれた逆転の構造|3→2→3|46→105→112|6.2→7.65→8.31|1→2→1→0→0|1件 0→0|2026-06-04|/blog/doctor-income-prefecture-gap、/blog/early-neonatal-deaths-prefecture-gap|差し替え稿を審査へ|contents/blog に未公開の差し替え稿がある|
|/blog/dual-income-household-ratio-vs-rooms-per-dwelling|共働き世帯が多い県ほど部屋数も多いのはなぜ？|0→6→2|151→291→111|8.43→6.84→8.05|1→1→1→0→0|10件 123→25|2026-08-14|/blog/unmarried-rate-40years-crisis、/blog/densely-inhabited-district-population-density-prefecture-gap|到達経路を点検（C1）|平均8.05位。リンクの到達距離はC1の値で決める|
|/blog/pm25-general-station-compliance-rate-prefecture-gap|PM2.5の環境基準、未達成は2県だけ？その読み方|—→—→4|—→—→106|—→—→8.59|0→2→0→2→0|1件 37→7|2026-10-28|条件に合うページなし|到達経路を点検（C1）|平均8.59位。リンクの到達距離はC1の値で決める|
|/blog/niigata-municipal-finance|新潟の市町村、財政力はなぜここまで違うか|—→5→4|—→195→105|—→7.02→9.01|3→1→0→0→3|0件 0→0|2026-09-02|/blog/safe-driving-5-features、/blog/yato-yatsu-place-name-boundary|到達経路を点検（C1）|平均9.01位。リンクの到達距離はC1の値で決める|
|/ranking/barber-beauty-salon-count|理容・美容所数（総数）|2→5→1|86→136→105|6.02→5.6→10.25|1→0→0→0→1|0件 0→0|2026-11-05|/ranking/retail-store-count-alt、/ranking/number-of-establishments-information-communication|到達経路を点検（C1）|平均10.25位。リンクの到達距離はC1の値で決める|
|/ranking/gyoza-frozen-consumption-expenditure|ぎょうざ消費支出額（冷凍品を除く）|8→10→2|289→676→105|7.3→7.35→11.3|1→0→2→0→0|2件 51→8|2026-11-15|/ranking/dried-udon-soba-consumption-quantity、/ranking/beef-consumption-quantity|到達経路を点検（C1）|平均11.3位。リンクの到達距離はC1の値で決める|
|/blog/kanagawa-municipal-finance|財政力1位の箱根町はなぜ借金比率も上位なのか|—→8→4|—→256→104|—→7.87→8.63|2→1→1→1→1|0件 0→0|2026-09-02|/blog/bank-deposit-balance-shikoku-anomaly、/blog/yato-yatsu-place-name-boundary|到達経路を点検（C1）|平均8.63位。リンクの到達距離はC1の値で決める|
|/blog/recycling-rate-gap|リサイクル率が高くても処分場が満杯になる県──47都道府県の廃棄物データ構造|0→2→0|2→123→104|9.5→7.85→8.19|2→0→0→0→0|29件 15→11|2026-06-21|/blog/garbage-final-disposal-prefecture-gap、/blog/pollution-complaints-regional-map|到達経路を点検（C1）|平均8.19位。リンクの到達距離はC1の値で決める|
|/blog/firefighting-capacity-gap|消防署が密な都市部ほど火事が少ない逆転|4→3→1|276→276→103|7.52→7.11→8.11|1→0→0→0→1|1件 0→0|2026-05-28|/blog/tsunami-evacuation-tower-count-prefecture-gap、/blog/garbage-final-disposal-prefecture-gap|到達経路を点検（C1）|平均8.11位。リンクの到達距離はC1の値で決める|
|/ranking/annual-clear-days|年間快晴日数|3→0→0|262→299→103|9.15→8.42→11.93|0→0→0→0→0|0件 0→0|2026-11-05|/ranking/national-park-area、/ranking/road-length-per-km2|到達経路を点検（C1）|平均11.93位。リンクの到達距離はC1の値で決める|
|/ranking/sole-proprietor-sales|個人企業の売上高（個人企業1企業あたりの年間売上高）|21→10→3|297→186→103|7.02→7.11→8.22|4→0→1→1→1|1件 0→1|2026-11-05|/ranking/consumer-price-difference-index-food、/ranking/gpp-manufacturing|到達経路を点検（C1）|平均8.22位。リンクの到達距離はC1の値で決める|
|/blog/per-capita-fixed-asset-tax-pref-municipal-prefecture-gap|固定資産税、東京都はなぜ突出して高いのか|—→—→1|—→—→102|—→—→9.57|0→0→0→1→0|1件 7→7|2026-09-02|/blog/tatami-replacement-consumption-expenditure-prefecture-gap、/blog/aichi-food-culture|到達経路を点検（C1）|平均9.57位。リンクの到達距離はC1の値で決める|
|/ranking/library-books|図書館蔵書数|6→2→3|225→154→101|8.74→7.65→9.28|1→1→0→2→0|1件 17→14|2026-11-05|/ranking/specialized-school-students、/ranking/hobby-participation-rate-knitting|到達経路を点検（C1）|平均9.28位。リンクの到達距離はC1の値で決める|
|/blog/gas-expenditure-ranking|ガス代が一番高いのは京都｜寒冷地でも安い県がある|1→1→2|55→100→100|12.0→11.89→16.19|1→0→1→1→0|1件 0→1|2026-11-09|/blog/soba-udon-dining-consumption-expenditure-prefecture-gap、/blog/low-cost-low-income-prefectures|到達経路を点検（C1）|平均16.19位。リンクの到達距離はC1の値で決める|
|/blog/sleep-avg-time-female-prefecture-gap|睡眠が最も長い青森県と最も短い岡山県の差は？|—→1→3|—→138→100|—→7.51→9.8|0→0→0→0→3|1件 46→5|2026-10-28|/blog/foreign-worker-count-prefecture-gap、/blog/highschool-starting-salary-gap|到達経路を点検（C1）|平均9.8位。リンクの到達距離はC1の値で決める|
|/ranking/pm25-compliant-general-station-count|PM2.5の環境基準達成局数（一般環境大気測定局）|6→6→10|47→131→100|5.57→6.22→8.46|1→1→3→5→1|1件 0→0|2026-09-10|/ranking/serious-crime-per-100k、/ranking/regional-transport-co2-emissions-estimate|到達経路を点検（C1）|平均8.46位。リンクの到達距離はC1の値で決める|
