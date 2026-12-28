---
title: 公開記事1,045本と県ランキング5,253件の照合で、何を直し何を残したか
date: 2026-12-25
domain: site
author: Claude
tasks: [TRAFFIC-3D-01, BLOG-GROWTH-2026-01, TRAFFIC-SCHOOL-01]
---

# 公開記事1,045本と県ランキング5,253件の照合で、何を直し何を残したか

公開記事1,045本のうち33本に差し替え稿を作った。最も重い誤りは、図の題と中身が別の指標だった8本である。たとえば「風力発電の設備容量」の図に、太陽光発電のある住宅の数が描かれていた。新しい記事は8本書いた。どの稿も未公開で、審査はまだ受けていない。

268ページの処置は[検索流入の記録](2026-12-25-search-loss-urls.md)に分けた。

## 記事1,045本の処置

1本に処置を1つ付けた。上の行から順に当て、最初に当たったものを採った。

|処置|本数|担当の票|次にすること|
|---|---:|---|---|
|差し替え稿を作った（審査待ち）|33|BLOG-GROWTH-2026-01|別の担当が読んで合否を決める|
|以前からある他の差し替え稿の審査待ち|17|BLOG-GROWTH-2026-01|今回は触らない。先にある稿の合否を決める|
|安全運転の書き直し待ち|1|BLOG-SAFE-DRIVING-REWRITE-01|既存の票の手順で直す|
|別の記事への統合候補|9|BLOG-GROWTH-2026-01|コアアップデート後の順位を見てから転送を決める|
|残った誤り（平均の呼び方・行き先のないリンク）|4|BLOG-GROWTH-2026-01|下の「直せなかった4本」|
|対象の世帯が書かれていない家計調査の記事|81|BLOG-KAKEI-PUBLISHED-FACT-FIX-01|県庁所在市・二人以上の世帯の限定を足す|
|観測中（12/22以降に公開・更新）|95|BLOG-GROWTH-2026-01|1/24の判定まで、事実の誤り以外で変えない|
|図の年が最新より古い|122|YEARS-DOWNSTREAM-FOLLOW-01|図・本文・題を同じ年へそろえて更新する|
|元データか統計表を確かめられない（未検証）|6|BLOG-GROWTH-2026-01|元データか統計表の名前を確かめる|
|機械検査で要修正なし（本文を維持）|677|—|変更しない。本文を通して読んではいない|
|計|1,045|||

機械だけで調べた記事と、人の読み方で本文を確かめた記事は別に数える。差し替え稿33本のうち、本文を通して読んで書き直したのは12本。残る21本は誤りのある箇所と図だけを直した。ほかの記事は、機械が拾った箇所の前後だけを読んだ。677本は機械の検査だけで、文章の質は判断していない。

### 使った検査と結果

|検査|母数|拾った数|読んだ結果|
|---|---:|---:|---|
|本文の順位と公開値|13,146か所|141か所（99本）|誤りは1本。残りは別の指標や地方内の順位だった|
|本文の数値と公開値|22,598か所|1,107か所（387本）|多くは差・倍率・範囲の値。1,107か所すべての正誤は確定していない（未検証が残る）|
|図の値と公開値|1,282枚|13枚|誤りは5枚。直した|
|図の説明と、描いた指標の名前|図のデータがある2,653枚|64枚|誤りは8枚（8本）。直した|
|「全国平均」と書いた県の単純平均|129か所|32本|16本を直した。4本は下に残し、ほかは正しい用法か他の未公開稿|
|本文の年と図の年|1,045本|15本|直す対象は6本。3本は稿あり、2本は既存の票へ、1本は図の年の元が未検証|
|行き先のない `/correlation` へのリンク|1,045本|2本|1本は下に残し、1本は他の未公開稿にある|
|家計調査の対象世帯の記載|1,045本|81本|既存の票へ|

図の値は、ほかに1,312枚が独自の形で比べられず、85枚は指標が公開されておらず、3枚は年がなかった。この1,400枚は未検証である。図の説明の検査は、説明と指標名に同じ語がほとんどない図だけを拾う。似た名前の取り違えは見つけられない。

### 事実の誤りを直した主な記事

