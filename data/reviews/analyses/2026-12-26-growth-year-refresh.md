---
title: 図の年が古い公開記事 185 本は、どれを直し、どれを直さないか
date: 2026-12-26
domain: content
author: Claude
tasks: [GROWTH-QUEUE-01]
---

# 図の年が古い公開記事の判定

更新 35、既対応 4、見送り 25、要確認 121 の計 185。更新はこの枝の下書き (`published: false`) で、公開していない。効果は測っていない。

## 条件と読み方

- 対象: 2026-12-26 に作り直した `data/blog/stale-data-years.json` の 185 本。[残り対象の照合](2026-12-26-growth-queue.md) の工程 A2。
- 表示とクリックは `data/gsc/snapshots/2026-W51/pages.csv` の28日。表示は見出しへの直リンクを合算し、クリックはページの URL を数えた。
- 年は「指標: 図の年>最新の年」。更新した本でも、2つの指標を組む図は共通の年にそろえたものがある。
- 表示100以上は 29 本で、更新 11、既対応 1、見送り 17、要確認 0。
- 要確認は未実装の記事。首位と最下位の一致は図の値だけで判定しており、本文は読んでいない本がある。
- 更新した下書きは blog-critic のレビューを通していない (`review.md` が無い)。公開の前に必要。

## 更新 35 本

|表示|クリック|slug|年|理由|
|---:|---:|---|---|---|
|4793|200|`childcare-friendly-prefecture-ranking`|total-fertility-rate:2023>2024|図・本文・題を最新年へそろえた下書き|
|1627|57|`household-spending-prefecture-gap`|clothing-footwear-expenditure-ratio-multi-person-households:2024>2025 / consumption-expenditure-multi-person-households-per-month:2024>2025 / culture-recreation-expenditure-ratio-multi-person-households:2024>2025 / food-expenditure-ratio-multi-person-households:2024>2025|図・本文・題を最新年へそろえた下書き|
|503|12|`flood-damage-total-prefecture-gap`|flood-damage-total:2014>2023|図・本文・題を最新年へそろえた下書き|
|262|12|`real-income-taxpayer`|real-disposable-income:2024>2025|図・本文・題を最新年へそろえた下書き|
|214|2|`communication-cost-burden`|transport-communication-expenditure-ratio-multi-person-households:2024>2025|図・本文・題を最新年へそろえた下書き|
|191|0|`divorces-prefecture-gap`|divorces:2023>2024|図・本文・題を最新年へそろえた下書き|
|164|2|`home-ownership-rate-ranking`|home-ownership-rate-kakei:2024>2025|図・本文・題を最新年へそろえた下書き|
|126|2|`lotus-root-green-beans-mandarin-consumption`|green-beans-consumption-expenditure:2024>2025 / lotus-root-consumption-expenditure:2024>2025 / mandarin-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|117|6|`dual-income-reversal`|actual-income-worker-households-per-month:2024>2025 / household-head-income-worker-households-per-month:2024>2025|図・本文・題を最新年へそろえた下書き|
|104|4|`lettuce-consumption-quantity-prefecture-gap`|lettuce-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|100|0|`culture-recreation-expenditure-total-prefecture-gap`|culture-recreation-expenditure-total:2024>2025|図・本文・題を最新年へそろえた下書き|
|78|0|`pachinko-shop-density-per-10k-vs-dependent-population-index`|dependent-population-index:2022>2025|図・本文・題を最新年へそろえた下書き|
|72|3|`psychiatric-hospital-count-prefecture-gap`|psychiatric-hospital-count:2023>2024|図・本文・題を最新年へそろえた下書き|
|69|2|`fried-tofu-consumption-expenditure-prefecture-gap`|fried-tofu-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|61|0|`annual-sales-amount-prefecture-gap`|annual-sales-amount:2022>2023|図・本文・題を最新年へそろえた下書き|
|60|0|`other-japanese-sweets-consumption-expenditure-prefecture-gap`|other-japanese-sweets-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|58|1|`tuna-consumption-quantity-vs-national-medical-expense-per`|tuna-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|50|0|`manufacturing-shipment-amount-vs-manufacturing`|manufacturing-establishment-site-area:2024>2025 / manufacturing-shipment-amount:2023>2024|図・本文・題を最新年へそろえた下書き|
|41|1|`avg-height-high-school-2nd-male-vs-fish-pickled-consumption`|fish-pickled-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|41|1|`public-bath-consumption-expenditure-prefecture-gap`|public-bath-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|35|0|`tuna-medical-expense`|tuna-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|34|5|`cc-estat-08-bar-chart-race`|manufacturing-shipment-amount:2023>2024|図・本文・題を最新年へそろえた下書き|
|34|0|`consumer-price-difference-index-utilities-prefecture-gap`|consumer-price-difference-index-utilities:2024>2025|図・本文・題を最新年へそろえた下書き|
|32|1|`natto-child-weight-correlation`|natto-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|22|0|`food-self-sufficiency-rate-calorie-vs-national-assessment`|food-self-sufficiency-rate-calorie:2021>2024|図・本文・題を最新年へそろえた下書き|
|21|0|`food-self-sufficiency-rate-calorie-vs-passport-issuance`|food-self-sufficiency-rate-calorie:2021>2024|図・本文・題を最新年へそろえた下書き|
|21|0|`manufacturing-industry-added-value-prefecture-gap`|manufacturing-industry-added-value:2023>2024|図・本文・題を最新年へそろえた下書き|
|20|2|`vacant-housing-aging-correlation`|old-population-index:2022>2025|図・本文・題を最新年へそろえた下書き|
|19|0|`marriages-prefecture-gap`|marriages:2023>2024|図・本文・題を最新年へそろえた下書き|
|17|0|`future-burden-ratio-extreme-gap`|future-burden-ratio:2022>2024|図・本文・題を最新年へそろえた下書き|
|16|0|`dental-clinic-count-prefecture-gap`|dental-clinic-count:2023>2024|図・本文・題を最新年へそろえた下書き|
|15|0|`fertility-fiscal-nexus`|fiscal-strength-index-prefecture:2022>2024 / total-fertility-rate:2023>2024|図・本文・題を最新年へそろえた下書き|
|11|0|`vacant-housing-rate-vs-dependent-population-index`|dependent-population-index:2022>2025|図・本文・題を最新年へそろえた下書き|
|3|0|`cc-estat-16-commerce-bubble`|annual-sales-amount:2022>2023|図・本文・題を最新年へそろえた下書き|
|0|0|`fresh-shiitake-consumption-quantity-prefecture-gap`|fresh-shiitake-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|

