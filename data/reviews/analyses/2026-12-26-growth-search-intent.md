---
title: 検索で見られている記事66本は、検索語の問いに答えているか
date: 2026-12-26
domain: search
author: Claude
tasks: [GROWTH-QUEUE-01]
---

# 検索語の問いと記事の答えの照合

直した 28、変更なし 33、見送り 5 の計 66。直した稿は `published: false` の下書きで、公開していない。効果は測っていない。

## 条件と読み方

- 対象と検索語は `.local/growth-review/a4-targets.json` (git の対象外)。`data/gsc/snapshots/2026-W51` の1週分で、表の表示とクリックもこの値。表に無い検索語がありうる。
- 公開版は R2 の `app/blog/<slug>/article.md`。照合は題・seoTitle・説明・冒頭を読み、不足がありそうな記事は本文の該当節も読んだ。66本すべての全文は読んでいない。
- 1回目の直し方は冒頭への数文の追加が中心。審査 (blog-critic) の後の2回目で、定義・年度・値・因果の断定を直し、直した図は描き直した。
- 足した県の値は R2 の指標の値と突き合わせた。指標に無い全国値などは、本文に書いた一次資料のURLを出典にした。
- 直した28本は blog-critic の審査を受けた (各 `review.md`)。指摘を直した後の再審査は未実施で、公開の前に必要。
- 表の「直したこと」は1回目の内容。審査後の直しは下の「審査後の直し」に書く。

## 判定