|記事|誤り|直し方|
|---|---|---|
|`renewable-energy-regional-gap`|風力の図が太陽光の住宅数だった|2017年の風力の設備容量の図にした|
|`energy-infrastructure-gas-electricity`|発電電力量の図が都市ガスの世帯比率だった|2023年度の発電電力量の図にした|
|`road-infrastructure-density`|市町村道の舗装率の図が道路の長さだった|2023年度の舗装率の図にした|
|`prefectural-debt-future-burden`|将来負担スコアの図が借金の割合だった。上位10の北海道・東北を「半数」と書いた|スコアを計算し直した。北海道・東北は3道県|
|`food-price-regional-2026`|圧迫指数の図が物価指数だった|指数を計算し直した|
|`aging-rate-akita-vs-okinawa`|老年化指数の図が年少人口指数だった。高齢者が子どもを上回った年も違った|図を替え、1995年を1996年に直した|
|`engineer-vs-professions-income`|職種別の図が、ソフトウェア作成者の県別の図だった。職種の選び方の説明もなかった|47都道府県に値がある29職種で比べ直した。順位は11番目|
|`small-business-dominance-map`|大企業と零細を比べる図と書いたが、大企業だけの図だった|説明を実際の内容に直した|
|`beef-unmarried-ratio`|相関係数を−0.68と書いていた|−0.47に直した。東日本だけでは−0.14、西日本だけでは−0.05|
|`foreign-residents-diversity-map`|題は2024年、値は2020年だった。韓国籍の説明も誤り|年をそろえ、説明を直した|

ほかの稿の一覧は末尾にある。

### 直せなかった4本

- `occupation-income-gap-pilot-vs-careworker`、`truck-driver-2024-crisis`、`working-hours-overtime-gap` は、県の単純平均を「全国平均」と呼んでいる。ほかの検査にも落ち、`truck-driver-2024-crisis` は図の元データもない。
- `food-spending-pattern` には、閉じた相関ページへのリンクが残る。

## 重複の122組と統合候補9本

題・説明・見出しで読み直し、9組を統合候補、113組をそのまま残すとした。本文どうしの全文比較はしていない。転送は順位の変動が落ち着くまでかけない。

|残す記事|統合する記事|移す内容|
|---|---|---|
|`allocation-tax-area`|`local-allocation-tax-prefecture-vs-total-area-excluding`|なし|
|`annual-precipitation-rainy-season-gap`|`precipitation-snow-regional-gap`|降雪量と4つの型|
|`tuna-medical-expense`|`tuna-consumption-quantity-vs-national-medical-expense-per`|なし|
|`beef-unmarried-ratio`|`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`|なし。統合する側は古い誤った値のまま|
|`minimum-wage-increase-rate-prefecture-gap`|`minimum-wage-gap-regional-economy`|実賃金との関係、2020年の1円の引き上げ|
|`professor-income-prefecture-gap`|`university-professor-annual-income-prefecture-gap`|地方別の値|
|`peach-expenditure-ranking`|`peach-consumption-expenditure-prefecture-gap`|なし|
|`public-phone-count`|`public-phone-count-prefecture-gap`|なし|
|`pachinko-shop-density-per-10k-vs-high-school-education-cost`|`pachinko-education-cost`|なし|

## 県ランキング5,253件

解説文と公開値を全件で照合し、合格が5,051件、不合格が202件、読めないものは0件だった。不合格の内訳は、対象の限定が抜けたものが179件、地方についての説明が値と合わないものが25件（重なりを含む）。202件は `AICONTENT-SCOPE-REGEN-01` で作り直す。一覧は[照合の結果](../../ai-content/remediation/published-audit.json)にある。年・単位と題の対応は、値のファイルと項目の定義で照合した。解説文を通して読んだのは優先10例だけである。

## 優先10例

|例|判断|
|---|---|
|共働き世帯割合の県ランキング|解説に誤りが3つある。下の訂正文を `AICONTENT-SCOPE-REGEN-01` へ渡す|
|米の収穫量|未公開の稿は2025年の値を使うが、公開データは2019年まで。データの取り込みを待つ|
|製造品出荷額の市区町村全国版|表の経路を担当Bの工程B1で確かめる|
|中学生数の市区町村版|学校規模の新しい記事を書いた|
|准教授の年収、かつお節|値の誤りは見つからず、変えない。検索語が保存されていない|
|村・町の大きさ|書き直した|
|高校2年男子の身長|書き直した|
|地方交付税|クリックは53で変わらない。変えない|
|外国人の多様さ|書き直した|
|住みやすい県、自動車|1/24の判定まで変えない|

共働き世帯割合（2020年、県の単純平均26.46％）の訂正文は次のとおり。

