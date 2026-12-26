---
title: 検索の CTR 改善候補 100 URL は、どれを直し、どれを直さないか
date: 2026-12-26
domain: search
author: Claude
tasks: [GROWTH-QUEUE-01]
---

# 検索の CTR 改善候補 100 URL の判定

改善 23、既対応 6、見送り 66、要確認 5 の計 100。改善はこの枝で実装した段階で、公開していない。効果は測っていない。

## 条件と読み方

- 対象: 2026-11-20〜12-17 の28日で表示100以上・平均順位15位以内の URL のうち、順位帯の平均 CTR との差が大きい 100 件。[残り対象の照合](2026-12-26-growth-queue.md) の工程 A1。
- 検索語は `data/gsc/snapshots/2026-W51/page-queries.csv`。検索語の表はサイト全体のクリックの約16%しか捕捉していない (`summary.json` の queryCaptureRate 0.1648)。表に無い検索語があることを前提に読む。
- 端末別のページの値は記録に無いので欠測。
- 12-12 に表示49,887の1日の急増がある。続く需要の根拠にはせず、答えの食い違いがある場合だけ直した。
- 「直す」は、検索語が聞いていることと題・冒頭・説明が答えていることのずれを示せるものに限った。クリック率が低いことだけでは直していない。

## 改善した 23 件 (変更前の数値)

|#|URL|クリック|表示|CTR|順位|仮説 (ずれ)|変更|
|---|---|---:|---:|---:|---:|---|---|
|1|`/ranking/local-allocation-tax-ratio-pref-finance`|111|23506|0.47%|4.9|金額の1位を聞く検索が割合のページに着地|seoNote と注記に金額の順位との違いと行き先を追記|
|4|`/ranking/public-bath-count`|7|2296|0.30%|6.2|人口比の銭湯の首位を聞く検索が総数のページに着地|注記と seoNote に人口比の順位の行き先を追記|
|5|`/blog/avg-height-high-school-2nd-male`|22|3006|0.73%|7.4|平均身長を聞くのに題と説明が首位と最下位だけ|題・説明・冒頭に47県の単純平均169.9cmを追加|
|7|`/blog/public-bath-count-per-100k-prefecture-gap`|0|1855|0.00%|8.3|首位を聞くのに冒頭が見出しで始まり題に答えが無い|題に青森県の首位、冒頭に22.5所と総数の首位を追加|
|8|`/blog/local-tax-revenue-gap`|29|3612|0.80%|8.1|交付税の多い県を聞くのに題と冒頭が地方税割合だけ|題・説明・冒頭に交付税の金額と割合の首位を追加。括弧の併記と太字の崩れも直した|
|11|`/blog/manufacturing-aichi-dominance`|10|1919|0.52%|8.6|工業地帯の順位を聞くのに冒頭に順位が無い|冒頭に中京79.3・京浜59.4・阪神41.8兆円を追加|
|22|`/ranking/cup-noodles-consumption-quantity`|13|367|3.54%|4.3|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|23|`/ranking/tissue-paper-consumption-expenditure`|14|380|3.68%|4.2|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|24|`/blog/deaths-hypertensive-diseases-prefecture-gap`|1|200|0.50%|4.3|高血圧の多い県を聞くのに死亡者の実数だけ|題・説明・冒頭に実数の順位との違いと受療率の首位を追加|
|28|`/blog/municipality-count-prefecture-gap`|0|1160|0.00%|9.8|全国の自治体数を聞くのに総数が無い|題・説明・冒頭に1,741と1,718市町村を追加|
|30|`/blog/nuclear-power-plant-count-prefecture-gap`|1|404|0.25%|5.1|原発がある県を聞くのに題と冒頭に県名の一覧が無い|題に12道県、冒頭に県名を列挙|
|31|`/blog/foreign-residents-diversity-map`|25|1168|2.14%|4.9|外国人が少ない県を聞くのに題と冒頭が多い側|題・説明・冒頭に秋田0.62%・5,501人を追加|
|36|`/ranking/sweet-potato-consumption-quantity`|17|386|4.40%|4.0|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|44|`/ranking/curtain-consumption-expenditure`|22|574|3.83%|2.1|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|45|`/ranking/cheese-consumption-quantity`|11|285|3.86%|3.9|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|47|`/blog/middle-school-height-east-west-puzzle`|11|544|2.02%|6.3|平均身長を聞くのに題が順位の形|題の先頭に全国161.1cmを出す|
|60|`/ranking/snack-consumption-expenditure`|3|274|1.09%|5.9|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|72|`/ranking/katsuobushi-consumption-quantity`|12|586|2.05%|4.6|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|73|`/ranking/bread-group-consumption-quantity`|17|620|2.74%|5.8|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|79|`/blog/natural-increase-rate-prefecture-gap`|2|245|0.82%|5.3|自然増減率とは、を聞くのに冒頭が定義で始まらない|題・説明・冒頭に定義と2024年の答えを追加|
|81|`/ranking/wheat-flour-consumption-quantity`|3|118|2.54%|4.2|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|
|90|`/ranking/public-bath-count-per-100k`|1|164|0.61%|6.2|銭湯の語に対しページは一般公衆浴場の呼び方だけ|seoNote に銭湯を含むと追記|
|93|`/ranking/shrimp-consumption-quantity`|6|150|4.00%|4.1|家計調査の共通型。検索語が首位を聞くのに題と説明に答えが無い|手書きの定型題・説明を外して生成に戻し、対象の断りを seoNote に残す|