|slug|主な検索語|表示|クリック|判定|直したこと、または変えない理由|
|---|---|---:|---:|---|---|
|`noodle-consumption-prefecture-character`|うどん消費量ランキング|721|97|直した|冒頭に香川県16,675gの首位と指標ページへの案内を足した|
|`library-books-prefecture-gap`|図書館 蔵書数ランキング 日本|416|10|変更なし|題と冒頭が県別の首位と最下位を答えている|
|`tuna-consumption-quantity-vs-sex-ratio-total`|マグロ消費量 ランキング|397|5|直した|最初の見出しの前に首位と最下位と指標ページを足した|
|`konbu-consumption-prefecture-gap`|昆布消費量 日本一|370|41|直した|産地の問い向けに漁獲量の値と漁獲量ランキングへの案内を足した|
|`chicken-consumption-quantity`|鶏肉消費量 ランキング|297|11|変更なし|冒頭が首位の鹿児島県を答えている|
|`alcohol-prefecture-map`|アルコール消費量 日本 ランキング|278|34|変更なし|題と冒頭が首位と値を答えている|
|`precipitation-snow-regional-gap`|年間 雨 日数 ランキング|182|3|見送り|前の監査の統合候補|
|`academic-achievement-test-prefecture-ranking`|東京都 学力 ランキング 最下位|180|5|変更なし|冒頭が東京都の1位と値を答えている|
|`curry-roux-consumption-gap`|カレー消費量 都道府県|174|4|変更なし|冒頭が首位と値を答えている|
|`abortion-rate-prefecture-gap`|中絶率 日本 ランキング|170|5|見送り|公開版が図の系譜と数値の書き方の検査で落ち、直すには図の作り直しが要る|
|`rice-consumption-quantity-ranking`|米の消費量|167|0|直した|47市の単純平均の推移を冒頭に足し、題の47.2kgを本文の47.24kgにそろえた|
|`energy-infrastructure-gas-electricity`|都市ガス 普及率|166|2|直した|都市ガスの区域内世帯比率の首位と最下位を冒頭に足した|
|`konnyaku-expenditure-ranking`|こんにゃく 生産量 ランキング 日本|130|12|直した|生産量の答えに群馬県の公表値を足し、図の節に年を書いた|
|`sake-consumption-prefecture-gap`|日本酒 消費量|128|6|変更なし|冒頭が首位と値を答えている|
|`suicide-rate-aging-nexus`|自殺率 都道府県|121|4|変更なし|首位と値を答える下書きがすでにある|
|`public-phone-count`|公衆電話 数 推移|113|3|変更なし|冒頭がピークと現在の台数を答えている|
|`dentist-income-prefecture-gap`|歯科医師年収ランキング|113|0|変更なし|題と冒頭が首位と値を答えている|
|`local-government-debt-burden`|都 道府県 借金 ランキング|100|4|直した|残高の金額の順位を冒頭に足した|
|`aging-solo-living-crisis`|高齢者 一人暮らし 割合|97|1|変更なし|冒頭が分母ごとの首位と値を答えている|
|`airport-count-prefecture-gap`|空港がない都道府県|97|1|変更なし|冒頭が空港の無い10府県を列挙している|
|`icecream-consumption-expenditure`|アイス消費量 都道府県|97|1|変更なし|冒頭が首位と値を答え、2026年の値は無い|
|`mobile-contracts-over-population`|携帯契約数 ランキング|92|0|変更なし|冒頭が首位と値を答えている|
|`ambulance-hospital-arrival-time-prefecture-gap`|救急自動車による病院収容所要時間の平均は？ 令和7（2025|87|0|直した|全国平均と、現場到着は県別順位を扱わないことを冒頭に足した (クイズの問題文は対象外)|
|`sewage-treatment-coverage-rate-vs-flush-toilet-population`|水洗トイレ 普及率 日本|86|0|直した|水洗化の下位と単純平均を冒頭に足した|
|`fertility-rate-prefecture-gap`|合計特殊出生率 2023|83|0|直した|2023年の首位と最下位と全国値を冒頭に足した|
|`sewerage-coverage-rate-prefecture-gap`|下水道普及率 都 道府県 ランキング|80|1|直した|徳島県が低い理由を県の資料つきで足した|
|`semiconductor-electronics-regional-map`|半導体 都道府県 ランキング|79|2|変更なし|本文が三重県の工場と東北の仮説を述べている|
|`annual-sunshine-duration-prefecture-gap`|日照時間|77|0|直した|冒頭に首位と最下位の時間と差を足した|
|`local-allocation-tax-prefecture-vs-agriculture-forestry`|地方交付税を最も受け取っている都道府県は北海道ですか？|77|0|変更なし|冒頭が北海道の1位を答えている|
|`farmland-crisis-abandoned-land`|耕作放棄地 面積|76|1|変更なし|冒頭が面積と年を答え、地図がある|
|`engel-coefficient-prefecture-ranking`|エンゲル係数 都道府県ランキング|74|9|変更なし|題と冒頭が首位と値を答えている|
|`tofu-consumption-prefecture-gap`|豆腐消費量日本一|71|6|変更なし|題と冒頭が首位と値を答えている|
|`sunshine-pacific-vs-nihonkai`|日本海側 日照時間|71|1|変更なし|本文が太平洋側と日本海側の差と仕組みを答えている|
|`crude-birth-rate-prefecture-gap`|粗出生率とは|71|0|直した|seoTitle・説明・冒頭に粗出生率の定義と全国値を足した|
|`voluntary-car-insurance-rate-bodily-injury-prefecture-gap`|任意保険 加入率|71|0|直した|冒頭に首位と最下位の値を足し、連続する注記を本文に戻した|
|`households-on-public-assistance-per-1000-prefecture-gap`|沖縄 生活保護 ランキング|69|4|直した|冒頭に沖縄県の値を足し、理由の断定を候補に改めた|
|`avg-salary-police-prefecture-prefecture-gap`|警察 官 年収 ランキング|69|1|直した|冒頭に首位と最下位の月額と年収でないことを足し、見出しを1つ足した|
|`convenience-store-density-map`|このあたりのコンビニ|68|1|直した|冒頭に首位と最下位の値を足し、括弧の併記と太字の崩れを直した|
|`pork-consumption-quantity`|豚肉購入量 日本一|67|0|変更なし|冒頭が首位と値を答えている|
|`professor-income-prefecture-gap`|私立 大学 教授 年収 ランキング|65|1|変更なし|冒頭が首位と値を答え、私立だけの値は無い|
|`child-height-regional-gap`|秋田 身長高い|63|0|変更なし|冒頭が秋田県と高知県の値を答えている|
|`natto-production-vs-consumption`|納豆 生産量 ランキング 県 別|61|2|直した|生産量は扱っていないことを冒頭に書いた|
|`water-sewage-crisis`|徳島県 下水道 普及率 低い 理由|56|1|見送り|公開版の推移の図にデータが無く検査で落ちる|
|`annual-precipitation-rainy-season-gap`|年間降水量 都道府県|54|1|直した|冒頭に降水量の少ない県を足し、太字の崩れを直した|
|`local-allocation-tax-prefecture-vs-total-area-excluding`|地方交付税 多い県|54|0|見送り|統合候補で次の工程が扱う|
|`other-bread-consumption-quantity`|パン消費量 都 道府県 2025|52|3|直した|パン全体の順位と指標ページへの案内を足し、太字の崩れを直した|
|`squid-consumption-quantity`|イカ 美味しい 県 ランキング|51|1|直した|産地の問い向けに漁獲量の値とランキングへの案内を足した|
|`persimmon-consumption-quantity-prefecture-gap`|柿 皮ごと食べる 地域|46|3|見送り|皮ごと食べる地域を測る統計を持たず、消費量は冒頭が答えている|
|`general-perinatal-center-count-prefecture-gap`|総合 周 産 期母子医療センター ランキング|45|6|変更なし|seoTitleと冒頭が施設数の首位を答えている|
|`potato-consumption-quantity`|長崎県 じゃがいも ランキング|43|2|変更なし|冒頭が長崎県の首位と値を答えている|
|`tokyo-food-culture`|東京 全国 1位 の もの|43|0|直した|食以外の順位は地域ページと冒頭で案内し、リンク名と太字の崩れを直した|
|`architect-annual-income-prefecture-gap`|建築技術者 年収|42|0|直した|冒頭に47都道府県の単純平均を足した|
|`ketchup-consumption-quantity-prefecture-gap`|ケチャップ消費量 日本一|40|1|変更なし|最初の節が首位と値を答えている|
|`marriage-unmarried-crisis`|東京 結婚率|39|1|変更なし|冒頭が東京都の婚姻率と順位を答えている|
|`per-capita-fixed-asset-tax-pref-municipal-prefecture-gap`|固定資産税ランキング 23区|39|0|直した|23区の区ごとの順位は扱わないことを冒頭に書いた|
|`tissue-paper-consumption-expenditure-prefecture-gap`|ティッシュ消費量 ランキング 日本|38|1|直した|冒頭に首位と最下位の支出額を足した|
|`roadside-station-prefecture-gap`|道の駅 面積 一覧|37|0|変更なし|冒頭が総数と面積あたりの首位を答えている|
|`yato-yatsu-place-name-boundary`|谷戸 谷津 違い|36|1|変更なし|冒頭が二つの呼び方と分布を答えている|
|`food-consumption-prefecture-battle`|ラーメン消費量ランキング|36|0|直した|冒頭に中華そばの首位と値を足した|
|`sushi-dining-consumption-expenditure`|寿司 消費量 ランキング|35|6|変更なし|冒頭が首位と値を答えている|
|`associate-professor-annual-income-prefecture-gap`|准教授 年収|34|0|直した|冒頭に中央値を足した|
|`municipalities-without-schools`|学校がない市町村|32|6|変更なし|冒頭が42市区町村と年を答えている|
|`sugar-consumption-prefecture-gap`|砂糖消費量 都道府県|32|1|変更なし|冒頭が首位と値を答えている|
|`taxi-driver-income-prefecture-gap`|タクシー年収 都道府県|32|0|変更なし|題と冒頭が首位と値を答えている|
|`junior-high-school-students-count-prefecture-gap`|日本 一 生徒数が多い中学校 2026|31|3|直した|冒頭に首位と最下位と、学校ごとの順位は無いことを足した|
|`library-museum-cultural-capital`|図書館がしょぼい県|31|0|変更なし|冒頭と図が図書館の少ない県を答えている|