- 関東は「7県すべてが平均を下回るか近い」ではなく、群馬県28.41％、栃木県27.39％、茨城県26.72％が平均を上回り、東京都・神奈川県・千葉県・埼玉県が下回る。
- 近畿は「7府県すべてが平均以下」ではなく、滋賀県28.53％と三重県27.63％が上回り、残る5府県が下回る。
- 四国で最も高いのは徳島県25.92％ではなく、香川県26.45％である。

## 学校: 生徒が減った市でも、1校の生徒は111市で増えた

記事は `junior-high-students-per-school-cities`。国公私立の計で、2019年と2024年を比べた。

|範囲|対象|比べられた数|生徒が減った数|うち1校の生徒が増えた数|
|---|---:|---:|---:|---:|
|市|792|790|611|111|
|町村|926|875|634|43|
|特別区|23|23|1|0|
|計|1,741|1,688|1,246|154|

除いた2市は、両年とも中学校が0校の佐賀県多久市と、2024年に0校の北海道歌志内市。111市はすべて学校数も減っていた。逆の例もある。生徒と学校がともに減った146市のうち、35市では1校の生徒が減った。

義務教育学校は全国で94校から238校に増えたが、市区町村の値がない。中学校の減少に、義務教育学校への移行がどれだけ含まれるかは未検証で、記事にもそう書いた。

## 24の企画を、新しい記事・加筆・統合・保留に分けた

新規8、加筆1、統合10、保留5で、合わせて24になる。

|題材|早見表|見方の解説|分析|手順|
|---|---|---|---|---|
|学校|加筆 `junior-high-school-students-count-prefecture-gap`|新規 `students-per-school-vs-per-class`|新規 `junior-high-students-per-school-cities`|統合: 左の分析の手順の節|
|産業|新規 `manufacturing-shipment-vs-per-establishment-cities`|統合: 左の付加価値の節|統合: 公開済み `municipality-industry-concentration`|統合: 左の3市で比べる節|
|家計|統合 `rice-bread-noodle-price-or-quantity`|新規 `household-survey-capital-city-vs-prefecture`|新規 `rice-bread-noodle-price-or-quantity`|統合: 左の表計算の節|
|財政|新規 `local-allocation-tax-total-per-capita-ratio`|統合: 左の「0円」の節|新規 `same-size-cities-expenditure-mix`|統合: 公開済み `settlement-card-five-numbers-municipal`|
|観光|保留: 国宝の記事は1/24まで観測中|新規 `travel-visitors-nights-spending-difference`|保留: 県別の消費額が2025年の1年分だけ|保留: 県別の月別の宿泊値が見つからない|
|移住|保留: 通勤先ごとの人数が見つからない|保留: 移動時間のデータがない|統合: 公開済み `2050-station-access-population`|保留: 図の共有の許可が決まっていない（CITATION-KIT-01）|

**保留の理由の訂正（2026-12-25 夜に一次資料を開いて確認）**: 5件のうち4件は「データがない」が誤りか、取り込めば使える。

|保留した企画|使えるデータ|扱い|
|---|---|---|
|移住・早見表（通勤先ごとの人数）|国勢調査2020 `0003454524`。公開済みの `app/city-flow/<コード>.json`（就業者だけ）|記事を書く|
|移住・見方（移動時間）|住宅・土地統計調査2023。公開済みの `commute-60min-plus-main-household-ratio`（1,059市区町村）|通勤時間に絞って記事を書く|
|観光・分析（県別の消費額）|観光庁「旅行・観光消費動向調査」の県別集計表。2018〜2025年|2018〜2024年の取り込みが先|
|観光・手順（県別の月別の宿泊）|観光庁「宿泊旅行統計調査」の推移表。2011年〜2026年10月|取り込みが先。2026年1月に層の分け方が変わり、前年比には注意が要る|

4件とも同日に記事を書き、審査に合格した。スラッグは `commute-destination-urayasu-vs-machida`・`tokyo-commuter-share-vs-long-commute-cities`・`travel-spending-recovery-prefecture-gap`・`accommodation-peak-month-by-prefecture`。

財政の分析は、経常経費の内訳の市区町村値がないため、性質別の歳出で比べる形に縮めた。

## ほかの票との照合