## 同じ型へ広げた範囲

家計調査の指標のうち、題が「{指標名}ランキング｜県庁所在市の二人以上世帯」、説明が定型文のものは 791 件あった。表の10件はこの中の対象で、791 件すべてで同じ2行を外し、`seoNote` に「二人以上の世帯の値です。」を残した。公開中の値で組み立て直すと、791 件とも 2025年の首位の市と値を含む題になり、空の題は 0 件だった。独自に書いた題を持つ家計調査の指標は変えていない。

指標の分母と期間の判定は `title`・`subtitle`・`description` だけを読み、この3項目はどの指標でも変えていないので前後で変わらない。反映は次の本番デプロイで `item.json` を作り直すときになる。

## 重なる施策

この表の URL の変化は、単独の効果として扱わない。

|施策・出来事|重なる対象|
|---|---|
|KAKEI-REFLECT-EFFECT-01 (2026-11-22 に家計調査 850 指標へ2025年値を反映、観測 11-22〜12-19)|家計調査のランキング全体。今回の変更前の期間と重なる|
|BLOG-CTR-TITLE-BATCH-04 (12-14 に題を変更、12-28 判定)|#7 `public-bath-count-per-100k-prefecture-gap` と #28 `municipality-count-prefecture-gap`。この2本は 12-28 の判定の後に公開する|
|12-22・12-25 の記事の差し替え (観測は 2027-01-24 まで)|#5・#11・#31 ほか。変更前の数値は旧版のページの値を含む|
|[12-25 の検索減少の判定](2026-12-25-search-loss-urls.md) (コアアップデート中の順位変動)|#8・#22・#45 は「変更しない」、#4・#30・#79 は「照合してから判断」、#72 は「順位帯・端末を固定して再計測」と記録した URL。今回は検索語を照合し、本文の組み替えはせず題・説明・冒頭の追記に留めた|

## 直さない 72 件と確認が要る 5 件