## 審査後の直し

題や結論が変わった記事は次のとおり。ほかの記事は重複の整理、定義と注記の修正にとどまる。

- `annual-sunshine-duration-prefecture-gap`: 首位は高知、最下位は山形という題にし、地形の因果の断定を仮説にした。
- `avg-salary-police-prefecture-prefecture-gap`: 長野県の2022年の段差は県の公表資料の値と一致した。最下位を題の答えにせず、地域手当で説明する文を削った。
- `convenience-store-density-map`: 2014年の指標と2006年の小売店との散布図をやめ、2024年の商業動態統計の店舗数を2024年の総人口で割った値に差し替えた。
- `households-on-public-assistance-per-1000-prefecture-gap`: 分母を一般世帯1,000世帯に直し、「なぜ」の題をやめて2013・2018・2023年度の推移を足した。
- `per-capita-fixed-asset-tax-pref-municipal-prefecture-gap`: 「なぜ」の題をやめ、都道府県と市町村の合計であることと23区の扱いを直した。
- `sewage-treatment-coverage-rate-vs-flush-toilet-population`: 社会・人口統計体系の水洗化人口比率は下水道の区域内の接続率だと分かった (47県すべてで `sewage-flush-toilet-population` ÷ `sewerage-treatment-area-population` と一致)。全国の答えは環境省の水洗化率95.9%と汚水処理人口普及率93.3%にした。
- `voluntary-car-insurance-rate-bodily-injury-prefecture-gap`: 人の加入率ではなく車の台数の普及率だと直し、損害保険料率算出機構の全国値と共済込みの値を足した。
- `sewerage-coverage-rate-prefecture-gap`、`tokyo-food-culture`、`squid-consumption-quantity`: 確かめていない理由の断定を削るか仮説にし、定義の誤りを直した。
- `tissue-paper-consumption-expenditure-prefecture-gap`: 東北と近畿の偏りを2000年からの26年分に広げた。

直さなかった指摘:

- `architect-annual-income-prefecture-gap`、`associate-professor-annual-income-prefecture-gap`: 賃金構造基本統計調査の職種別の全国値は確かめられず、足していない。
- `energy-infrastructure-gas-electricity`: 都市ガスの普及率の公式値は確かめていない。
- `fertility-rate-prefecture-gap`: 2025年の公式値は確かめていない。

## 公開後に見ること

公開日から28日の表示・クリック・CTR・順位を、直した 28 本について上の表の値 (1週分) と同じ週次の取り方で比べる。順位が1以上動いたページは CTR の差を冒頭の効果にしない。

## 再審査と親の処置

28本の再審査は合格27本、要修正1本だった。要修正の汚水処理の記事は、全国の水洗化率を2024年度の96.5%(環境省、2026-03-27公表。総人口1億2,451万人のうち1億2,020万人)、汚水処理人口普及率を2025年度末の94.0%(同、2026-08-24公表)に差し替えた。都道府県の順位は指標の最新の2023年度のままにし、その年の全国の値93.3%を並べた。下水道普及率の記事は、群馬県と和歌山県が低いのに首都圏と近畿圏をまとめて高いと書いた文を直した。生活保護の記事は、題に沖縄を戻した。

公開後28日に、対象の検索語の表示回数・掲載順位・クリックを週次レビューで読む。