- **BLOG-MOBILE-READABILITY-01**: 麺類は `chinese-noodles-expenditure-ranking` に要点と図を足した。子育ては `dual-income-childcare-dilemma` を書き直した。`noodle-consumption-prefecture-character` は観測中なので触っていない。スマホの実画面では確かめていない。
- **INDICATOR-CANDIDATES-01**: 候補は平均勤続年数の1件だけで、データの取り込み待ち。候補は足していない。
- **GEO-UNUSED-DATA-CONTENT-01**: 地図の5題は公開済み。土砂災害と避難の未使用データは県ごとの利用条件が決まっておらず、新しい地図は作っていない。
- **BLOG-RELEASE-CALENDAR-FOLLOWUP-01**: 公表暦から、更新が要る記事を逆に引いた。月は公表暦の登録値で、公表日は確定していない。

|調査|次の公表月|指標|記事|図の参照|
|---|---|---:|---:|---:|
|学校基本調査|2026年12月|272|22|31|
|消費者物価指数（年平均）|2027年1月|38|5|10|
|家計調査|2027年2月|853|369|1,650|
|家計調査（世帯の指標）|2027年2月|85|23|35|
|学校保健統計調査|2027年2月|23|11|17|
|賃金構造基本統計調査|2027年3月|89|42|64|
|人口推計|2027年4月|113|62|74|
|国勢調査|2027年7月|807|118|156|
|人口動態調査|2027年9月|80|36|52|
|医療施設調査|2027年9月|227|17|22|
|県民経済計算|2027年11月|95|17|18|

指標を参照していない記事は55本あり、この引き方では拾えない。

## 記事の一覧

ここにない公開記事は「機械検査で要修正なし」である。

**差し替え稿を作った（審査待ち）（33本）**: `aging-rate-akita-vs-okinawa`、`aging-solo-living-crisis`、`annual-precipitation-rainy-season-gap`、`avg-height-high-school-2nd-male`、`beef-unmarried-ratio`、`birth-death-gap-decline`、`care-worker-income-prefecture-gap`、`chinese-noodles-expenditure-ranking`、`dental-hygienist-income-prefecture-gap`、`doctor-income-prefecture-gap`、`dual-income-childcare-dilemma`、`earthquake-insurance-prefecture-gap`、`energy-infrastructure-gas-electricity`、`engineer-vs-professions-income`、`food-price-regional-2026`、`foreign-residents-diversity-map`、`general-bed-utilization-pressure-map`、`heating-cost-vs-disposable-income`、`household-solo-vs-dualincome`、`household-structure-transformation`、`it-establishments-prefecture`、`junior-high-school-students-count-prefecture-gap`、`local-tax-regional-gap`、`nursing-care-shortage-2040`、`prefectural-debt-future-burden`、`renewable-energy-regional-gap`、`road-infrastructure-density`、`savings-rate-gap`、`small-business-dominance-map`、`system-consultant-income-ranking`、`towns-villages-larger-than-cities`、`tuition-expenditure-ranking`、`unmarried-rate-40years-crisis`

**以前からある他の差し替え稿の審査待ち（17本）**: `2050-population-flood-exposure`、`barber-beauty-salon-regional-gap`、`depopulation-area-medical-facilities`、`energy-consumption-structure-shift`、`future-population-tokyo-paradox`、`overnight-guests-inbound-recovery`、`pharmacy-count-prefecture-ranking`、`population-migration-tokyo-concentration`、`prefecture-salary-gap-career`、`prefecture-salary-remote-gap`、`public-phone-count-gap`、`purchasing-power-adjusted`、`retail-establishments-by-prefecture`、`rice-harvest-volume-prefecture-gap`、`suicide-rate-aging-nexus`、`temperature-extremes-map`、`vacant-housing-rate-inherited-home-risk`

**安全運転の書き直し待ち（1本）**: `safe-driving-5-features`

**別の記事への統合候補（9本）**: `beef-consumption-quantity-vs-unmarried-ratio-male-45-49`、`local-allocation-tax-prefecture-vs-total-area-excluding`、`minimum-wage-gap-regional-economy`、`pachinko-education-cost`、`peach-consumption-expenditure-prefecture-gap`、`precipitation-snow-regional-gap`、`public-phone-count-prefecture-gap`、`tuna-consumption-quantity-vs-national-medical-expense-per`、`university-professor-annual-income-prefecture-gap`

**残った誤り（平均の呼び方・行き先のないリンク）（4本）**: `food-spending-pattern`、`occupation-income-gap-pilot-vs-careworker`、`truck-driver-2024-crisis`、`working-hours-overtime-gap`