## 既対応 4 本

|表示|クリック|slug|年|理由|
|---:|---:|---|---|---|
|3239|23|`suicide-rate-aging-nexus`|ratio-65-plus:2024>2025|2026-12-26 より前からある下書き|
|71|5|`purchasing-power-adjusted`|consumer-price-difference-index-overall:2024>2025|2026-12-26 より前からある下書き|
|66|2|`energy-consumption-structure-shift`|consumer-price-difference-index-utilities:2024>2025|2026-12-26 より前からある下書き|
|60|2|`retail-establishments-by-prefecture`|total-population:2021>2025|2026-12-26 より前からある下書き|

## 見送り 25 本

|表示|クリック|slug|年|理由|
|---:|---:|---|---|---|
|8280|32|`bonito-catch-prefecture`|bonito-consumption-quantity:2023>2025|3図とも組み合わせる指標の共通の最新年(2023年)|
|1778|26|`local-government-debt-burden`|future-burden-ratio:2022>2024|歳出比と同じ2022年にそろえた比較。2024年の値は本文に記載済み|
|841|25|`semiconductor-electronics-regional-map`|manufacturing-shipment-amount:2019>2024|工場進出前の2019年を意図して固定|
|651|2|`manufacturing-productivity`|manufacturing-employees:2024>2025|出荷額の最新が2024年で、図はその共通年|
|449|5|`manufacturing-labor-productivity-pref`|manufacturing-employees:2024>2025|出荷額の最新が2024年で、比はその共通年|
|436|5|`welfare-expenses-squeeze`|total-population:2022>2025|財政の指標に合わせた2022年度の固定|
|326|1|`local-tax-regional-gap`|total-population:2022>2025|財政の指標に合わせた2022年度の固定|
|316|12|`road-infrastructure-density`|road-length-per-km2:2020>2023|密度と交通量の散布図は道路交通センサスの2020年が共通年|
|273|4|`fiscal-self-reliance-gap`|fiscal-strength-index-prefecture:2022>2024|散布図は2022年度が共通年|
|213|0|`fertility-rate-prefecture-gap`|total-fertility-rate:2023>2024|順位は2024年、散布図は共通の2023年で固定|
|207|2|`library-museum-cultural-capital`|japanese-population:2020>2024|貸出の最新が2020年で、比較はその年に固定|
|174|3|`household-solo-vs-dualincome`|single-person-household-ratio:2020>2025|共働きの値が2020年国勢調査で最新|
|163|3|`fiscal-health-50years-trend`|fiscal-strength-index-prefecture:2022>2024 / total-population:2022>2025|地方交付税の最新が2022年度|
|148|1|`white-bread-price-up-quantity-up`|white-bread-consumption-quantity:2024>2025|2000〜2024年の固定期間の推移を扱う記事|
|145|6|`safe-driving-5-features`|ratio-65-plus:2024>2025|組み合わせる指標の共通年|
|111|2|`household-income-tokyo-okinawa`|actual-income-worker-households-per-month:2024>2025|収入順位は2025年、散布図は共通の2024年|
|107|0|`agriculture-output-employment-productivity-gap`|agricultural-output:2014>2024|就業の値が2014年で、比はその共通年|
|68|1|`household-structure-daytime-population-gap`|nuclear-family-households-ratio:2020>2025|昼夜間人口比率が2020年国勢調査で最新で、比較は共通の2020年|
|31|0|`engineer-telework-prefecture`|software-engineer-annual-income:2022>2023|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|22|0|`birth-death-gap-decline`|total-fertility-rate:2022>2024|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|17|2|`dual-income-childcare-dilemma`|total-fertility-rate:2022>2024|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|14|0|`employed-people-ratio-primary-vs-per-taxpayer-taxable-income`|per-taxpayer-taxable-income:2020>2024|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|13|1|`international-cooperation-volunteer-map`|foreign-resident-count-per-100k:2005>2020|2006年のボランティア調査に近い年の人口と比べる固定年|
|13|0|`manufacturing-shipment-amount-vs-regional-industry-co2`|manufacturing-shipment-amount:2023>2024|CO2の最新が2023年で、散布図と本文は共通の2023年|
|0|0|`dual-income-household-ratio-vs-persons-on-public-assistance`|persons-on-public-assistance-per-1000:2020>2023|図の年は共通の最新年か固定年(道具の判定 current/pinned)|