|#|URL|判定|理由|
|---|---|---|---|
|2|`/ranking/local-allocation-tax-prefecture`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|3|`/blog/allocation-tax-area`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|6|`/blog/rice-harvest-volume-prefecture-gap`|既対応|別の作業者の差し替え下書き (published: false) がある|
|9|`/blog/interior-furnishings-group-consumption-expenditure`|見送り|カーテンの検索は指標ページが受け持つ。記事は費目全体が主題|
|10|`/ranking/avg-height-high-school-2nd-male`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|12|`/municipalities/ranking/local-allocation-tax-municipal`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|13|`/ranking/treatment-rate-hypertension-outpatient`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|14|`/blog/bonito-catch-prefecture`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|15|`/blog/employed-people-ratio-primary-prefecture-gap`|要確認|「日本の第一次産業の割合」の全国値が記録に無い|
|16|`/blog/chocolate-expenditure-ranking`|見送り|購入数量の指標は無く、支出額の題は答えている|
|17|`/blog/towns-villages-larger-than-cities`|既対応|12-25 に書き直し済みで観測中|
|18|`/blog/frozen-gyoza-spending-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|19|`/blog/self-financing-ratio-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|20|`/municipalities/ranking/projected-population-2045-city`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|21|`/ranking/psychiatric-bed-count`|見送り|表示の多い検索語がページと無関係 (人名・天気)|
|25|`/blog/wheat-flour-consumption-prefecture`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|26|`/ranking/fishery-species-catch-mackerel`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|27|`/blog/household-structure-transformation`|見送り|「世帯主とは」は記事の主題外|
|29|`/blog/temperature-extremes-map`|既対応|別の作業者の差し替え下書き (published: false) がある|
|32|`/ranking/average-height-high-school-second-grade-female`|見送り|平均を聞くが、指標の文に値を手書きしない。型の課題は起票候補|
|33|`/blog/kanagawa-food-culture`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|34|`/municipalities/ranking/manufacturing-shipment-amount/37000`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|35|`/ranking/outpatient-rate-per-100k`|見送り|手書きの題が首位と値を答えている。手書きの年は起票候補|
|37|`/municipalities/ranking/retail-store-count`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|38|`/municipalities/ranking/total-population`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|39|`/blog/automotive-industry-transformation-map`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|40|`/blog/pharma-medical-device-production-map`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|41|`/ranking/police-officer-count`|見送り|全国の総数を聞くが、指標の文に値を手書きしない。型の課題は起票候補|
|42|`/blog/livable-prefecture-composite-ranking`|見送り|題が首位を答え、1/24 まで観測中|
|43|`/blog/sports-participation-rate-kendo-prefecture-gap`|見送り|検索語が5回で、ずれの証拠が足りない|
|46|`/ranking/room-utilization-rate`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|48|`/ranking/public-phone-count`|見送り|全国の総数を聞くが、指標の文に値を手書きしない|
|49|`/blog/fukushima-food-culture`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|50|`/ranking/fire-department-pump-car-count-per-100-thousand-people`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|51|`/ranking/treatment-rate-schizophrenia-inpatient`|見送り|定義や原因を聞く医学の検索語で、順位表の範囲外|
|52|`/ranking/regional-co2-emissions-estimate`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|53|`/blog/elementary-school-children-count`|既対応|12-25 に書き直し済みで観測中|
|54|`/blog/roadside-station-count-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|55|`/municipalities/ranking/annual-sales-amount/40000`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|56|`/blog/welfare-expenses-squeeze`|見送り|理由は公開値で分けられないと本文が述べている。12-25 に書き直し済み|
|57|`/ranking/dairy-cattle-count`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|58|`/ranking/raw-milk-production`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|59|`/blog/food-manufacturing-establishments-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|61|`/blog/hamburger-consumption-expenditure-prefecture-gap`|見送り|ファストフード全体の指標は無い|
|62|`/ranking/wind-power-turbine-count`|要確認|風力の設置基数が2017年度。新しい年の有無は出典の確認が要る|
|63|`/blog/habitable-area-land-use`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|64|`/blog/development-history-place-name-map`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|65|`/areas/14000/cities/14100`|見送り|市のページは人口を答えている。平均順位12.7|
|66|`/blog/wholesale-annual-sales-amount-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|67|`/blog/local-tax-regional-gap`|既対応|12-25 に書き直し済みで観測中|
|68|`/blog/manufacturing-productivity`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|69|`/municipalities/ranking/elementary-school-children-count/31000`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|70|`/blog/sports-participation-rate-basketball-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|71|`/ranking/forestry-mushroom-output-value`|要確認|検索語は生産量、ページは産出額。生産量の合計指標を持つかはデータ追加の判断|
|74|`/blog/daikon-consumption-quantity-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|75|`/municipalities/ranking/annual-sales-amount/14000`|見送り|購入額の検索が商業販売額のページに着地。題を変えて寄せる対象でない|
|76|`/blog/cheese-expenditure-ranking`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|77|`/ranking/road-tunnel-diagnosed-count`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|78|`/municipalities/ranking/junior-high-school-students-count/15000`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|80|`/blog/national-treasure-important-cultural-property-prefecture`|見送り|本文は10件以上が13都府県と答えている。名前の列挙だけの差で検索は30回、1/24 まで観測中。2指標の記事を照合の検査が誤検出し、差し替え稿が通らない|
|82|`/blog/fresh-seafood-consumption-quantity-prefecture-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|83|`/ranking/junior-high-school-students-count`|見送り|学校別の順位は持たない|
|84|`/areas/04000/fishery-marine`|見送り|県の分野ページは説明が漁獲量を答えている|
|85|`/blog/prefectural-height-male-female-gap`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|86|`/blog/population-density-urbanization`|既対応|12-25 に書き直し済みで観測中|
|87|`/ranking/inpatient-rate-per-100k`|見送り|手書きの題が首位と値を答えている|
|88|`/municipalities/ranking/junior-high-school-students-count/37000`|見送り|市区町村の題は首位と値を含む。MUNI-PAGE-SEO-01 の観測中|
|89|`/blog/commute-by-car-prefecture-gap`|要確認|検索語は車通勤の割合、ページは人数。割合の値が記事の記録に無い|
|91|`/ranking/psychiatric-hospital-count`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|92|`/ranking/milk-consumption-quantity`|見送り|生成の題が首位と値を答えている|
|94|`/ranking/food-manufacturing-establishments`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|95|`/blog/communication-cost-burden`|見送り|注記が交通・通信費の範囲を定義している|
|96|`/ranking/airport-count`|要確認|空港数が2007年。新しい年の有無は出典の確認が要る|
|97|`/areas/34000/cities/34207`|見送り|市のページは人口を答えている。順位の問題|
|98|`/ranking/high-school-count`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|
|99|`/blog/local-allocation-tax-prefecture-vs-cultivated-area`|見送り|検索語29回。冒頭の主題は耕地面積との関係で、金額の順位は指標ページが受け持つ|
|100|`/blog/average-height-primary-school-fifth-grade-male-vs-other`|見送り|題が首位と値を答えている。順位や検索結果の画面の差|

## 公開後に見ること

公開日から28日の表示・クリック・CTR・順位を、上の表の値と同じ URL で比べる。順位が1以上動いたページは CTR の差を題の効果にしない。家計調査の 791 件は、表の10件と残りを分けて読む。