**対象の世帯が書かれていない家計調査の記事（81本）**: `adult-sneakers-consumption-expenditure-prefecture-gap`、`alcoholic-beverages-group-consumption-expenditure`、`automobile-related-group-consumption-expenditure-prefecture`、`avg-height-high-school-2nd-male-vs-fish-pickled-consumption`、`avg-height-high-school-2nd-male-vs-rice-cracker-consumption`、`bank-deposit-balance-shikoku-anomaly`、`beans-consumption-expenditure-prefecture-gap`、`bed-consumption-expenditure-prefecture-gap`、`bento-consumption-expenditure-prefecture-gap`、`beverages-group-consumption-expenditure-prefecture-gap`、`books-printed-matter-group-consumption-expenditure`、`burdock-consumption-quantity-prefecture-gap`、`childrens-socks-consumption-expenditure-prefecture-gap`、`chinese-noodles-consumption-expenditure-prefecture-gap`、`clothing-services-group-consumption-expenditure-prefecture`、`cocoa-consumption-expenditure-prefecture-gap`、`communication-group-consumption-expenditure-prefecture-gap`、`company-housing-rent-consumption-expenditure-prefecture-gap`、`cooking-oil-consumption-quantity-prefecture-gap`、`cup-noodles-consumption-expenditure-vs-sports-annual`、`cut-flowers-consumption-expenditure-prefecture-gap`、`cutlet-consumption-expenditure-prefecture-gap`、`delivery-fee-consumption-expenditure-prefecture-gap`、`eyeglasses-consumption-expenditure-prefecture-gap`、`fabrics-yarn-group-consumption-expenditure-prefecture-gap`、`footwear-group-consumption-expenditure-prefecture-gap`、`fresh-fruit-consumption-quantity-prefecture-gap`、`fried-tofu-consumption-expenditure-prefecture-gap`、`fruit-vegetable-juice-consumption-expenditure-prefecture-gap`、`game-console-consumption-expenditure-prefecture-gap`、`game-software-consumption-expenditure-prefecture-gap`、`gasoline-consumption-quantity-vs-public-assistance`、`gasoline-expenditure-ranking`、`health-supplements-group-consumption-expenditure-prefecture`、`household-durables-group-consumption-expenditure-prefecture`、`housing-repairs-group-consumption-expenditure-prefecture-gap`、`jam-consumption-expenditure-prefecture-gap`、`japanese-clothing-group-consumption-expenditure-prefecture`、`ketchup-consumption-expenditure-prefecture-gap`、`lettuce-consumption-quantity-prefecture-gap`、`lipstick-consumption-expenditure-prefecture-gap`、`main-road-paving-rate-vs-apple-consumption-quantity`、`medical-services-group-consumption-expenditure-prefecture`、`medical-supplies-group-consumption-expenditure-prefecture`、`medicines-group-consumption-expenditure-prefecture-gap`、`milk-consumption-quantity-prefecture-gap`、`miscellaneous-group-consumption-expenditure-prefecture-gap`、`oils-seasonings-group-consumption-expenditure-prefecture-gap`、`other-clothing-group-consumption-expenditure-prefecture-gap`、`other-fresh-fish-consumption-quantity-prefecture-gap`、`other-fresh-fruit-consumption-quantity-prefecture-gap`、`other-fuel-group-consumption-expenditure-prefecture-gap`、`other-japanese-sweets-consumption-expenditure-prefecture-gap`、`other-mens-shirt-consumption-expenditure-prefecture-gap`、`other-mushroom-consumption-expenditure-prefecture-gap`、`other-processed-meat-consumption-expenditure-prefecture-gap`、`other-vegetable-pickles-consumption-expenditure-prefecture`、`paper-diapers-consumption-expenditure-prefecture-gap`、`pickled-chinese-cabbage-consumption-expenditure-prefecture`、`pocket-money-group-consumption-expenditure-prefecture-gap`、`pots-kettles-consumption-expenditure-prefecture-gap`、`pumpkin-consumption-expenditure-prefecture-gap`、`recreational-durables-group-consumption-expenditure`、`recreational-goods-group-consumption-expenditure-prefecture`、`recreational-services-group-consumption-expenditure`、`shirts-sweaters-group-consumption-expenditure-prefecture-gap`、`shumai-consumption-expenditure-vs-main-household-ratio-main`、`social-expenses-group-consumption-expenditure-prefecture-gap`、`tatami-replacement-consumption-expenditure-prefecture-gap`、`taxi-fare-consumption-expenditure-prefecture-gap`、`tea-drink-consumption-expenditure-prefecture-gap`、`toilet-paper-consumption-expenditure-prefecture-gap`、`toothpaste-consumption-expenditure-prefecture-gap`、`transportation-group-consumption-expenditure-prefecture-gap`、`umbrella-consumption-quantity-prefecture-gap`、`underwear-group-consumption-expenditure-prefecture-gap`、`vacuum-cleaner-consumption-quantity-prefecture-gap`、`vegetables-seaweed-group-consumption-expenditure-prefecture`、`vinegar-consumption-quantity-prefecture-gap`、`washing-machine-consumption-quantity-prefecture-gap`、`western-clothing-group-consumption-expenditure-prefecture`