## 要確認 121 本

|表示|クリック|slug|年|理由|
|---:|---:|---|---|---|
|98|3|`chinese-noodles-consumption-expenditure-prefecture-gap`|chinese-noodles-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|97|3|`burdock-consumption-quantity-prefecture-gap`|burdock-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|84|1|`price-index-high-low-prefecture`|consumer-price-difference-index-overall:2024>2025|費目別の差の図が自動で取り直せず、片方だけ2025年にすると食い違う|
|81|2|`nursing-care-shortage-2040`|ratio-65-plus:2023>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|79|1|`prefectural-debt-future-burden`|future-burden-ratio:2022>2024 / population-aged-15-64-female:2022>2025 / population-aged-15-64-male:2022>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|78|0|`other-processed-meat-consumption-expenditure-prefecture-gap`|other-processed-meat-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|74|1|`aomori-food-culture`|apple-consumption-expenditure:2024>2025 / cup-noodles-consumption-expenditure:2024>2025 / flounder-consumption-expenditure:2024>2025 / flounder-consumption-quantity:2024>2025 / freshwater-clam-consumption-expenditure:2024>2025 / freshwater-clam-consumption-quantity:2024>2025 / pickled-plum-consumption-expenditure:2024>2025 / pickled-plum-consumption-quantity:2024>2025 / scallop-consumption-expenditure:2024>2025 / scallop-consumption-quantity:2024>2025 / tuna-consumption-expenditure:2024>2025 / tuna-consumption-quantity:2024>2025 / watermelon-consumption-expenditure:2024>2025 / watermelon-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|70|2|`it-establishments-prefecture`|total-population:2020>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|69|1|`unmarried-rate-40years-crisis`|total-fertility-rate:2020>2024 / unmarried-ratio-male-30-34:2020>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|68|2|`school-teacher-annual-income`|elementary-school-teachers:2023>2024 / junior-high-school-teachers:2023>2024|手作業か派生の図があり、年の照合を本文まで行っていない|
|66|1|`clam-consumption-quantity-prefecture-gap`|clam-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|66|0|`pickled-plum-consumption-expenditure-prefecture-gap`|pickled-plum-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|64|0|`cooking-oil-consumption-quantity-prefecture-gap`|cooking-oil-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|64|3|`eyeglasses-consumption-expenditure-prefecture-gap`|eyeglasses-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|63|1|`psychiatric-bed-count-vs-elementary-school-count`|psychiatric-bed-count:2023>2024|未実装。首位か最下位が入れ替わる|
|60|0|`vacant-house-crisis`|ratio-65-plus:2024>2025|空き家率と高齢化率の棒が自動で取り直せず、散布図だけ年が進む|
|59|0|`dried-udon-soba-consumption-expenditure-prefecture-gap`|dried-udon-soba-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|59|4|`other-fresh-fish-consumption-quantity-prefecture-gap`|other-fresh-fish-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|59|0|`tissue-paper-consumption-expenditure-vs-average-weight`|tissue-paper-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|59|3|`umbrella-consumption-quantity-prefecture-gap`|umbrella-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|58|1|`notebooks-paper-consumption-expenditure-prefecture-gap`|notebooks-paper-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|57|2|`cup-noodles-consumption-expenditure-vs-fire-damage`|cup-noodles-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|56|1|`clothing-footwear-expenditure-total-prefecture-gap`|clothing-footwear-expenditure-total:2024>2025|首位争いの相手が東京から広島に替わり、題と章の書き直しが要る|
|53|0|`aging-rate-akita-vs-okinawa`|young-population-index:2022>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|53|0|`cake-consumption-expenditure-prefecture-gap`|cake-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|52|2|`gasoline-expenditure-ranking`|gasoline-consumption-expenditure:2024>2025 / gasoline-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|50|0|`fish-canned-consumption-expenditure-prefecture-gap`|fish-canned-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|46|4|`flood-affected-rivers-prefecture-gap`|flood-affected-rivers:2014>2023|未実装。首位か最下位が入れ替わる|
|46|1|`real-disposable-income-vs-taxpayer-ratio-per-pref-resident`|real-disposable-income:2024>2025|未実装。首位か最下位が入れ替わる|
|45|1|`beef-consumption-quantity-vs-municipal-road-paving-rate`|beef-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|45|0|`pickled-plum-consumption-quantity-prefecture-gap`|pickled-plum-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|43|0|`industrial-water-manufacturing-nexus`|manufacturing-shipment-amount:2023>2024|手作業か派生の図があり、年の照合を本文まで行っていない|
|41|0|`persimmon-consumption-expenditure-prefecture-gap`|persimmon-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|41|1|`soba-udon-dining-consumption-expenditure-prefecture-gap`|soba-udon-dining-consumption-expenditure:2024>2025|埼玉が4位から17位、長野が18位から7位になり、章の書き直しが要る|
|40|0|`fish-catch-vs-consumption-prefecture`|tuna-consumption-expenditure:2023>2025 / yellowtail-consumption-expenditure:2023>2025|未実装。首位か最下位が入れ替わる|
|40|2|`fresh-fruit-consumption-quantity-prefecture-gap`|fresh-fruit-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|39|1|`delivery-fee-consumption-expenditure-prefecture-gap`|delivery-fee-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|39|0|`peach-consumption-expenditure-prefecture-gap`|peach-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|39|4|`vinegar-consumption-quantity-prefecture-gap`|vinegar-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|38|2|`other-vegetable-pickles-consumption-expenditure-prefecture`|other-vegetable-pickles-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|38|1|`pear-consumption-expenditure-prefecture-gap`|pear-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|37|0|`toothpaste-consumption-expenditure-prefecture-gap`|toothpaste-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|36|1|`ketchup-consumption-expenditure-prefecture-gap`|ketchup-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|35|1|`cocoa-consumption-expenditure-prefecture-gap`|cocoa-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|34|3|`avg-savings-rate-worker-households-prefecture-gap`|avg-savings-rate-worker-households:2024>2025|未実装。首位か最下位が入れ替わる|
|33|0|`cpi-change-rate-culture-recreation-prefecture-gap`|cpi-change-rate-culture-recreation:2024>2025|未実装。首位か最下位が入れ替わる|
|33|3|`toothbrush-consumption-expenditure-prefecture-gap`|toothbrush-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|32|1|`other-fresh-fruit-consumption-quantity-prefecture-gap`|other-fresh-fruit-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|31|0|`engel-coefficient-vs-prefectural-income`|engel-coefficient:2021>2025 / information-communication-coefficient:2021>2025|未実装。首位か最下位が入れ替わる|
|30|0|`early-neonatal-deaths-prefecture-gap`|early-neonatal-deaths:2023>2024|未実装。首位か最下位が入れ替わる|
|30|0|`gasoline-consumption-quantity-vs-public-assistance`|gasoline-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|30|1|`washing-machine-consumption-quantity-prefecture-gap`|washing-machine-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|29|1|`game-console-consumption-expenditure-prefecture-gap`|game-console-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|28|0|`other-stationery-consumption-expenditure-prefecture-gap`|other-stationery-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|27|0|`low-cost-low-income-prefectures`|consumer-price-difference-index-overall:2024>2025 / real-disposable-income:2024>2025|散布図と要点の図が自動で取り直せない|
|26|0|`intellectual-crime-tokyo-kagawa-gap`|total-population:2023>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|26|3|`western-food-dining-consumption-expenditure-prefecture-gap`|western-food-dining-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|26|1|`womens-clothing-expenditure-ranking`|mens-clothing-consumption-expenditure:2024>2025 / womens-clothing-consumption-expenditure:2024>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|25|2|`beer-vs-happoshu-shift`|beer-consumption-expenditure:2024>2025 / happoshu-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|25|1|`cpi-change-rate-food-prefecture-gap`|cpi-change-rate-food:2024>2025|未実装。首位か最下位が入れ替わる|
|25|0|`electricity-bill-hike-impact`|consumer-price-difference-index-utilities:2024>2025 / cpi-change-rate-utilities:2024>2025 / utilities-expenditure-ratio-multi-person-households:2024>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|24|3|`fabric-softener-consumption-expenditure-prefecture-gap`|fabric-softener-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|24|1|`taxi-fare-consumption-expenditure-prefecture-gap`|taxi-fare-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|24|0|`tutoring-cost-university-advancement-gap`|high-school-tutoring-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|24|0|`vacuum-cleaner-consumption-quantity-prefecture-gap`|vacuum-cleaner-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|23|1|`flavor-seasoning-consumption-expenditure-prefecture-gap`|flavor-seasoning-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|23|0|`nurse-income-prefecture-gap`|avg-salary-all-prefecture:2023>2024|手作業か派生の図があり、年の照合を本文まで行っていない|
|23|0|`savory-bread-consumption-expenditure-prefecture-gap`|savory-bread-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|22|0|`avg-height-high-school-2nd-male-vs-rice-cracker-consumption`|rice-cracker-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|22|1|`savings-balance-gap`|avg-savings-rate-worker-households:2024>2025 / consumption-expenditure-multi-person-households-per-month:2024>2025 / household-head-income-worker-households-per-month:2024>2025|貯蓄率との相関が0.48から0.26に下がり、考察の書き直しが要る|
|21|0|`general-households-prefecture-gap`|general-households:2020>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|21|0|`cup-noodles-consumption-expenditure-vs-secondary-activity`|cup-noodles-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|19|0|`grilled-eel-consumption-expenditure-prefecture-gap`|grilled-eel-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|17|0|`coffee-drink-consumption-expenditure-prefecture-gap`|coffee-drink-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|17|0|`frozen-food-consumption-expenditure-prefecture-gap`|frozen-food-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|16|0|`accommodation-expenditure-ranking`|accommodation-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|16|0|`game-software-consumption-expenditure-prefecture-gap`|game-software-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|16|0|`inflation-rate-prefecture-gap`|cpi-change-rate-food:2024>2025 / cpi-change-rate-housing:2024>2025 / cpi-change-rate-total:2024>2025 / cpi-change-rate-utilities:2024>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|15|0|`peach-consumption-quantity-vs-disaster-relief-expenses`|peach-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|13|0|`cup-noodles-consumption-expenditure-vs-sports-annual`|cup-noodles-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|12|0|`gunma-food-culture`|black-tea-consumption-expenditure:2024>2025 / black-tea-consumption-quantity:2024>2025 / cucumber-consumption-expenditure:2024>2025 / dressing-consumption-expenditure:2024>2025 / dressing-consumption-quantity:2024>2025 / jam-consumption-expenditure:2024>2025 / jam-consumption-quantity:2024>2025 / leek-consumption-expenditure:2024>2025 / mackerel-consumption-expenditure:2024>2025 / mackerel-consumption-quantity:2024>2025 / miso-consumption-expenditure:2024>2025 / miso-consumption-quantity:2024>2025 / pear-consumption-expenditure:2024>2025 / pear-consumption-quantity:2024>2025 / rice-consumption-expenditure:2024>2025 / rice-consumption-quantity:2024>2025 / strawberry-consumption-expenditure:2024>2025 / strawberry-consumption-quantity:2024>2025 / table-salt-consumption-expenditure:2024>2025 / table-salt-consumption-quantity:2024>2025 / tuna-consumption-expenditure:2024>2025 / tuna-consumption-quantity:2024>2025 / whisky-consumption-expenditure:2024>2025 / whisky-consumption-quantity:2024>2025 / whitebait-consumption-expenditure:2024>2025 / whitebait-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|12|0|`main-road-paving-rate-vs-apple-consumption-quantity`|apple-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|12|1|`psychiatric-bed-count-vs-neighborhood-park-count`|psychiatric-bed-count:2023>2024|未実装。首位か最下位が入れ替わる|
|11|0|`bread-consumption-expenditure-vs-site-area-per-dwelling`|bread-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|11|0|`information-communication-coefficient-ranking`|information-communication-coefficient:2024>2025 / information-communication-expenditure:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|11|0|`pneumonia-death-rate-prefecture-gap`|pneumonia-death-rate:2023>2024|未実装。首位か最下位が入れ替わる|
|10|0|`bread-consumption-expenditure-vs-high-school-advancement`|bread-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|10|1|`mens-clothing-consumption-expenditure-prefecture-gap`|mens-clothing-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|9|1|`childrens-clothes-consumption-expenditure-prefecture-gap`|childrens-clothes-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|9|0|`cut-flowers-consumption-expenditure-prefecture-gap`|cut-flowers-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|9|0|`ict-digital-divide-composite-analysis`|transport-communication-expenditure-ratio-multi-person-households:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|9|0|`lipstick-consumption-expenditure-prefecture-gap`|lipstick-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|8|0|`flood-damage-public-infrastructure-prefecture-gap`|flood-damage-public-infrastructure:2014>2023|未実装。首位か最下位が入れ替わる|
|8|0|`income-quintile-education`|high-school-tutoring-consumption-expenditure:2024>2025|所得階層の3図が自動で取り直せず、散布図の年だけを進めない判断が要る|
|8|0|`psychiatric-bed-count-vs-standard-fiscal-demand-municipality`|psychiatric-bed-count:2023>2024|未実装。首位か最下位が入れ替わる|
|8|0|`shumai-consumption-expenditure-vs-main-household-ratio-main`|shumai-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|4|0|`cc-estat-07-birthrate-line`|total-fertility-rate:2023>2024|未実装。首位と最下位は同じ。派生の図が混じる|
|4|0|`real-disposable-income-vs-per-capita-social-welfare`|real-disposable-income:2024>2025|未実装。首位か最下位が入れ替わる|
|3|0|`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`|beef-consumption-quantity:2024>2025 / unmarried-ratio-male-45-49:2020>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|3|0|`bread-consumption-expenditure-vs-final-education-university`|bread-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|3|0|`regular-cash-salary-male-prefecture-gap`|regular-cash-salary-male:2023>2024|未実装。首位か最下位が入れ替わる|
|2|0|`consumption-expenditure-multi-person-households-per-month`|consumption-expenditure-multi-person-households-per-month:2024>2025|未実装。首位か最下位が入れ替わる|
|1|0|`female-scheduled-earnings-prefecture-gap`|female-scheduled-earnings:2022>2023|未実装。首位か最下位が入れ替わる|
|1|1|`real-disposable-income-reversal`|consumer-price-difference-index-overall:2024>2025 / disposable-income-after-rent:2024>2025 / disposable-income-worker-households:2024>2025 / real-disposable-income:2024>2025|未実装。首位か最下位が入れ替わる|
|0|0|`household-survey-capital-city-vs-prefecture`|consumption-expenditure-multi-person-households-kakei:2014>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|0|0|`gini-coefficient-disposable-income-prefecture-gap`|gini-coefficient-disposable-income:2019>2024|未実装。首位か最下位が入れ替わる|
|0|0|`local-production-local-consumption-meat`|beef-consumption-quantity:2020>2025 / chicken-consumption-quantity:2020>2025 / pork-consumption-expenditure:2020>2025 / pork-consumption-quantity:2020>2025 / total-population:2020>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|0|0|`sex-ratio-age-20-39-vs-unmarried-ratio-male-30-34`|unmarried-ratio-male-30-34:2020>2025|未実装。首位か最下位が入れ替わる|
|0|0|`local-allocation-tax-total-per-capita-ratio`|total-population:2022>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|0|0|`same-size-cities-expenditure-mix`|total-population:2022>2025|手作業か派生の図があり、年の照合を本文まで行っていない|
|0|0|`school-education-cost-per-pupil-elementary-vs-academic`|academic-achievement-test-average-rate:2022>2025|未実装。首位か最下位が入れ替わる|
|0|0|`laspeyres-index-prefecture-vs-male-scheduled-earnings`|laspeyres-index-prefecture:2023>2025|未実装。首位か最下位が入れ替わる|
|0|0|`manufacturing-shipment-vs-per-establishment-cities`|manufacturing-establishments:2023>2025 / manufacturing-shipment-amount:2023>2024|手作業か派生の図があり、年の照合を本文まで行っていない|
|0|0|`telework-rate-vs-moving-in-excess-rate`|moving-in-excess-rate:2022>2024|未実装。首位か最下位が入れ替わる|
|0|0|`blanket-consumption-expenditure-prefecture-gap`|blanket-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|
|0|0|`cc-estat-10-wage-box-plot`|regular-cash-salary-male:2023>2024|未実装。首位か最下位が入れ替わる|
|0|0|`cpi-change-regional-pattern`|cpi-change-rate-total:2024>2025|未実装。首位か最下位が入れ替わる。派生の図が混じる|
|0|0|`infant-deaths-prefecture-gap`|infant-deaths:2023>2024|未実装。首位か最下位が入れ替わる|
|0|0|`sewerage-water-supply-gap`|water-supply-population-ratio-2012on:2022>2023|下水道は2021年が最新で、推移の図が手作業|
|0|0|`table-salt-consumption-quantity-prefecture-gap`|table-salt-consumption-quantity:2024>2025|未実装。首位か最下位が入れ替わる|
|0|0|`toilet-paper-consumption-expenditure-prefecture-gap`|toilet-paper-consumption-expenditure:2024>2025|未実装。首位か最下位が入れ替わる|

## 直しながら見つけた食い違い

- 年を取り直す道具は、R2 の単位が千円から円へ変わっても図の単位の表示を残す。`dual-income-reversal` は万円の桁の図が8億円の桁になる状態だったので、値を千円へ直した。
- 公開中の本文の誤り: 沖縄の持家率の最下位の年数、福井の首位の年、秋田の空き家率の順位、製造業付加価値の上位3県の隣接。下書きで直した。
- `tuna-medical-expense` と `tuna-consumption-quantity-vs-national-medical-expense-per` は同じ2指標を扱う。統合の候補。