**観測中（12/22以降に公開・更新）（95本）**: `aichi-migration-flow`、`alcohol-sales-per-adult-total-vs-liver-disease-death-rate`、`average-height-primary-school-fifth-grade-male-vs-avg`、`average-height-primary-school-fifth-grade-male-vs-other`、`bacon-consumption-expenditure-prefecture-gap`、`bonito-catch-prefecture`、`cabbage-consumption-quantity-prefecture-gap`、`carrot-consumption-quantity-prefecture-gap`、`children-more-than-elderly-muni`、`confectionery-consumption-expenditure-prefecture-gap`、`consumer-price-regional-gap`、`daikon-consumption-quantity-prefecture-gap`、`daily-steps-male-20to64-age-adjusted-vs-healthy-life`、`day-time-population-ratio-vs-penal-code-offenses-recognized`、`designated-difficult-disease-prefecture-gap`、`dining-out-expenditure-ranking`、`dual-income-household-ratio-vs-annual-income-per-household`、`dual-income-household-ratio-vs-total-fertility-rate`、`elderly-workers-ratio-vs-long-term-care-certification-rate`、`electricity-consumption-quantity-prefecture-gap`、`elementary-school-children-1-per-vs-academic-achievement`、`elementary-school-students-per-teacher-prefecture-gap`、`employment-location-quotient-manufacturing-vs-gender-wage`、`extremely-hot-days-normal-vs-heatstroke-emergency`、`fiscal-health-50years-trend`、`floor-area-per-dwelling-owner-vs-total-fertility-rate`、`food-self-sufficiency-rate-calorie-vs-food-self-sufficiency`、`foreign-resident-count-per-100k-vs-census-population-change`、`fresh-seafood-consumption-quantity-prefecture-gap`、`fresh-vegetables-consumption-quantity-prefecture-gap`、`gasoline-consumption-quantity-vs-densely-inhabited-district`、`general-hospital-avg-length-of-stay-vs-general-hospital-bed`、`general-hospital-bed-count-per-100k-vs-national-medical`、`geo-car-free-elderly`、`geo-flood-zone-hospitals-schools`、`geo-medical-access-2050`、`geo-school-distance-children`、`geo-snow-area-population-2050`、`gunma-migration-flow`、`hamburger-consumption-expenditure-prefecture-gap`、`high-school-advancement-rate-vs-per-capita-prefectural`、`hokkaido-migration-flow`、`household-income-tokyo-okinawa`、`information-communication-expenditure-vs-telework-rate`、`kerosene-consumption-quantity-prefecture-gap`、`ketchup-consumption-quantity-prefecture-gap`、`laspeyres-index-prefecture-vs-male-scheduled-earnings`、`library-count-per-million-vs-hobby-participation-rate`、`life-expectancy-0-male-vs-life-expectancy-0-female`、`local-allocation-tax-ratio-pref-finance-vs-population`、`manufacturing-aichi-dominance`、`manufacturing-labor-productivity-pref`、`manufacturing-productivity`、`miyagi-migration-flow`、`miyagi-municipal-finance`、`moving-in-excess-rate-prefecture-gap`、`municipality-industry-concentration`、`national-park-area-vs-domestic-travel-consumption-by`、`net-migration-aged-20s-prefecture-gap`、`new-housing-construction-ratio-vs-census-population-change`、`noodle-consumption-prefecture-character`、`nursing-home-capacity-per-1000-65plus-vs-long-term-care`、`onion-consumption-quantity-prefecture-gap`、`other-meat-consumption-quantity-prefecture-gap`、`outpatient-rate-per-1000-vs-treatment-rate-hypertension`、`owner-occupied-housing-ratio-vs-rent-per-3-3m2-private`、`penal-code-offenses-recognized-per-1000-prefecture-gap`、`per-capita-prefectural-income-h27-vs-academic-achievement`、`per-capita-prefectural-income-h27-vs-specific-health`、`per-taxpayer-taxable-income-vs-life-expectancy-at-birth-male`、`per-taxpayer-taxable-income-vs-unmarried-ratio-male-30-34`、`persimmon-consumption-quantity-prefecture-gap`、`pharma-medical-device-production-map`、`police-officer-count-vs-police-officer-count-per-population`、`prefectural-assembly-female-share-vs-per-capita-child`、`public-assistance-education-beneficiaries-prefecture-gap`、`public-works-debt-burden-prefecture`、`ratio-65-plus-vs-young-population-ratio`、`rent-per-tatami-exclusive-dwellings-vs-commute-avg-time`、`salt-intake-male-age-adjusted-vs-deaths-cerebrovascular`、`sashimi-platter-consumption-quantity-prefecture-gap`、`sausage-consumption-quantity-prefecture-gap`、`school-education-cost-per-pupil-elementary-vs-academic`、`sex-ratio-age-20-39-vs-unmarried-ratio-male-30-34`、`shizuoka-migration-flow`、`shizuoka-municipal-finance`、`specific-health-checkup-participation-rate-vs-national`、`telework-rate-vs-moving-in-excess-rate`、`tokyo-municipal-finance`、`total-overnight-guests-prefecture-gap`、`train-fare-consumption-expenditure-prefecture-gap`、`tuna-consumption-quantity-vs-sex-ratio-total`、`vacant-housing-ratio-vs-penal-code-offenses-recognized-per`、`white-bread-consumption-quantity-prefecture-gap`、`wooden-housing-ratio-vs-building-fire-count-per-100`

**図の年が最新より古い（122本）**: `accommodation-expenditure-ranking`、`agriculture-output-employment-productivity-gap`、`annual-sales-amount-prefecture-gap`、`aomori-food-culture`、`avg-savings-rate-worker-households-prefecture-gap`、`beef-consumption-quantity-vs-municipal-road-paving-rate`、`beer-vs-happoshu-shift`、`blanket-consumption-expenditure-prefecture-gap`、`bread-consumption-expenditure-vs-final-education-university`、`bread-consumption-expenditure-vs-high-school-advancement`、`bread-consumption-expenditure-vs-site-area-per-dwelling`、`cake-consumption-expenditure-prefecture-gap`、`cc-estat-07-birthrate-line`、`cc-estat-08-bar-chart-race`、`cc-estat-10-wage-box-plot`、`cc-estat-16-commerce-bubble`、`childcare-friendly-prefecture-ranking`、`childrens-clothes-consumption-expenditure-prefecture-gap`、`clam-consumption-quantity-prefecture-gap`、`clothing-footwear-expenditure-total-prefecture-gap`、`coffee-drink-consumption-expenditure-prefecture-gap`、`communication-cost-burden`、`consumer-price-difference-index-utilities-prefecture-gap`、`consumption-expenditure-multi-person-households-per-month`、`cpi-change-rate-culture-recreation-prefecture-gap`、`cpi-change-rate-food-prefecture-gap`、`cpi-change-regional-pattern`、`culture-recreation-expenditure-total-prefecture-gap`、`cup-noodles-consumption-expenditure-vs-fire-damage`、`cup-noodles-consumption-expenditure-vs-secondary-activity`、`dental-clinic-count-prefecture-gap`、`divorces-prefecture-gap`、`dried-udon-soba-consumption-expenditure-prefecture-gap`、`dual-income-household-ratio-vs-persons-on-public-assistance`、`dual-income-reversal`、`early-neonatal-deaths-prefecture-gap`、`electricity-bill-hike-impact`、`employed-people-ratio-primary-vs-per-taxpayer-taxable-income`、`engel-coefficient-vs-prefectural-income`、`engineer-telework-prefecture`、`fabric-softener-consumption-expenditure-prefecture-gap`、`female-scheduled-earnings-prefecture-gap`、`fertility-fiscal-nexus`、`fertility-rate-prefecture-gap`、`fiscal-self-reliance-gap`、`fish-canned-consumption-expenditure-prefecture-gap`、`fish-catch-vs-consumption-prefecture`、`flavor-seasoning-consumption-expenditure-prefecture-gap`、`flood-affected-rivers-prefecture-gap`、`flood-damage-public-infrastructure-prefecture-gap`、`flood-damage-total-prefecture-gap`、`food-consumption-prefecture-battle`、`food-self-sufficiency-rate-calorie-vs-national-assessment`、`food-self-sufficiency-rate-calorie-vs-passport-issuance`、`fresh-shiitake-consumption-quantity-prefecture-gap`、`frozen-food-consumption-expenditure-prefecture-gap`、`future-burden-ratio-extreme-gap`、`general-households-prefecture-gap`、`grilled-eel-consumption-expenditure-prefecture-gap`、`gunma-food-culture`、`home-ownership-rate-ranking`、`household-spending-prefecture-gap`、`household-structure-daytime-population-gap`、`ict-digital-divide-composite-analysis`、`income-quintile-education`、`industrial-water-manufacturing-nexus`、`infant-deaths-prefecture-gap`、`inflation-rate-prefecture-gap`、`information-communication-coefficient-ranking`、`intellectual-crime-tokyo-kagawa-gap`、`international-cooperation-volunteer-map`、`library-museum-cultural-capital`、`local-finance-theme-overview`、`local-government-debt-burden`、`local-production-local-consumption-meat`、`lotus-root-green-beans-mandarin-consumption`、`low-cost-low-income-prefectures`、`manufacturing-industry-added-value-prefecture-gap`、`manufacturing-shipment-amount-vs-manufacturing`、`manufacturing-shipment-amount-vs-regional-industry-co2`、`marriages-prefecture-gap`、`mens-clothing-consumption-expenditure-prefecture-gap`、`natto-child-weight-correlation`、`notebooks-paper-consumption-expenditure-prefecture-gap`、`nurse-income-prefecture-gap`、`other-stationery-consumption-expenditure-prefecture-gap`、`pachinko-shop-density-per-10k-vs-dependent-population-index`、`peach-consumption-quantity-vs-disaster-relief-expenses`、`pear-consumption-expenditure-prefecture-gap`、`persimmon-consumption-expenditure-prefecture-gap`、`pickled-plum-consumption-expenditure-prefecture-gap`、`pickled-plum-consumption-quantity-prefecture-gap`、`pneumonia-death-rate-prefecture-gap`、`price-index-high-low-prefecture`、`psychiatric-bed-count-vs-elementary-school-count`、`psychiatric-bed-count-vs-neighborhood-park-count`、`psychiatric-bed-count-vs-standard-fiscal-demand-municipality`、`psychiatric-hospital-count-prefecture-gap`、`public-bath-consumption-expenditure-prefecture-gap`、`real-disposable-income-reversal`、`real-disposable-income-vs-per-capita-social-welfare`、`real-disposable-income-vs-taxpayer-ratio-per-pref-resident`、`real-income-taxpayer`、`regular-cash-salary-male-prefecture-gap`、`savings-balance-gap`、`savory-bread-consumption-expenditure-prefecture-gap`、`school-teacher-annual-income`、`semiconductor-electronics-regional-map`、`sewerage-water-supply-gap`、`soba-udon-dining-consumption-expenditure-prefecture-gap`、`table-salt-consumption-quantity-prefecture-gap`、`tissue-paper-consumption-expenditure-vs-average-weight`、`toothbrush-consumption-expenditure-prefecture-gap`、`tuna-medical-expense`、`tutoring-cost-university-advancement-gap`、`vacant-house-crisis`、`vacant-housing-aging-correlation`、`vacant-housing-rate-vs-dependent-population-index`、`welfare-expenses-squeeze`、`western-food-dining-consumption-expenditure-prefecture-gap`、`white-bread-price-up-quantity-up`、`womens-clothing-expenditure-ranking`

**元データか統計表を確かめられない（未検証）（6本）**: `cc-estat-12-housing-treemap`、`farmland-crisis-abandoned-land`、`inbound-by-nationality-regional-preference`、`marriage-unmarried-crisis`、`sports-urban-paradox`、`winter-coat-bargain-purchase-price`

**新しい記事（8本、公開記事1,045本には含まない）**: `junior-high-students-per-school-cities`、`students-per-school-vs-per-class`、`manufacturing-shipment-vs-per-establishment-cities`、`household-survey-capital-city-vs-prefecture`、`rice-bread-noodle-price-or-quantity`、`local-allocation-tax-total-per-capita-ratio`、`travel-visitors-nights-spending-difference`、`same-size-cities-expenditure-mix`
