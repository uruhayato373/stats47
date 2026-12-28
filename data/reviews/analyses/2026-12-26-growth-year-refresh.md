---
title: 図の年が古い公開記事 185 本は、どれを直し、どれを直さないか
date: 2026-12-26
domain: content
author: Claude
tasks: [GROWTH-QUEUE-01]
---

# 図の年が古い公開記事の判定

更新 113、既対応 4、見送り 64、要確認 4 の計 185。更新はこの枝の下書き (`published: false`) で、公開していない。効果は測っていない。

## 条件と読み方

- 対象: 2026-12-26 に作り直した `data/blog/stale-data-years.json` の 185 本。[残り対象の照合](2026-12-26-growth-queue.md) の工程 A2。
- 表示とクリックは `data/gsc/snapshots/2026-W51/pages.csv` の28日。表示は見出しへの直リンクを合算し、クリックはページの URL を数えた。
- 年は「指標: 図の年>最新の年」。更新した本でも、2つの指標を組む図は指標ごとの最新年か共通の年を使い、図と本文に年を書いた。
- 表示100以上は 29 本で、更新 11、既対応 1、見送り 17、要確認 0。
- 見送りの「2指標を組む記事」は、`BLOG-GROWTH-2026-01` の「共通の最新年で判定する」に従った。見出しの指標の順位の図には、より新しい年がある本が含まれる。更新する場合の余地として残る。
- 更新した下書きは blog-critic のレビューを通していない (`review.md` が無い)。公開の前に必要。書き直した本の一部は、元の本文より大幅に短い。
- 要確認の理由: 原データの値が不整合 1本、原データの欠け 1本、原データを照合できない 1本、原データが手元に無い 1本。

## 更新 113 本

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
|98|3|`chinese-noodles-consumption-expenditure-prefecture-gap`|chinese-noodles-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|97|3|`burdock-consumption-quantity-prefecture-gap`|burdock-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|84|1|`price-index-high-low-prefecture`|consumer-price-difference-index-overall:2024>2025|図・本文・題を最新年へそろえた下書き|
|78|0|`pachinko-shop-density-per-10k-vs-dependent-population-index`|dependent-population-index:2022>2025|図・本文・題を最新年へそろえた下書き|
|78|0|`other-processed-meat-consumption-expenditure-prefecture-gap`|other-processed-meat-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|74|1|`aomori-food-culture`|apple-consumption-expenditure:2024>2025 / cup-noodles-consumption-expenditure:2024>2025 / flounder-consumption-expenditure:2024>2025 / flounder-consumption-quantity:2024>2025 / freshwater-clam-consumption-expenditure:2024>2025 / freshwater-clam-consumption-quantity:2024>2025 / pickled-plum-consumption-expenditure:2024>2025 / pickled-plum-consumption-quantity:2024>2025 / scallop-consumption-expenditure:2024>2025 / scallop-consumption-quantity:2024>2025 / tuna-consumption-expenditure:2024>2025 / tuna-consumption-quantity:2024>2025 / watermelon-consumption-expenditure:2024>2025 / watermelon-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|72|3|`psychiatric-hospital-count-prefecture-gap`|psychiatric-hospital-count:2023>2024|図・本文・題を最新年へそろえた下書き|
|69|2|`fried-tofu-consumption-expenditure-prefecture-gap`|fried-tofu-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|66|0|`pickled-plum-consumption-expenditure-prefecture-gap`|pickled-plum-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|64|0|`cooking-oil-consumption-quantity-prefecture-gap`|cooking-oil-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|64|3|`eyeglasses-consumption-expenditure-prefecture-gap`|eyeglasses-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|63|1|`psychiatric-bed-count-vs-elementary-school-count`|psychiatric-bed-count:2023>2024|図・本文・題を最新年へそろえた下書き|
|61|0|`annual-sales-amount-prefecture-gap`|annual-sales-amount:2022>2023|図・本文・題を最新年へそろえた下書き|
|60|0|`other-japanese-sweets-consumption-expenditure-prefecture-gap`|other-japanese-sweets-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|60|0|`vacant-house-crisis`|ratio-65-plus:2024>2025|図・本文・題を最新年へそろえた下書き|
|59|0|`dried-udon-soba-consumption-expenditure-prefecture-gap`|dried-udon-soba-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|59|4|`other-fresh-fish-consumption-quantity-prefecture-gap`|other-fresh-fish-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|59|3|`umbrella-consumption-quantity-prefecture-gap`|umbrella-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|58|1|`notebooks-paper-consumption-expenditure-prefecture-gap`|notebooks-paper-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|58|1|`tuna-consumption-quantity-vs-national-medical-expense-per`|tuna-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|56|1|`clothing-footwear-expenditure-total-prefecture-gap`|clothing-footwear-expenditure-total:2024>2025|図・本文・題を最新年へそろえた下書き|
|53|0|`cake-consumption-expenditure-prefecture-gap`|cake-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|52|2|`gasoline-expenditure-ranking`|gasoline-consumption-expenditure:2024>2025 / gasoline-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|50|0|`fish-canned-consumption-expenditure-prefecture-gap`|fish-canned-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|50|0|`manufacturing-shipment-amount-vs-manufacturing`|manufacturing-establishment-site-area:2024>2025 / manufacturing-shipment-amount:2023>2024|図・本文・題を最新年へそろえた下書き|
|46|4|`flood-affected-rivers-prefecture-gap`|flood-affected-rivers:2014>2023|図・本文・題を最新年へそろえた下書き|
|45|0|`pickled-plum-consumption-quantity-prefecture-gap`|pickled-plum-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|41|1|`avg-height-high-school-2nd-male-vs-fish-pickled-consumption`|fish-pickled-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|41|0|`persimmon-consumption-expenditure-prefecture-gap`|persimmon-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|41|1|`public-bath-consumption-expenditure-prefecture-gap`|public-bath-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|41|1|`soba-udon-dining-consumption-expenditure-prefecture-gap`|soba-udon-dining-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|40|2|`fresh-fruit-consumption-quantity-prefecture-gap`|fresh-fruit-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|39|1|`delivery-fee-consumption-expenditure-prefecture-gap`|delivery-fee-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|39|0|`peach-consumption-expenditure-prefecture-gap`|peach-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|39|4|`vinegar-consumption-quantity-prefecture-gap`|vinegar-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|38|2|`other-vegetable-pickles-consumption-expenditure-prefecture`|other-vegetable-pickles-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|38|1|`pear-consumption-expenditure-prefecture-gap`|pear-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|37|0|`toothpaste-consumption-expenditure-prefecture-gap`|toothpaste-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|36|1|`ketchup-consumption-expenditure-prefecture-gap`|ketchup-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|35|1|`cocoa-consumption-expenditure-prefecture-gap`|cocoa-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|35|0|`tuna-medical-expense`|tuna-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|34|3|`avg-savings-rate-worker-households-prefecture-gap`|avg-savings-rate-worker-households:2024>2025|図・本文・題を最新年へそろえた下書き|
|34|5|`cc-estat-08-bar-chart-race`|manufacturing-shipment-amount:2023>2024|図・本文・題を最新年へそろえた下書き|
|34|0|`consumer-price-difference-index-utilities-prefecture-gap`|consumer-price-difference-index-utilities:2024>2025|図・本文・題を最新年へそろえた下書き|
|33|0|`cpi-change-rate-culture-recreation-prefecture-gap`|cpi-change-rate-culture-recreation:2024>2025|図・本文・題を最新年へそろえた下書き|
|33|3|`toothbrush-consumption-expenditure-prefecture-gap`|toothbrush-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|32|1|`natto-child-weight-correlation`|natto-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|32|1|`other-fresh-fruit-consumption-quantity-prefecture-gap`|other-fresh-fruit-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|30|1|`washing-machine-consumption-quantity-prefecture-gap`|washing-machine-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|29|1|`game-console-consumption-expenditure-prefecture-gap`|game-console-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|28|0|`other-stationery-consumption-expenditure-prefecture-gap`|other-stationery-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|27|0|`low-cost-low-income-prefectures`|consumer-price-difference-index-overall:2024>2025 / real-disposable-income:2024>2025|図・本文・題を最新年へそろえた下書き|
|26|3|`western-food-dining-consumption-expenditure-prefecture-gap`|western-food-dining-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|26|1|`womens-clothing-expenditure-ranking`|mens-clothing-consumption-expenditure:2024>2025 / womens-clothing-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|25|2|`beer-vs-happoshu-shift`|beer-consumption-expenditure:2024>2025 / happoshu-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|25|1|`cpi-change-rate-food-prefecture-gap`|cpi-change-rate-food:2024>2025|図・本文・題を最新年へそろえた下書き|
|25|0|`electricity-bill-hike-impact`|consumer-price-difference-index-utilities:2024>2025 / cpi-change-rate-utilities:2024>2025 / utilities-expenditure-ratio-multi-person-households:2024>2025|図・本文・題を最新年へそろえた下書き|
|24|3|`fabric-softener-consumption-expenditure-prefecture-gap`|fabric-softener-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|24|1|`taxi-fare-consumption-expenditure-prefecture-gap`|taxi-fare-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|24|0|`tutoring-cost-university-advancement-gap`|high-school-tutoring-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|24|0|`vacuum-cleaner-consumption-quantity-prefecture-gap`|vacuum-cleaner-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|23|1|`flavor-seasoning-consumption-expenditure-prefecture-gap`|flavor-seasoning-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|23|0|`savory-bread-consumption-expenditure-prefecture-gap`|savory-bread-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|22|0|`food-self-sufficiency-rate-calorie-vs-national-assessment`|food-self-sufficiency-rate-calorie:2021>2024|図・本文・題を最新年へそろえた下書き|
|22|1|`savings-balance-gap`|avg-savings-rate-worker-households:2024>2025 / consumption-expenditure-multi-person-households-per-month:2024>2025 / household-head-income-worker-households-per-month:2024>2025|図・本文・題を最新年へそろえた下書き|
|21|0|`general-households-prefecture-gap`|general-households:2020>2025|図・本文・題を最新年へそろえた下書き|
|21|0|`food-self-sufficiency-rate-calorie-vs-passport-issuance`|food-self-sufficiency-rate-calorie:2021>2024|図・本文・題を最新年へそろえた下書き|
|21|0|`manufacturing-industry-added-value-prefecture-gap`|manufacturing-industry-added-value:2023>2024|図・本文・題を最新年へそろえた下書き|
|20|2|`vacant-housing-aging-correlation`|old-population-index:2022>2025|図・本文・題を最新年へそろえた下書き|
|19|0|`grilled-eel-consumption-expenditure-prefecture-gap`|grilled-eel-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|19|0|`marriages-prefecture-gap`|marriages:2023>2024|図・本文・題を最新年へそろえた下書き|
|17|0|`future-burden-ratio-extreme-gap`|future-burden-ratio:2022>2024|図・本文・題を最新年へそろえた下書き|
|17|0|`coffee-drink-consumption-expenditure-prefecture-gap`|coffee-drink-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|17|0|`frozen-food-consumption-expenditure-prefecture-gap`|frozen-food-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|16|0|`accommodation-expenditure-ranking`|accommodation-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|16|0|`dental-clinic-count-prefecture-gap`|dental-clinic-count:2023>2024|図・本文・題を最新年へそろえた下書き|
|16|0|`game-software-consumption-expenditure-prefecture-gap`|game-software-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|16|0|`inflation-rate-prefecture-gap`|cpi-change-rate-food:2024>2025 / cpi-change-rate-housing:2024>2025 / cpi-change-rate-total:2024>2025 / cpi-change-rate-utilities:2024>2025|図・本文・題を最新年へそろえた下書き|
|15|0|`fertility-fiscal-nexus`|fiscal-strength-index-prefecture:2022>2024 / total-fertility-rate:2023>2024|図・本文・題を最新年へそろえた下書き|
|12|0|`gunma-food-culture`|black-tea-consumption-expenditure:2024>2025 / black-tea-consumption-quantity:2024>2025 / cucumber-consumption-expenditure:2024>2025 / dressing-consumption-expenditure:2024>2025 / dressing-consumption-quantity:2024>2025 / jam-consumption-expenditure:2024>2025 / jam-consumption-quantity:2024>2025 / leek-consumption-expenditure:2024>2025 / mackerel-consumption-expenditure:2024>2025 / mackerel-consumption-quantity:2024>2025 / miso-consumption-expenditure:2024>2025 / miso-consumption-quantity:2024>2025 / pear-consumption-expenditure:2024>2025 / pear-consumption-quantity:2024>2025 / rice-consumption-expenditure:2024>2025 / rice-consumption-quantity:2024>2025 / strawberry-consumption-expenditure:2024>2025 / strawberry-consumption-quantity:2024>2025 / table-salt-consumption-expenditure:2024>2025 / table-salt-consumption-quantity:2024>2025 / tuna-consumption-expenditure:2024>2025 / tuna-consumption-quantity:2024>2025 / whisky-consumption-expenditure:2024>2025 / whisky-consumption-quantity:2024>2025 / whitebait-consumption-expenditure:2024>2025 / whitebait-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|11|0|`vacant-housing-rate-vs-dependent-population-index`|dependent-population-index:2022>2025|図・本文・題を最新年へそろえた下書き|
|11|0|`information-communication-coefficient-ranking`|information-communication-coefficient:2024>2025 / information-communication-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|11|0|`pneumonia-death-rate-prefecture-gap`|pneumonia-death-rate:2023>2024|図・本文・題を最新年へそろえた下書き|
|10|1|`mens-clothing-consumption-expenditure-prefecture-gap`|mens-clothing-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|9|1|`childrens-clothes-consumption-expenditure-prefecture-gap`|childrens-clothes-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|9|0|`cut-flowers-consumption-expenditure-prefecture-gap`|cut-flowers-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|9|0|`ict-digital-divide-composite-analysis`|transport-communication-expenditure-ratio-multi-person-households:2024>2025|図・本文・題を最新年へそろえた下書き|
|9|0|`lipstick-consumption-expenditure-prefecture-gap`|lipstick-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|8|0|`flood-damage-public-infrastructure-prefecture-gap`|flood-damage-public-infrastructure:2014>2023|図・本文・題を最新年へそろえた下書き|
|3|0|`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`|beef-consumption-quantity:2024>2025 / unmarried-ratio-male-45-49:2020>2025|図・本文・題を最新年へそろえた下書き|
|3|0|`cc-estat-16-commerce-bubble`|annual-sales-amount:2022>2023|図・本文・題を最新年へそろえた下書き|
|3|0|`regular-cash-salary-male-prefecture-gap`|regular-cash-salary-male:2023>2024|図・本文・題を最新年へそろえた下書き|
|1|0|`female-scheduled-earnings-prefecture-gap`|female-scheduled-earnings:2022>2023|図・本文・題を最新年へそろえた下書き|
|1|1|`real-disposable-income-reversal`|consumer-price-difference-index-overall:2024>2025 / disposable-income-after-rent:2024>2025 / disposable-income-worker-households:2024>2025 / real-disposable-income:2024>2025|図・本文・題を最新年へそろえた下書き|
|0|0|`gini-coefficient-disposable-income-prefecture-gap`|gini-coefficient-disposable-income:2019>2024|図・本文・題を最新年へそろえた下書き|
|0|0|`blanket-consumption-expenditure-prefecture-gap`|blanket-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|
|0|0|`cc-estat-10-wage-box-plot`|regular-cash-salary-male:2023>2024|図・本文・題を最新年へそろえた下書き|
|0|0|`cpi-change-regional-pattern`|cpi-change-rate-total:2024>2025|図・本文・題を最新年へそろえた下書き|
|0|0|`fresh-shiitake-consumption-quantity-prefecture-gap`|fresh-shiitake-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|0|0|`infant-deaths-prefecture-gap`|infant-deaths:2023>2024|図・本文・題を最新年へそろえた下書き|
|0|0|`table-salt-consumption-quantity-prefecture-gap`|table-salt-consumption-quantity:2024>2025|図・本文・題を最新年へそろえた下書き|
|0|0|`toilet-paper-consumption-expenditure-prefecture-gap`|toilet-paper-consumption-expenditure:2024>2025|図・本文・題を最新年へそろえた下書き|

## 既対応 4 本

|表示|クリック|slug|年|理由|
|---:|---:|---|---|---|
|3239|23|`suicide-rate-aging-nexus`|ratio-65-plus:2024>2025|2026-12-26 より前からある下書き|
|71|5|`purchasing-power-adjusted`|consumer-price-difference-index-overall:2024>2025|2026-12-26 より前からある下書き|
|66|2|`energy-consumption-structure-shift`|consumer-price-difference-index-utilities:2024>2025|2026-12-26 より前からある下書き|
|60|2|`retail-establishments-by-prefecture`|total-population:2021>2025|2026-12-26 より前からある下書き|

## 見送り 64 本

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
|81|2|`nursing-care-shortage-2040`|ratio-65-plus:2023>2025|組み合わせる値の共通の最新年が2023年|
|79|1|`prefectural-debt-future-burden`|future-burden-ratio:2022>2024 / population-aged-15-64-female:2022>2025 / population-aged-15-64-male:2022>2025|将来負担比率の組み合わせは地方債の2022年が共通年|
|70|2|`it-establishments-prefecture`|total-population:2020>2025|事業所は2021年の経済センサス、人口は2020年の国勢調査で固定|
|69|1|`unmarried-rate-40years-crisis`|total-fertility-rate:2020>2024 / unmarried-ratio-male-30-34:2020>2025|未婚率は2025年まで反映済み。出生率との散布図は共通年|
|68|1|`household-structure-daytime-population-gap`|nuclear-family-households-ratio:2020>2025|昼夜間人口比率が2020年国勢調査で最新で、比較は共通の2020年|
|68|2|`school-teacher-annual-income`|elementary-school-teachers:2023>2024 / junior-high-school-teachers:2023>2024|年収の最新が2023年度で、教員数はその年にそろえた|
|59|0|`tissue-paper-consumption-expenditure-vs-average-weight`|tissue-paper-consumption-expenditure:2024>2025|2指標を組む記事。平均体重の最新年が2023年で、共通の最新年は進まない|
|57|2|`cup-noodles-consumption-expenditure-vs-fire-damage`|cup-noodles-consumption-expenditure:2024>2025|2指標を組む記事。火災の死傷者の最新年が2023年で、共通の最新年は進まない|
|53|0|`aging-rate-akita-vs-okinawa`|young-population-index:2022>2025|老年化指数の最新が2022年。2025年の年少指数は本文に記載済み|
|46|1|`real-disposable-income-vs-taxpayer-ratio-per-pref-resident`|real-disposable-income:2024>2025|2指標を組む記事。納税義務者の割合の最新年が2024年で、共通の最新年は進まない|
|45|1|`beef-consumption-quantity-vs-municipal-road-paving-rate`|beef-consumption-quantity:2024>2025|2指標を組む記事。市町村道の舗装率の最新年が2023年で、共通の最新年は進まない|
|43|0|`industrial-water-manufacturing-nexus`|manufacturing-shipment-amount:2023>2024|工業用水の最新が2015年で、比はその共通年|
|40|0|`fish-catch-vs-consumption-prefecture`|tuna-consumption-expenditure:2023>2025 / yellowtail-consumption-expenditure:2023>2025|2指標を組む記事。漁獲量の最新年が2023年で、共通の最新年は進まない|
|31|0|`engel-coefficient-vs-prefectural-income`|engel-coefficient:2021>2025 / information-communication-coefficient:2021>2025|2指標を組む記事。1人当たり県民所得の最新年が2021年で、共通の最新年は進まない|
|31|0|`engineer-telework-prefecture`|software-engineer-annual-income:2022>2023|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|30|0|`gasoline-consumption-quantity-vs-public-assistance`|gasoline-consumption-quantity:2024>2025|2指標を組む記事。教育扶助の受給者の最新年が2023年で、共通の最新年は進まない|
|26|0|`intellectual-crime-tokyo-kagawa-gap`|total-population:2023>2025|犯罪の認知件数の最新が2023年で、人口あたりはその年|
|23|0|`nurse-income-prefecture-gap`|avg-salary-all-prefecture:2023>2024|看護師の年収の最新が2023年|
|22|0|`birth-death-gap-decline`|total-fertility-rate:2022>2024|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|22|0|`avg-height-high-school-2nd-male-vs-rice-cracker-consumption`|rice-cracker-consumption-expenditure:2024>2025|2指標を組む記事。高校生の身長の最新年が2023年で、共通の最新年は進まない|
|21|0|`cup-noodles-consumption-expenditure-vs-secondary-activity`|cup-noodles-consumption-expenditure:2024>2025|2指標を組む記事。生活時間の最新年が2021年で、共通の最新年は進まない|
|17|2|`dual-income-childcare-dilemma`|total-fertility-rate:2022>2024|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|15|0|`peach-consumption-quantity-vs-disaster-relief-expenses`|peach-consumption-quantity:2024>2025|2指標を組む記事。災害救助費の最新年が2022年で、共通の最新年は進まない|
|14|0|`employed-people-ratio-primary-vs-per-taxpayer-taxable-income`|per-taxpayer-taxable-income:2020>2024|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|13|1|`international-cooperation-volunteer-map`|foreign-resident-count-per-100k:2005>2020|2006年のボランティア調査に近い年の人口と比べる固定年|
|13|0|`cup-noodles-consumption-expenditure-vs-sports-annual`|cup-noodles-consumption-expenditure:2024>2025|2指標を組む記事。スポーツの行動者率の最新年が2021年で、共通の最新年は進まない|
|13|0|`manufacturing-shipment-amount-vs-regional-industry-co2`|manufacturing-shipment-amount:2023>2024|CO2の最新が2023年で、散布図と本文は共通の2023年|
|12|0|`main-road-paving-rate-vs-apple-consumption-quantity`|apple-consumption-quantity:2024>2025|2指標を組む記事。主要道路の舗装率の最新年が2023年で、共通の最新年は進まない|
|12|1|`psychiatric-bed-count-vs-neighborhood-park-count`|psychiatric-bed-count:2023>2024|2指標を組む記事。近隣公園の数の最新年が2023年で、共通の最新年は進まない|
|11|0|`bread-consumption-expenditure-vs-site-area-per-dwelling`|bread-consumption-expenditure:2024>2025|2指標を組む記事。住宅の敷地面積の最新年が2023年で、共通の最新年は進まない|
|10|0|`bread-consumption-expenditure-vs-high-school-advancement`|bread-consumption-expenditure:2024>2025|2指標を組む記事。高校の進学率の最新年が2023年で、共通の最新年は進まない|
|8|0|`psychiatric-bed-count-vs-standard-fiscal-demand-municipality`|psychiatric-bed-count:2023>2024|2指標を組む記事。基準財政需要額の最新年が2022年で、共通の最新年は進まない|
|8|0|`shumai-consumption-expenditure-vs-main-household-ratio-main`|shumai-consumption-expenditure:2024>2025|2指標を組む記事。通勤時間の構成の最新年が2023年で、共通の最新年は進まない|
|4|0|`real-disposable-income-vs-per-capita-social-welfare`|real-disposable-income:2024>2025|2指標を組む記事。社会福祉費の最新年が2022年で、共通の最新年は進まない|
|3|0|`bread-consumption-expenditure-vs-final-education-university`|bread-consumption-expenditure:2024>2025|2指標を組む記事。最終学歴の最新年が2020年で、共通の最新年は進まない|
|2|0|`consumption-expenditure-multi-person-households-per-month`|consumption-expenditure-multi-person-households-per-month:2024>2025|2指標を組む記事。社会福祉費の最新年が2022年で、共通の最新年は進まない|
|0|0|`household-survey-capital-city-vs-prefecture`|consumption-expenditure-multi-person-households-kakei:2014>2025|2014年どうしの比較を扱う記事|
|0|0|`local-production-local-consumption-meat`|beef-consumption-quantity:2020>2025 / chicken-consumption-quantity:2020>2025 / pork-consumption-expenditure:2020>2025 / pork-consumption-quantity:2020>2025 / total-population:2020>2025|2020年基準の構成比と2007〜2025年の推移を扱う記事|
|0|0|`sex-ratio-age-20-39-vs-unmarried-ratio-male-30-34`|unmarried-ratio-male-30-34:2020>2025|2指標を組む記事。人口の性比の最新年が2020年で、共通の最新年は進まない|
|0|0|`dual-income-household-ratio-vs-persons-on-public-assistance`|persons-on-public-assistance-per-1000:2020>2023|図の年は共通の最新年か固定年(道具の判定 current/pinned)|
|0|0|`local-allocation-tax-total-per-capita-ratio`|total-population:2022>2025|地方交付税の最新が2022年度|
|0|0|`same-size-cities-expenditure-mix`|total-population:2022>2025|市の値の最新が2022年度|
|0|0|`school-education-cost-per-pupil-elementary-vs-academic`|academic-achievement-test-average-rate:2022>2025|2指標を組む記事。学校教育費の最新年が2022年で、共通の最新年は進まない|
|0|0|`laspeyres-index-prefecture-vs-male-scheduled-earnings`|laspeyres-index-prefecture:2023>2025|2指標を組む記事。所定内給与額の最新年が2023年で、共通の最新年は進まない|
|0|0|`manufacturing-shipment-vs-per-establishment-cities`|manufacturing-establishments:2023>2025 / manufacturing-shipment-amount:2023>2024|市の値の最新が2023年|
|0|0|`telework-rate-vs-moving-in-excess-rate`|moving-in-excess-rate:2022>2024|2指標を組む記事。テレワーク実施率の最新年が2022年で、共通の最新年は進まない|
|0|0|`sewerage-water-supply-gap`|water-supply-population-ratio-2012on:2022>2023|2指標を組む記事。下水道普及率の最新年が2021年で、共通の最新年は進まない|

## 要確認 4 本

|表示|クリック|slug|年|理由|
|---:|---:|---|---|---|
|66|1|`clam-consumption-quantity-prefecture-gap`|clam-consumption-quantity:2024>2025|2025年の兵庫県が支出223円に対し数量0g。家計調査の原表で神戸市の購入数量を確かめられれば進められる|
|30|0|`early-neonatal-deaths-prefecture-gap`|early-neonatal-deaths:2023>2024|2024年が46件で秋田県が無い。人口動態統計の原表で0人か欠測かが分かれば進められる|
|8|0|`income-quintile-education`|high-school-tutoring-consumption-expenditure:2024>2025|年間収入五分位階級別の2025年の塾代がR2に無い。家計調査の五分位別の表を取得できれば進められる|
|4|0|`cc-estat-07-birthrate-line`|total-fertility-rate:2023>2024|e-Statの統計表0003411595の値をAPIキーのある環境で照合できれば進められる(品質検査がSTATS_TABLE_UNVERIFIED)|

## 首位か最下位が入れ替わった更新記事 81 本

原データ (R2) の指標ごとに、図の元の年と最新の年の首位と最下位を比べた。図が抜き出す区分や計算値の順位とは違う場合がある。

|slug|指標|年|首位 旧|首位 新|最下位 旧|最下位 新|
|---|---|---|---|---|---|---|
|`household-spending-prefecture-gap`|被服及び履物費割合|2024→2025|愛知県|埼玉県・京都府・広島県|福井県・島根県|青森県|
|`household-spending-prefecture-gap`|消費支出|2024→2025|埼玉県|愛知県|沖縄県|沖縄県|
|`household-spending-prefecture-gap`|教養娯楽費割合|2024→2025|東京都|埼玉県|長崎県|沖縄県|
|`household-spending-prefecture-gap`|食料費割合|2024→2025|兵庫県|大阪府|栃木県|愛知県|
|`flood-damage-total-prefecture-gap`|水害被害額合計|2014→2023|広島県|秋田県|鳥取県|香川県|
|`real-income-taxpayer`|可処分所得|2024→2025|埼玉県|埼玉県|沖縄県|兵庫県|
|`communication-cost-burden`|交通・通信費割合|2024→2025|群馬県|鳥取県|大阪府|兵庫県|
|`home-ownership-rate-ranking`|持家率|2024→2025|福井県|三重県|沖縄県|沖縄県|
|`lotus-root-green-beans-mandarin-consumption`|さやまめ消費支出額|2024→2025|新潟県|新潟県|佐賀県|宮崎県|
|`lotus-root-green-beans-mandarin-consumption`|みかん消費支出額|2024→2025|和歌山県|栃木県|高知県|熊本県|
|`dual-income-reversal`|実収入|2024→2025|東京都|埼玉県|沖縄県|沖縄県|
|`dual-income-reversal`|世帯主収入|2024→2025|埼玉県|東京都|沖縄県|沖縄県|
|`lettuce-consumption-quantity-prefecture-gap`|レタス消費量|2024→2025|千葉県|神奈川県|福井県|福井県|
|`chinese-noodles-consumption-expenditure-prefecture-gap`|中華麺消費支出額|2024→2025|岩手県|秋田県|大分県|高知県|
|`burdock-consumption-quantity-prefecture-gap`|ごぼう消費量|2024→2025|秋田県|山形県|沖縄県|徳島県|
|`other-processed-meat-consumption-expenditure-prefecture-gap`|他の加工肉消費支出額|2024→2025|沖縄県|沖縄県|奈良県|高知県|
|`aomori-food-culture`|りんご消費支出額|2024→2025|岩手県|岩手県|大分県|岡山県|
|`aomori-food-culture`|カップ麺消費支出額|2024→2025|青森県|青森県|京都府|東京都|
|`aomori-food-culture`|かれい消費量|2024→2025|鳥取県|鳥取県|沖縄県|鹿児島県|
|`aomori-food-culture`|しじみ消費量|2024→2025|島根県|島根県|三重県|香川県・沖縄県|
|`aomori-food-culture`|梅干し消費支出額|2024→2025|和歌山県|和歌山県|高知県|静岡県|
|`aomori-food-culture`|梅干し消費量|2024→2025|和歌山県|北海道|高知県|静岡県・大分県|
|`aomori-food-culture`|ほたて貝消費支出額|2024→2025|青森県|青森県|宮崎県|沖縄県|
|`aomori-food-culture`|ほたて貝消費量|2024→2025|青森県|青森県|宮崎県|佐賀県|
|`aomori-food-culture`|まぐろ消費支出額|2024→2025|静岡県|静岡県|大分県|長崎県|
|`aomori-food-culture`|すいか消費支出額|2024→2025|長野県|新潟県|山梨県|和歌山県|
|`aomori-food-culture`|すいか消費量|2024→2025|熊本県|奈良県|岩手県|沖縄県|
|`pickled-plum-consumption-expenditure-prefecture-gap`|梅干し消費支出額|2024→2025|和歌山県|和歌山県|高知県|静岡県|
|`cooking-oil-consumption-quantity-prefecture-gap`|食用油消費量|2024→2025|新潟県|佐賀県|高知県|徳島県|
|`eyeglasses-consumption-expenditure-prefecture-gap`|眼鏡消費支出額|2024→2025|東京都|鳥取県|秋田県|熊本県|
|`psychiatric-bed-count-vs-elementary-school-count`|精神病床数|2023→2024|東京都|福岡県|鳥取県|鳥取県|
|`dried-udon-soba-consumption-expenditure-prefecture-gap`|乾うどん・そば消費支出額|2024→2025|香川県|秋田県|大分県|沖縄県|
|`other-fresh-fish-consumption-quantity-prefecture-gap`|他の鮮魚消費量|2024→2025|島根県|長崎県|静岡県|静岡県|
|`umbrella-consumption-quantity-prefecture-gap`|傘購入数量|2024→2025|埼玉県|広島県|秋田県|青森県|
|`notebooks-paper-consumption-expenditure-prefecture-gap`|ノート・紙製品消費支出額|2024→2025|山形県|山形県|和歌山県|青森県|
|`cake-consumption-expenditure-prefecture-gap`|ケーキ消費支出額|2024→2025|埼玉県|埼玉県|福井県|長崎県|
|`gasoline-expenditure-ranking`|ガソリン消費支出額|2024→2025|鳥取県|山口県|東京都|東京都|
|`gasoline-expenditure-ranking`|ガソリン消費量|2024→2025|鳥取県|山口県|東京都|東京都|
|`fish-canned-consumption-expenditure-prefecture-gap`|魚介の缶詰消費支出額|2024→2025|沖縄県|沖縄県|福井県|愛媛県|
|`flood-affected-rivers-prefecture-gap`|水害被災河川・海岸数（一般資産等）|2014→2023|静岡県|秋田県|埼玉県・鳥取県|山梨県・香川県|
|`pickled-plum-consumption-quantity-prefecture-gap`|梅干し消費量|2024→2025|和歌山県|北海道|高知県|静岡県・大分県|
|`persimmon-consumption-expenditure-prefecture-gap`|柿消費支出額|2024→2025|奈良県|岐阜県|群馬県|山口県|
|`fresh-fruit-consumption-quantity-prefecture-gap`|生鮮果物消費量|2024→2025|山形県|奈良県|大分県|沖縄県|
|`delivery-fee-consumption-expenditure-prefecture-gap`|運送料消費支出額|2024→2025|山形県|鹿児島県|大阪府|岐阜県|
|`peach-consumption-expenditure-prefecture-gap`|桃消費支出額|2024→2025|福島県|福島県|宮崎県|沖縄県|
|`vinegar-consumption-quantity-prefecture-gap`|酢消費量|2024→2025|岐阜県|鹿児島県|石川県|滋賀県|
|`other-vegetable-pickles-consumption-expenditure-prefecture`|他の野菜の漬物消費支出額|2024→2025|京都府|千葉県|高知県|高知県|
|`pear-consumption-expenditure-prefecture-gap`|梨消費支出額|2024→2025|鳥取県|鳥取県|山梨県|青森県|
|`toothpaste-consumption-expenditure-prefecture-gap`|歯磨き消費支出額|2024→2025|秋田県|山口県|三重県|沖縄県|
|`ketchup-consumption-expenditure-prefecture-gap`|ケチャップ消費支出額|2024→2025|岐阜県|宮城県|秋田県|岩手県|
|`cocoa-consumption-expenditure-prefecture-gap`|ココア・ココア飲料消費支出額|2024→2025|沖縄県|沖縄県|和歌山県|青森県|
|`avg-savings-rate-worker-households-prefecture-gap`|平均貯蓄率|2024→2025|埼玉県|福井県|宮崎県|福岡県|
|`cpi-change-rate-culture-recreation-prefecture-gap`|消費者物価指数変化率|2024→2025|神奈川県|宮崎県|福井県|和歌山県|
|`toothbrush-consumption-expenditure-prefecture-gap`|歯ブラシ消費支出額|2024→2025|千葉県|山口県|香川県|和歌山県|
|`other-fresh-fruit-consumption-quantity-prefecture-gap`|他の果物消費量|2024→2025|山形県|東京都|福島県|大分県|
|`washing-machine-consumption-quantity-prefecture-gap`|電気洗濯機購入数量|2024→2025|福島県・岡山県|岩手県|栃木県|福島県・兵庫県|
|`game-console-consumption-expenditure-prefecture-gap`|ゲーム機消費支出額|2024→2025|静岡県|香川県|青森県・山形県・福島県 ほか5|福島県|
|`other-stationery-consumption-expenditure-prefecture-gap`|他の文房具消費支出額|2024→2025|宮城県|山口県|和歌山県|兵庫県|
|`low-cost-low-income-prefectures`|可処分所得|2024→2025|埼玉県|埼玉県|沖縄県|兵庫県|
|`western-food-dining-consumption-expenditure-prefecture-gap`|洋食消費支出額|2024→2025|栃木県|京都府|愛媛県|三重県|
|`womens-clothing-expenditure-ranking`|男子用洋服消費支出額|2024→2025|愛知県|千葉県|島根県|沖縄県|
|`womens-clothing-expenditure-ranking`|婦人用洋服消費支出額|2024→2025|神奈川県|愛知県|島根県|沖縄県|
|`beer-vs-happoshu-shift`|ビール消費支出額|2024→2025|秋田県|青森県|三重県|大分県|
|`beer-vs-happoshu-shift`|発泡酒・ビール風アルコール飲料消費支出額|2024→2025|高知県|鳥取県|静岡県|三重県|
|`cpi-change-rate-food-prefecture-gap`|消費者物価指数変化率|2024→2025|奈良県|長崎県|茨城県|群馬県・滋賀県|
|`electricity-bill-hike-impact`|消費者物価指数変化率|2024→2025|愛媛県|新潟県|広島県|島根県|
|`fabric-softener-consumption-expenditure-prefecture-gap`|柔軟仕上剤消費支出額|2024→2025|栃木県|栃木県|奈良県|兵庫県|
|`taxi-fare-consumption-expenditure-prefecture-gap`|タクシー代消費支出額|2024→2025|奈良県|奈良県|佐賀県|福井県|
|`tutoring-cost-university-advancement-gap`|高校補習教育・予備校消費支出額|2024→2025|埼玉県|千葉県|島根県|青森県|
|`vacuum-cleaner-consumption-quantity-prefecture-gap`|電気掃除機購入数量|2024→2025|埼玉県|埼玉県|大阪府|青森県|
|`flavor-seasoning-consumption-expenditure-prefecture-gap`|風味調味料消費支出額|2024→2025|千葉県|福岡県|福島県|佐賀県|
|`savory-bread-consumption-expenditure-prefecture-gap`|調理パン消費支出額|2024→2025|東京都|東京都|愛媛県|鹿児島県|
|`savings-balance-gap`|平均貯蓄率|2024→2025|埼玉県|福井県|宮崎県|福岡県|
|`savings-balance-gap`|消費支出|2024→2025|埼玉県|愛知県|沖縄県|沖縄県|
|`savings-balance-gap`|世帯主収入|2024→2025|埼玉県|東京都|沖縄県|沖縄県|
|`grilled-eel-consumption-expenditure-prefecture-gap`|うなぎのかば焼き消費支出額|2024→2025|和歌山県|島根県|北海道|福岡県|
|`coffee-drink-consumption-expenditure-prefecture-gap`|コーヒー飲料消費支出額|2024→2025|青森県|青森県|長崎県|宮崎県|
|`frozen-food-consumption-expenditure-prefecture-gap`|冷凍調理食品消費支出額|2024→2025|新潟県|福島県|沖縄県|沖縄県|
|`accommodation-expenditure-ranking`|宿泊料消費支出額|2024→2025|埼玉県|東京都|大分県|愛媛県|
|`game-software-consumption-expenditure-prefecture-gap`|ゲームソフト等消費支出額|2024→2025|岡山県|埼玉県|和歌山県|兵庫県|
|`inflation-rate-prefecture-gap`|消費者物価指数変化率|2024→2025|奈良県|長崎県|茨城県|群馬県・滋賀県|
|`inflation-rate-prefecture-gap`|消費者物価指数変化率|2024→2025|宮崎県|佐賀県|福井県|福井県|
|`inflation-rate-prefecture-gap`|消費者物価指数変化率|2024→2025|奈良県|佐賀県|福井県・和歌山県|島根県|
|`inflation-rate-prefecture-gap`|消費者物価指数変化率|2024→2025|愛媛県|新潟県|広島県|島根県|
|`gunma-food-culture`|紅茶消費支出額|2024→2025|神奈川県|兵庫県|宮崎県|佐賀県|
|`gunma-food-culture`|紅茶消費量|2024→2025|宮城県|神奈川県|和歌山県|佐賀県|
|`gunma-food-culture`|きゅうり消費支出額|2024→2025|埼玉県|神奈川県|大分県|沖縄県|
|`gunma-food-culture`|ドレッシング消費支出額|2024→2025|神奈川県|埼玉県|三重県|徳島県|
|`gunma-food-culture`|ドレッシング消費量|2024→2025|岐阜県|埼玉県|秋田県|石川県|
|`gunma-food-culture`|ジャム消費支出額|2024→2025|神奈川県|奈良県|高知県|大分県|
|`gunma-food-culture`|ジャム消費量|2024→2025|和歌山県|奈良県|高知県|沖縄県|
|`gunma-food-culture`|ねぎ消費支出額|2024→2025|静岡県|神奈川県|茨城県|長野県|
|`gunma-food-culture`|みそ消費支出額|2024→2025|秋田県|長野県|和歌山県|沖縄県|
|`gunma-food-culture`|みそ消費量|2024→2025|長野県|長野県|高知県|沖縄県|
|`gunma-food-culture`|梨消費支出額|2024→2025|鳥取県|鳥取県|山梨県|青森県|
|`gunma-food-culture`|梨消費量|2024→2025|鳥取県|鳥取県|山梨県|青森県|
|`gunma-food-culture`|米消費支出額|2024→2025|宮崎県|北海道|鳥取県|鳥取県|
|`gunma-food-culture`|米消費量|2024→2025|福島県|福島県|山口県|広島県|
|`gunma-food-culture`|いちご消費支出額|2024→2025|栃木県|茨城県|沖縄県|沖縄県|
|`gunma-food-culture`|いちご消費量|2024→2025|栃木県|茨城県|沖縄県|沖縄県|
|`gunma-food-culture`|食塩消費支出額|2024→2025|富山県|宮崎県|和歌山県|鳥取県|
|`gunma-food-culture`|食塩消費量|2024→2025|新潟県|新潟県|群馬県|福岡県|
|`gunma-food-culture`|まぐろ消費支出額|2024→2025|静岡県|静岡県|大分県|長崎県|
|`gunma-food-culture`|ウイスキー消費支出額|2024→2025|愛知県|秋田県|三重県|沖縄県|
|`gunma-food-culture`|ウイスキー消費量|2024→2025|千葉県|秋田県|沖縄県|福井県|
|`gunma-food-culture`|しらす干し消費支出額|2024→2025|和歌山県|静岡県|宮崎県|佐賀県|
|`gunma-food-culture`|しらす干し消費量|2024→2025|和歌山県|静岡県|宮崎県|佐賀県|
|`information-communication-coefficient-ranking`|情報通信係数|2024→2025|秋田県|青森県・秋田県・福井県 ほか1|東京都|東京都|
|`information-communication-coefficient-ranking`|情報通信関係費|2024→2025|島根県|福井県|兵庫県|岡山県|
|`pneumonia-death-rate-prefecture-gap`|肺炎による死亡者数|2023→2024|青森県|山口県|沖縄県|沖縄県|
|`mens-clothing-consumption-expenditure-prefecture-gap`|男子用洋服消費支出額|2024→2025|愛知県|千葉県|島根県|沖縄県|
|`childrens-clothes-consumption-expenditure-prefecture-gap`|子供服消費支出額|2024→2025|埼玉県|鹿児島県|長崎県|兵庫県|
|`cut-flowers-consumption-expenditure-prefecture-gap`|切り花消費支出額|2024→2025|福島県|福島県|沖縄県|熊本県|
|`ict-digital-divide-composite-analysis`|交通・通信費割合|2024→2025|群馬県|鳥取県|大阪府|兵庫県|
|`lipstick-consumption-expenditure-prefecture-gap`|口紅消費支出額|2024→2025|愛知県|広島県|青森県|三重県|
|`flood-damage-public-infrastructure-prefecture-gap`|水害公共土木施設被害額|2014→2023|高知県|静岡県|茨城県|埼玉県|
|`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`|牛肉消費量|2024→2025|兵庫県|京都府|岩手県|新潟県|
|`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`|未婚者割合|2020→2025|東京都|東京都|滋賀県|鹿児島県|
|`regular-cash-salary-male-prefecture-gap`|きまって支給する現金給与月額|2023→2024|東京都|東京都|鳥取県|沖縄県|
|`female-scheduled-earnings-prefecture-gap`|女性所定内給与額|2022→2023|東京都|東京都|山形県|青森県|
|`real-disposable-income-reversal`|家賃控除後の可処分所得|2024→2025|東京都|埼玉県|沖縄県|沖縄県|
|`real-disposable-income-reversal`|可処分所得|2024→2025|東京都|埼玉県|愛媛県|兵庫県|
|`real-disposable-income-reversal`|可処分所得|2024→2025|埼玉県|埼玉県|沖縄県|兵庫県|
|`gini-coefficient-disposable-income-prefecture-gap`|等価可処分所得ジニ係数|2019→2024|沖縄県|沖縄県|広島県|新潟県・山口県|
|`blanket-consumption-expenditure-prefecture-gap`|毛布消費支出額|2024→2025|富山県|富山県|香川県|徳島県|
|`cc-estat-10-wage-box-plot`|きまって支給する現金給与月額|2023→2024|東京都|東京都|鳥取県|沖縄県|
|`cpi-change-regional-pattern`|消費者物価指数変化率|2024→2025|奈良県|佐賀県|福井県・和歌山県|島根県|
|`infant-deaths-prefecture-gap`|乳児死亡数|2023→2024|東京都|東京都|高知県|秋田県・福井県・島根県|
|`table-salt-consumption-quantity-prefecture-gap`|食塩消費量|2024→2025|新潟県|新潟県|群馬県|福岡県|
|`toilet-paper-consumption-expenditure-prefecture-gap`|トイレットペーパー消費支出額|2024→2025|青森県|沖縄県|和歌山県|三重県|

## 直しながら見つけた食い違い

- 年を取り直す道具は、R2 の単位が千円から円へ変わっても図の単位の表示を残していた。換算し、換算できない図は失敗として報告するように直した (`packages/ops/src/blog/lib/refresh-chart-year.mjs`)。先に直した35本は102軸を照合し、ずれは `dual-income-reversal` の1本だった。
- `inflation-rate-prefecture-gap` は値の JSON が2025年でも図の SVG が2024年のまま残っていた。ファイル名から図の種類を判定できず、描き直しが黙って飛ばされる。
- 指標の小数点以下の桁数が0の定義では、1未満の購入数量 (傘・洗濯機・掃除機) の図が0に丸まる。下書きは図の値の桁を直した。
- 出典を複数持つ指標の図は、最初の出典名を下端に出すため、2024年の値に「2019年全国家計構造調査」と出る図があった。
- 公開中の本文の誤り: 沖縄の持家率の最下位の年数、福井の首位の年、秋田の空き家率の順位、製造業付加価値の上位3県の隣接。下書きで直した。
- `tuna-medical-expense` と `tuna-consumption-quantity-vs-national-medical-expense-per` は同じ2指標を扱う。統合の候補。

## 下書き124本の読み比べ (内容の戻しと削除)

年を更新した下書き124本を公開版と比べた処置の記録。処置は重なるので、次の内訳は「戻した」「消した」「直しただけ」「変更なし」の順に最初に当てはまるものへ数えた。
戻した 15 本、消した 65 本、直しただけ 9 本、変更なし 35 本。

- 確認の深さは記事で違う。審査済み25本と第2・第3の束は本文を読んだ。第4・第5の束は公開版との差分の行、順位と値の機械照合、失ったリンク、助言や強い断定の語の検索で確かめ、全文は通読していない記事がある。
- 消した節の主なもの: 「全国の平均と中位の県」「前の年からの動き」、家計の助言、買う回数や理由の推測。
- 61本は本文が下限の1,600字を割る (表の右の列)。公開版の地方別や中位の順位の列挙は、文字数を満たすための列挙になると判断して戻していない。この61本は公開しない。
- 相関の出典JSON (`partialRPopulation`) には、総人口を統制して計算し直した値と一致しないものがある (納豆、まぐろと医療費、空き家と高齢化)。本文は計算し直せる値にそろえた。

|slug|戻した|消した|直した|下限割れの字数|
|---|---|---|---|---|
|`accommodation-expenditure-ranking`|リンク3|節1|本文|1430|
|`annual-sales-amount-prefecture-gap`|-|-|-|-|
|`aomori-food-culture`|リンク5|-|題・説明・本文|1595|
|`avg-height-high-school-2nd-male-vs-fish-pickled-consumption`|-|-|-|-|
|`avg-height-high-school-2nd-male`|-|-|-|-|
|`avg-savings-rate-worker-households-prefecture-gap`|-|節2|題・説明・本文|1327|
|`beef-consumption-quantity-vs-unmarried-ratio-male-45-49`|リンク2|-|本文・図データ|-|
|`beer-vs-happoshu-shift`|-|-|本文|-|
|`blanket-consumption-expenditure-prefecture-gap`|-|節2|本文|1200|
|`burdock-consumption-quantity-prefecture-gap`|-|文|-|-|
|`cake-consumption-expenditure-prefecture-gap`|-|節2|-|1029|
|`cc-estat-08-bar-chart-race`|-|-|-|-|
|`cc-estat-10-wage-box-plot`|-|-|-|-|
|`cc-estat-16-commerce-bubble`|-|-|-|-|
|`childcare-friendly-prefecture-ranking`|-|-|-|-|
|`childrens-clothes-consumption-expenditure-prefecture-gap`|-|節3|本文|1153|
|`chinese-noodles-consumption-expenditure-prefecture-gap`|-|節1|-|1475|
|`clothing-footwear-expenditure-total-prefecture-gap`|-|節3|題・説明・本文|1143|
|`cocoa-consumption-expenditure-prefecture-gap`|-|節3|本文|1204|
|`coffee-drink-consumption-expenditure-prefecture-gap`|-|節2|-|1194|
|`communication-cost-burden`|-|-|-|-|
|`consumer-price-difference-index-utilities-prefecture-gap`|-|-|-|-|
|`cooking-oil-consumption-quantity-prefecture-gap`|-|節2|本文|1459|
|`cpi-change-rate-culture-recreation-prefecture-gap`|-|節2|本文|1375|
|`cpi-change-rate-food-prefecture-gap`|-|節3|本文|1098|
|`cpi-change-regional-pattern`|リンク7、食料と光熱の型の値 (R2)|-|題・説明・本文|1558|
|`culture-recreation-expenditure-total-prefecture-gap`|-|-|-|-|
|`cut-flowers-consumption-expenditure-prefecture-gap`|-|節2|-|1289|
|`deaths-hypertensive-diseases-prefecture-gap`|-|-|-|-|
|`delivery-fee-consumption-expenditure-prefecture-gap`|-|節2|-|1268|
|`dental-clinic-count-prefecture-gap`|-|-|-|-|
|`divorces-prefecture-gap`|-|-|-|-|
|`dried-udon-soba-consumption-expenditure-prefecture-gap`|-|節2|-|1332|
|`dual-income-reversal`|-|文|題・説明|-|
|`electricity-bill-hike-impact`|割合と水準がともに高い道県 (R2)|節1|本文|1595|
|`eyeglasses-consumption-expenditure-prefecture-gap`|-|節1|-|1486|
|`fabric-softener-consumption-expenditure-prefecture-gap`|-|節2|-|1159|
|`female-scheduled-earnings-prefecture-gap`|-|節2|-|1150|
|`fertility-fiscal-nexus`|-|-|-|-|
|`fish-canned-consumption-expenditure-prefecture-gap`|-|節2|本文|1435|
|`flavor-seasoning-consumption-expenditure-prefecture-gap`|-|節3|本文|1172|
|`flood-affected-rivers-prefecture-gap`|-|文|-|1428|
|`flood-damage-public-infrastructure-prefecture-gap`|-|節3|題・説明・本文|1182|
|`flood-damage-total-prefecture-gap`|-|-|-|-|
|`food-self-sufficiency-rate-calorie-vs-national-assessment`|-|-|-|-|
|`food-self-sufficiency-rate-calorie-vs-passport-issuance`|-|-|題・説明・本文|-|
|`foreign-residents-diversity-map`|-|-|-|-|
|`fresh-fruit-consumption-quantity-prefecture-gap`|-|節3|本文|1318|
|`fresh-shiitake-consumption-quantity-prefecture-gap`|-|文|-|-|
|`fried-tofu-consumption-expenditure-prefecture-gap`|-|-|-|-|
|`frozen-food-consumption-expenditure-prefecture-gap`|-|節2|-|1378|
|`future-burden-ratio-extreme-gap`|-|-|-|-|
|`game-console-consumption-expenditure-prefecture-gap`|-|節1|本文|1360|
|`game-software-consumption-expenditure-prefecture-gap`|-|節2|本文|1322|
|`gasoline-expenditure-ranking`|-|節1|-|1423|
|`general-households-prefecture-gap`|-|-|-|-|
|`gini-coefficient-disposable-income-prefecture-gap`|-|節1|題・説明・本文|1280|
|`grilled-eel-consumption-expenditure-prefecture-gap`|-|節2|本文|1208|
|`gunma-food-culture`|リンク5、品目ごとの支出と数量 (R2)|-|題・説明・本文|-|
|`home-ownership-rate-ranking`|-|-|題・説明|-|
|`household-spending-prefecture-gap`|-|-|-|-|
|`ict-digital-divide-composite-analysis`|リンク6、指標ごとの内訳 (R2)|-|題・説明・本文|-|
|`infant-deaths-prefecture-gap`|-|節3|本文|818|
|`inflation-rate-prefecture-gap`|-|文|-|-|
|`information-communication-coefficient-ranking`|リンク2、係数の定義と相関|-|題・説明・本文|-|
|`ketchup-consumption-expenditure-prefecture-gap`|-|節3|本文|1328|
|`lettuce-consumption-quantity-prefecture-gap`|-|節2|本文|-|
|`lipstick-consumption-expenditure-prefecture-gap`|-|節2|本文|1071|
|`local-tax-revenue-gap`|-|-|-|-|
|`lotus-root-green-beans-mandarin-consumption`|-|-|-|-|
|`low-cost-low-income-prefectures`|リンク2、名目の可処分所得 (R2 disposable-income-worker-households)|-|題・説明・本文・図データ|-|
|`manufacturing-aichi-dominance`|-|-|-|-|
|`manufacturing-industry-added-value-prefecture-gap`|-|-|-|-|
|`manufacturing-shipment-amount-vs-manufacturing`|-|-|題・説明・本文|-|
|`marriages-prefecture-gap`|-|-|-|-|
|`mens-clothing-consumption-expenditure-prefecture-gap`|-|節2|本文|1163|
|`middle-school-height-east-west-puzzle`|-|-|-|-|
|`municipality-count-prefecture-gap`|-|-|-|-|
|`natto-child-weight-correlation`|-|文|題・説明・本文|-|
|`natural-increase-rate-prefecture-gap`|-|-|-|-|
|`notebooks-paper-consumption-expenditure-prefecture-gap`|-|節2|-|1223|
|`nuclear-power-plant-count-prefecture-gap`|-|-|-|-|
|`other-fresh-fish-consumption-quantity-prefecture-gap`|-|節2|-|1365|
|`other-fresh-fruit-consumption-quantity-prefecture-gap`|-|節2|本文|1407|
|`other-japanese-sweets-consumption-expenditure-prefecture-gap`|-|文|-|-|
|`other-processed-meat-consumption-expenditure-prefecture-gap`|-|節1|本文|1456|
|`other-stationery-consumption-expenditure-prefecture-gap`|-|節3|本文|1181|
|`other-vegetable-pickles-consumption-expenditure-prefecture`|-|節3|本文|1264|
|`pachinko-shop-density-per-10k-vs-dependent-population-index`|-|-|本文|-|
|`peach-consumption-expenditure-prefecture-gap`|-|節3|-|1073|
|`pear-consumption-expenditure-prefecture-gap`|-|節2|本文|1365|
|`persimmon-consumption-expenditure-prefecture-gap`|-|節2|-|1478|
|`pickled-plum-consumption-expenditure-prefecture-gap`|-|節2|本文|1347|
|`pickled-plum-consumption-quantity-prefecture-gap`|-|節2|-|1185|
|`pneumonia-death-rate-prefecture-gap`|-|節2|題・説明・本文|1262|
|`price-index-high-low-prefecture`|リンク3|-|題・説明・本文|-|
|`psychiatric-bed-count-vs-elementary-school-count`|-|-|-|-|
|`psychiatric-hospital-count-prefecture-gap`|-|文|-|-|
|`public-bath-consumption-expenditure-prefecture-gap`|-|-|-|-|
|`public-bath-count-per-100k-prefecture-gap`|-|-|-|-|
|`railway-station-count-prefecture-gap`|-|-|本文|-|
|`real-disposable-income-reversal`|リンク7、県民所得との比較 (R2)|-|題・説明・本文|-|
|`real-income-taxpayer`|-|-|本文|-|
|`regular-cash-salary-male-prefecture-gap`|-|節2|本文|1240|
|`savings-balance-gap`|-|-|-|-|
|`savory-bread-consumption-expenditure-prefecture-gap`|-|節3|-|1141|
|`soba-udon-dining-consumption-expenditure-prefecture-gap`|リンク1、品目分類の確認結果 (公開版)|節3|本文|-|
|`table-salt-consumption-quantity-prefecture-gap`|-|節2|本文|1251|
|`taxi-fare-consumption-expenditure-prefecture-gap`|-|節4|本文|1229|
|`toilet-paper-consumption-expenditure-prefecture-gap`|-|節2|-|1157|
|`toothbrush-consumption-expenditure-prefecture-gap`|-|節3|本文|1173|
|`toothpaste-consumption-expenditure-prefecture-gap`|-|節4|題・説明・本文|1235|
|`tuna-consumption-quantity-vs-national-medical-expense-per`|-|-|本文|-|
|`tuna-medical-expense`|-|文|題・説明・本文|-|
|`tutoring-cost-university-advancement-gap`|リンク4|節1|題・説明・本文|1519|
|`umbrella-consumption-quantity-prefecture-gap`|-|節2|-|1404|
|`vacant-house-crisis`|リンク1、古い住宅の割合と耐震改修 (R2の2023年値で図データを追加)|-|題・説明・本文・図データ|-|
|`vacant-housing-aging-correlation`|-|-|-|-|
|`vacant-housing-rate-vs-dependent-population-index`|-|-|本文|-|
|`vacuum-cleaner-consumption-quantity-prefecture-gap`|-|節1|-|1265|
|`vinegar-consumption-quantity-prefecture-gap`|-|節2|-|1277|
|`washing-machine-consumption-quantity-prefecture-gap`|-|節1|-|1334|
|`western-food-dining-consumption-expenditure-prefecture-gap`|-|節2|-|1189|
|`womens-clothing-expenditure-ranking`|リンク1|-|本文|-|

## 本文が下限の1,600字を割っていた下書き61本に足した答え

61本すべてが下限を超えた (quality-gate の blocker 0、`published: false` のまま)。足した答えの型は、変わらず強い29本、今年だけ22本、上位が毎年入れ替わる10本。型は足した文から付けた。効果は測っていない。blog-critic は通していない。

- 問い: 今年の1位は、続けて見ても多い県なのか、今年だけなのか。
- 計算: `node packages/ops/src/blog/multiyear-position.mjs <指標キー>` (R2 の `app/stats/<指標キー>/values.json`、観測日 2026-12-26)。下の「計算の出力」はその要約で、末尾の `steady`・`this-year-only`・`rotating` は道具の機械判定 (今年の1位が8割以上の年で5位以内か) なので、足した文の型と一致しない行がある。
- 値は単純平均。家計調査の品目は県庁所在市の二人以上の世帯の標本調査で、小さい順位差は意味のある差として書いていない。
- 単純な5年平均を使わなかった指標:
  - 乳児死亡数: 人数は出生数を反映するため、2019〜2023年の死亡数の合計を出生数の合計で割った (`--per births --scale 1000 --latest 2023`)。出生数は2023年まで。
  - 水害の公共土木施設被害額: 年の振れが大きいため5年の合計と、人口で割った値 (合計は `--mode sum`、人口あたりは `--per total-population --scale 1000000`)。水害の被災河川: 5年の合計 (`--mode sum`)。
  - 消費者物価の変化率: 各年の変化率を掛け合わせた累計 (`--mode compound`)。
  - 等価可処分所得のジニ係数: 全国家計構造調査は5年ごとで、比べられるのは2019年と2024年の2回。
  - 女性の所定内給与: 値がそろう2020〜2023年の4年。
- ほかに直したもの: `tutoring-cost-university-advancement-gap` の散布図の出典記録が2024年・相関0.489のままだったので、図の点と本文に合わせて2025年・0.394にした。

|slug|本文の字数 (前→後)|型|計算の出力|足した答え|
|---|---:|---|---|---|
|`accommodation-expenditure-ranking`|1430→1953|変わらず強い|`accommodation-consumption-expenditure` (円) 2021〜2025: 今年1位 東京都 75,693 (5位以内5回)、平均1位 東京都 48,201、steady|東京都の首位は今年だけのものではありません。2021年から2025年の5年すべてで5位以内に入り、5年の平均でも最も多くなります。|
|`aomori-food-culture`|1595→2024|変わらず強い|`apple-consumption-expenditure` (円) 2021〜2025: 今年1位 岩手県 7,463 (5位以内5回)、平均1位 青森県 8,387、steady<br>`cup-noodles-consumption-expenditure` (円) 2021〜2025: 今年1位 青森県 8,216 (5位以内5回)、平均1位 青森県 7,821、steady<br>`scallop-consumption-expenditure` (円) 2021〜2025: 今年1位 青森県 1,673 (5位以内5回)、平均1位 青森県 3,165、steady|5年で見ると、ほたて貝の首位は毎年のもので、りんごも2025年は3位ながら5年の平均では青森市が全国で最も多くなります。|
|`avg-savings-rate-worker-households-prefecture-gap`|1327→1813|変わらず強い|`avg-savings-rate-worker-households` (％) 2021〜2025: 今年1位 福井県 48 (5位以内3回)、平均1位 福井県 42.9、rotating|福井県の貯蓄率は2023年から3年続けて1位か2位で、5年の平均でも最も高くなります。ただし2021年と2022年の順位は6位以下でした。|
|`blanket-consumption-expenditure-prefecture-gap`|1200→1707|上位が毎年入れ替わる|`blanket-consumption-expenditure` (円) 2021〜2025: 今年1位 富山県 958 (5位以内2回)、平均1位 山形県 617、rotating|ただし、毛布は上位が年ごとに入れ替わる品目です。2025年に最下位の徳島県は、2023年には1位でした。|
|`cake-consumption-expenditure-prefecture-gap`|1029→1616|変わらず強い|`cake-consumption-expenditure` (円) 2021〜2025: 今年1位 埼玉県 9,554 (5位以内5回)、平均1位 埼玉県 9,402、steady|ケーキへの支出で、埼玉県は2021年から一度も5位以内を外していません。5年の平均でも最も多くなりました。|
|`childrens-clothes-consumption-expenditure-prefecture-gap`|1153→1621|上位が毎年入れ替わる|`childrens-clothes-consumption-expenditure` (円) 2021〜2025: 今年1位 鹿児島県 9,542 (5位以内3回)、平均1位 埼玉県 7,797、rotating|鹿児島県の首位は、この5年で初めてです。子供服の首位は毎年入れ替わっており、5年の平均で最も多いのは埼玉県の7,797円でした。|
|`chinese-noodles-consumption-expenditure-prefecture-gap`|1475→1897|今年だけ|`chinese-noodles-consumption-expenditure` (円) 2021〜2025: 今年1位 秋田県 6,940 (5位以内4回)、平均1位 岩手県 6,506、steady|秋田県はもともと多い県ですが、首位は今年が初めてです。5年の平均では、2024年まで4年続けて首位だった岩手県が上回ります。|
|`clothing-footwear-expenditure-total-prefecture-gap`|1143→1631|変わらず強い|`clothing-footwear-expenditure-total` (円) 2021〜2025: 今年1位 埼玉県 162,698 (5位以内4回)、平均1位 埼玉県 159,596、steady|衣類と履物への支出で埼玉県が首位を逃したのは、この5年では2022年だけです。5年の平均でも最も多くなります。|
|`cocoa-consumption-expenditure-prefecture-gap`|1204→1637|変わらず強い|`cocoa-consumption-expenditure` (円) 2021〜2025: 今年1位 沖縄県 1,022 (5位以内5回)、平均1位 沖縄県 695、steady|ココアへの支出の多さは沖縄県で定着しています。5年すべてで5位以内に入り、5年の平均でもほかの県を大きく離しています。|
|`coffee-drink-consumption-expenditure-prefecture-gap`|1194→1676|変わらず強い|`coffee-drink-consumption-expenditure` (円) 2021〜2025: 今年1位 青森県 8,282 (5位以内4回)、平均1位 富山県 6,862、steady|続けて見ても青森県は多い県で、5年のうち4年が5位以内でした。ただし5年の平均では、富山県がわずかに上回ります。|
|`cooking-oil-consumption-quantity-prefecture-gap`|1459→1936|上位が毎年入れ替わる|`cooking-oil-consumption-quantity` (g) 2021〜2025: 今年1位 佐賀県 8,620 (5位以内2回)、平均1位 長野県 9,093、rotating|食用油を買う量は首位が2021年から5年とも違う県で、佐賀県の首位も今年が初めてです。5年の平均で最も多いのは長野県の9,093gでした。|
|`cpi-change-rate-culture-recreation-prefecture-gap`|1375→1844|今年だけ|`cpi-change-rate-culture-recreation` (％) 2021〜2025: 今年1位 宮崎県 3.8 (5位以内1回)、累計1位 神奈川県 19.5、this-year-only|宮崎県の教養娯楽の値上がりが目立つのは2025年だけです。2024年までの順位は27位から41位の間で、5年分の上昇を重ねると中位に下がります。|
|`cpi-change-rate-food-prefecture-gap`|1098→1637|今年だけ|`cpi-change-rate-food` (％) 2021〜2025: 今年1位 長崎県 8.3 (5位以内1回)、累計1位 奈良県 31.6、this-year-only|食料の値上がりで長崎県が先頭に立ったのは、この5年では2025年だけです。2024年までは16位から29位の間で、5年分を重ねると値上がりが最も大きいのは奈良県になります。|
|`cpi-change-regional-pattern`|1558→2029|今年だけ|`cpi-change-rate-food` (％) 2021〜2025: 今年1位 長崎県 8.3 (5位以内1回)、累計1位 奈良県 31.6、this-year-only<br>`cpi-change-rate-total` (％) 2021〜2025: 今年1位 佐賀県 3.8 (5位以内2回)、累計1位 宮城県 14.5、rotating<br>`cpi-change-rate-utilities` (％) 2021〜2025: 今年1位 新潟県 8.1 (5位以内1回)、累計1位 青森県 26.5、this-year-only|佐賀県の首位は今年が初めてで、2021年から2025年の上昇を重ねると、値上がりが大きいのは宮城県と沖縄県です。|
|`cut-flowers-consumption-expenditure-prefecture-gap`|1289→1720|変わらず強い|`cut-flowers-consumption-expenditure` (円) 2021〜2025: 今年1位 福島県 14,035 (5位以内5回)、平均1位 福島県 12,942、steady|切り花への支出で、福島県は2021年から3位以内を一度も外していません。5年の平均でも最も多くなります。|
|`delivery-fee-consumption-expenditure-prefecture-gap`|1268→1729|今年だけ|`delivery-fee-consumption-expenditure` (円) 2021〜2025: 今年1位 鹿児島県 11,541 (5位以内1回)、平均1位 山形県 7,338、this-year-only|運送料の支出で鹿児島県が上位に出たのは、この5年では2025年だけです。2024年までは5位以内に入った年がなく、5年の平均で最も多いのは山形県でした。|
|`dried-udon-soba-consumption-expenditure-prefecture-gap`|1332→1788|変わらず強い|`dried-udon-soba-consumption-expenditure` (円) 2021〜2025: 今年1位 秋田県 4,288 (5位以内5回)、平均1位 秋田県 4,255、steady|乾うどん・そばでは秋田県の多さが続いています。5年とも1位か2位で、5年の平均でも最も多くなります。|
|`electricity-bill-hike-impact`|1595→2067|変わらず強い|`consumer-price-difference-index-utilities` (（全国=100）) 2021〜2025: 今年1位 北海道 117.8 (5位以内5回)、平均1位 北海道 117.6、steady<br>`cpi-change-rate-utilities` (％) 2021〜2025: 今年1位 新潟県 8.1 (5位以内1回)、累計1位 青森県 26.5、this-year-only<br>`utilities-expenditure-ratio-multi-person-households` (％) 2021〜2025: 今年1位 青森県 11.8 (5位以内5回)、平均1位 青森県 11.9、steady|割合の青森県と物価の水準の北海道は5年続けて1位ですが、上昇率の新潟県の首位は今年だけです。|
|`eyeglasses-consumption-expenditure-prefecture-gap`|1486→2000|今年だけ|`eyeglasses-consumption-expenditure` (円) 2021〜2025: 今年1位 鳥取県 12,137 (5位以内1回)、平均1位 東京都 9,224、this-year-only|眼鏡への支出で鳥取県が先頭に出たのは、2025年の1年に限った動きです。2021年から2024年の順位は11位から43位で、5年の平均では13位でした。|
|`fabric-softener-consumption-expenditure-prefecture-gap`|1159→1624|変わらず強い|`fabric-softener-consumption-expenditure` (円) 2021〜2025: 今年1位 栃木県 4,210 (5位以内4回)、平均1位 栃木県 3,846、steady|続けて見ても栃木県は多い県です。2022年以降は4年とも5位以内で、5年の平均でも最も多くなります。|
|`female-scheduled-earnings-prefecture-gap`|1150→1646|変わらず強い|`female-scheduled-earnings` (千円) 2020〜2023: 今年1位 東京都 299.2 (5位以内4回)、平均1位 東京都 303.9、steady|東京都の首位は今年だけのものではありません。値がそろう2020年から2023年の4年間、上位3つは東京都、神奈川県、大阪府の順で動きませんでした。|
|`fish-canned-consumption-expenditure-prefecture-gap`|1435→1892|変わらず強い|`fish-canned-consumption-expenditure` (円) 2021〜2025: 今年1位 沖縄県 5,505 (5位以内5回)、平均1位 沖縄県 5,368、steady|缶詰への支出では、沖縄県が2021年から首位を一度も譲っていません。|
|`flavor-seasoning-consumption-expenditure-prefecture-gap`|1172→1608|変わらず強い|`flavor-seasoning-consumption-expenditure` (円) 2021〜2025: 今年1位 福岡県 3,335 (5位以内5回)、平均1位 福岡県 3,427、steady|風味調味料への支出で福岡県が首位を逃した年は2024年だけで、その年も4位でした。|
|`flood-affected-rivers-prefecture-gap`|1428→1903|変わらず強い|`flood-affected-rivers` (延数) 2019〜2023: 今年1位 秋田県 66 (5位以内4回)、合計1位 静岡県 288、steady|秋田県は2020年から4年続けて5位以内で、今年だけの多さではありません。ただし5年の合計で最も多いのは静岡県の288延数です。|
|`flood-damage-public-infrastructure-prefecture-gap`|1182→1763|今年だけ|`flood-damage-public-infrastructure` (百万円) 2019〜2023: 今年1位 静岡県 50,906 (5位以内2回)、合計1位 熊本県 166,796、rotating<br>`flood-damage-public-infrastructure` (円) 2019〜2023・total-populationあたり: 今年1位 鳥取県 42,439 (5位以内2回)、期間の比1位 熊本県 19,300、rotating|静岡県が1位なのは2023年の話です。2019年から2023年は毎年違う県が1位で、5年の合計では熊本県が約1,668億円で最も多くなります。|
|`fresh-fruit-consumption-quantity-prefecture-gap`|1318→1750|上位が毎年入れ替わる|`fresh-fruit-consumption-quantity` (g) 2021〜2025: 今年1位 奈良県 79,459 (5位以内2回)、平均1位 山形県 74,320、rotating|生鮮果物の量は首位が2021年から毎年違う県で、奈良県の首位も今年が初めてです。5年の平均では山形県が奈良県をわずかに上回ります。|
|`frozen-food-consumption-expenditure-prefecture-gap`|1378→1827|今年だけ|`frozen-food-consumption-expenditure` (円) 2021〜2025: 今年1位 福島県 16,498 (5位以内1回)、平均1位 富山県 14,598、this-year-only|冷凍食品で福島県が最も多くなったのはこの5年で初めてです。2021年から2024年の順位は7位から22位の間で、5年の平均で最も多いのは富山県でした。|
|`game-console-consumption-expenditure-prefecture-gap`|1360→1796|今年だけ|`game-console-consumption-expenditure` (円) 2021〜2025: 今年1位 香川県 5,392 (5位以内1回)、平均1位 熊本県 1,812、this-year-only|香川県の首位は今年だけのもので、2023年は支出が0円でした。|
|`game-software-consumption-expenditure-prefecture-gap`|1322→1799|今年だけ|`game-software-consumption-expenditure` (円) 2021〜2025: 今年1位 埼玉県 7,595 (5位以内1回)、平均1位 埼玉県 3,780、this-year-only|埼玉県の首位は今年が初めてで、2024年までは7位から9位でした。5年の平均でも最も多くなりますが、これは2025年の急な増加が押し上げた分を含みます。|
|`gasoline-expenditure-ranking`|1423→1913|変わらず強い|`gasoline-consumption-quantity` (l) 2021〜2025: 今年1位 山口県 708.7 (5位以内4回)、平均1位 山口県 637.9、steady<br>`gasoline-consumption-expenditure` (円) 2021〜2025: 今年1位 山口県 117,626 (5位以内4回)、平均1位 山口県 102,603、steady|山口県の首位は今年だけではありません。5年のうち4年が3位以内で、支出額も消費量も5年の平均で最も多くなります。|
|`gini-coefficient-disposable-income-prefecture-gap`|1280→1630|変わらず強い|`gini-coefficient-disposable-income` (指数) 2019〜2024年の2回: 今年1位 沖縄県 0.314 (5位以内2回)、平均1位 沖縄県 0.323、steady|沖縄県の首位は今回だけのものではなく、前回の2019年の調査でも1位でした。|
|`grilled-eel-consumption-expenditure-prefecture-gap`|1208→1658|今年だけ|`grilled-eel-consumption-expenditure` (円) 2021〜2025: 今年1位 島根県 4,045 (5位以内2回)、平均1位 京都府 4,197、rotating|島根県の首位は今年が初めてで、5年の平均では5番目です。5年を通じて支出が多いのは京都府でした。|
|`infant-deaths-prefecture-gap`|818→1636|変わらず強い|`infant-deaths` (人) 2020〜2024: 今年1位 東京都 113 (5位以内5回)、平均1位 東京都 138、steady<br>`infant-deaths` (人 (出生千対)) 2019〜2023・birthsあたり: 今年1位 鳥取県 3.06 (5位以内2回)、期間の比1位 茨城県 2.5、rotating|人数の1位は、5年続けて東京都です。ところが出生数で割ると、東京都は上位に入りません。2019年から2023年の合計では、47都道府県で40位でした。|
|`ketchup-consumption-expenditure-prefecture-gap`|1328→1781|上位が毎年入れ替わる|`ketchup-consumption-expenditure` (円) 2021〜2025: 今年1位 宮城県 966 (5位以内1回)、平均1位 新潟県 815、this-year-only|ケチャップは首位が毎年入れ替わる品目で、宮城県の2025年の1位もその1回です。2024年までの順位は17位から37位の間でした。|
|`lipstick-consumption-expenditure-prefecture-gap`|1071→1619|今年だけ|`lipstick-consumption-expenditure` (円) 2021〜2025: 今年1位 広島県 2,349 (5位以内1回)、平均1位 高知県 1,167、this-year-only|口紅の支出が広島県で最も多くなったのは、この5年で初めてです。それまでの4年は5位以内がなく、5年の平均で最も多いのは高知県でした。|
|`mens-clothing-consumption-expenditure-prefecture-gap`|1163→1658|今年だけ|`mens-clothing-consumption-expenditure` (円) 2021〜2025: 今年1位 千葉県 26,242 (5位以内1回)、平均1位 埼玉県 23,652、this-year-only|男性の洋服への支出で続けて多いのは、今年1位の千葉県ではなく埼玉県で、毎年5位以内に入っています。|
|`notebooks-paper-consumption-expenditure-prefecture-gap`|1223→1677|上位が毎年入れ替わる|`notebooks-paper-consumption-expenditure` (円) 2021〜2025: 今年1位 山形県 4,318 (5位以内2回)、平均1位 東京都 3,244、rotating|上位は年で入れ替わり、山形県の首位は2024年からの2年です。2021年から2023年は21位から35位でした。5年を通じてはっきりしているのは、青森県の少なさです。|
|`other-fresh-fish-consumption-quantity-prefecture-gap`|1365→1793|上位が毎年入れ替わる|`other-fresh-fish-consumption-quantity` (g) 2021〜2025: 今年1位 長崎県 7,527 (5位以内3回)、平均1位 青森県 6,495、rotating|長崎県は5年のうち2回首位ですが、順位は年で大きく動きます。5年の平均で最も多いのは青森県です。|
|`other-fresh-fruit-consumption-quantity-prefecture-gap`|1407→1857|上位が毎年入れ替わる|`other-fresh-fruit-consumption-quantity` (g) 2021〜2025: 今年1位 東京都 7,203 (5位以内2回)、平均1位 神奈川県 7,263、rotating|その他の果物を最も多く買う県は毎年違い、東京都が首位になったのは2025年が初めてです。5年の平均で最も多いのは神奈川県でした。|
|`other-processed-meat-consumption-expenditure-prefecture-gap`|1456→1838|変わらず強い|`other-processed-meat-consumption-expenditure` (円) 2021〜2025: 今年1位 沖縄県 6,483 (5位以内5回)、平均1位 沖縄県 6,270、steady|他の加工肉への支出は、首位の沖縄県が2021年から動いていません。|
|`other-stationery-consumption-expenditure-prefecture-gap`|1181→1674|上位が毎年入れ替わる|`other-stationery-consumption-expenditure` (円) 2021〜2025: 今年1位 山口県 1,431 (5位以内2回)、平均1位 佐賀県 1,150、rotating|その他の文房具の首位は5年とも違う県で、2025年の山口県も2023年は45位でした。|
|`other-vegetable-pickles-consumption-expenditure-prefecture`|1264→1692|今年だけ|`other-vegetable-pickles-consumption-expenditure` (円) 2021〜2025: 今年1位 千葉県 6,605 (5位以内3回)、平均1位 京都府 7,556、rotating|千葉県の首位は今年が初めてです。続けて多いのは京都府で、5年とも1位か2位に入り、5年の平均でも最も多くなります。|
|`peach-consumption-expenditure-prefecture-gap`|1073→1603|変わらず強い|`peach-consumption-expenditure` (円) 2021〜2025: 今年1位 福島県 7,041 (5位以内5回)、平均1位 福島県 7,203、steady|桃への支出で福島県に並ぶ県はありません。2021年から5年すべて1位で、5年の平均でも2位の2倍を超えます。|
|`pear-consumption-expenditure-prefecture-gap`|1365→1762|変わらず強い|`pear-consumption-expenditure` (円) 2021〜2025: 今年1位 鳥取県 6,856 (5位以内5回)、平均1位 鳥取県 7,478、steady|梨の支出が鳥取県に集まる形は、5年分を見ても変わりません。2021年から毎年1位で、5年の平均でも2位を大きく引き離します。|
|`persimmon-consumption-expenditure-prefecture-gap`|1478→1879|変わらず強い|`persimmon-consumption-expenditure` (円) 2021〜2025: 今年1位 岐阜県 2,029 (5位以内5回)、平均1位 岐阜県 2,034、steady|柿への支出が多い県は、今年に限らず岐阜県です。5年すべて5位以内で、5年の平均でも最も多くなります。|
|`pickled-plum-consumption-expenditure-prefecture-gap`|1347→1703|変わらず強い|`pickled-plum-consumption-expenditure` (円) 2021〜2025: 今年1位 和歌山県 2,756 (5位以内5回)、平均1位 和歌山県 2,855、steady|梅干しへの支出は、2021年から2025年のどの年も和歌山県が最も多くなりました。|
|`pickled-plum-consumption-quantity-prefecture-gap`|1185→1644|今年だけ|`pickled-plum-consumption-quantity` (g) 2021〜2025: 今年1位 北海道 947 (5位以内4回)、平均1位 和歌山県 1,467、steady|梅干しを買った量で北海道が首位になったのはこの5年で初めてで、2021年から2024年は和歌山県が首位を続けていました。5年の平均でも和歌山県が大きく先頭に立ちます。|
|`pneumonia-death-rate-prefecture-gap`|1262→1720|変わらず強い|`pneumonia-death-rate` (人) 2020〜2024: 今年1位 山口県 117.9 (5位以内5回)、平均1位 山口県 109.1、steady|山口県は2020年から2024年まで毎年2位以内に入り、5年の平均でも最も高くなります。|
|`regular-cash-salary-male-prefecture-gap`|1240→1720|変わらず強い|`regular-cash-salary-male` (千円) 2020〜2024: 今年1位 東京都 475.2 (5位以内5回)、平均1位 東京都 445.2、steady|男性の現金給与は上の2つが固定しています。2020年から2024年まで毎年、東京都が1位、神奈川県が2番手でした。|
|`savory-bread-consumption-expenditure-prefecture-gap`|1141→1616|変わらず強い|`savory-bread-consumption-expenditure` (円) 2021〜2025: 今年1位 東京都 10,269 (5位以内4回)、平均1位 東京都 9,470、steady|調理パンの支出で東京都が首位を外したのは、この5年では2022年の1回だけです。5年の平均でも最も多くなります。|
|`table-salt-consumption-quantity-prefecture-gap`|1251→1736|変わらず強い|`table-salt-consumption-quantity` (g) 2021〜2025: 今年1位 新潟県 2,964 (5位以内4回)、平均1位 新潟県 2,643、steady|塩をたくさん買う県としての新潟県の位置は、2023年から固まっています。3年続けて1位で、5年の平均でも最も多くなります。|
|`taxi-fare-consumption-expenditure-prefecture-gap`|1229→1685|今年だけ|`taxi-fare-consumption-expenditure` (円) 2021〜2025: 今年1位 奈良県 12,800 (5位以内2回)、平均1位 東京都 10,152、rotating|奈良県の多さは直近2年に限ったもので、2023年までは19位以下でした。5年を通じて多いのは東京都です。|
|`toilet-paper-consumption-expenditure-prefecture-gap`|1157→1627|変わらず強い|`toilet-paper-consumption-expenditure` (円) 2021〜2025: 今年1位 沖縄県 5,656 (5位以内4回)、平均1位 沖縄県 5,225、steady|トイレットペーパーの支出は沖縄県の多さが続いています。2022年から4年続けて1位か2位で、5年の平均でも最も多くなります。|
|`toothbrush-consumption-expenditure-prefecture-gap`|1173→1619|今年だけ|`toothbrush-consumption-expenditure` (円) 2021〜2025: 今年1位 山口県 3,048 (5位以内1回)、平均1位 新潟県 2,537、this-year-only|歯ブラシの支出で山口県が先頭に立ったのは今年の1回限りで、2021年は37位でした。5年の平均で最も多いのは新潟県です。|
|`toothpaste-consumption-expenditure-prefecture-gap`|1235→1667|今年だけ|`toothpaste-consumption-expenditure` (円) 2021〜2025: 今年1位 山口県 5,081 (5位以内2回)、平均1位 埼玉県 4,488、rotating|山口県の首位は今年が初めてで、2021年は32位でした。5年を通じて多いのは埼玉県で、毎年5位以内に入っています。|
|`tutoring-cost-university-advancement-gap`|1519→2012|今年だけ|`high-school-advancement-rate` (％) 2019〜2023: 今年1位 東京都 74.1 (5位以内5回)、平均1位 京都府 71.2、steady<br>`high-school-tutoring-consumption-expenditure` (円) 2021〜2025: 今年1位 千葉県 32,262 (5位以内1回)、平均1位 神奈川県 23,078、this-year-only|千葉県の塾代1位は今年だけのもので、5年の平均では神奈川県が最も多くなります。進学率のほうは、上位の顔ぶれが5年でほとんど動きません。|
|`umbrella-consumption-quantity-prefecture-gap`|1404→1801|今年だけ|`umbrella-consumption-quantity` (本) 2021〜2025: 今年1位 広島県 0.891 (5位以内2回)、平均1位 大阪府 0.906、rotating|広島県の首位は今年の急上昇で、2024年は44位でした。5年を通じて多いのは大阪府と埼玉県です。|
|`vacuum-cleaner-consumption-quantity-prefecture-gap`|1265→1732|変わらず強い|`vacuum-cleaner-consumption-quantity` (台) 2021〜2025: 今年1位 埼玉県 0.201 (5位以内3回)、平均1位 埼玉県 0.168、rotating|埼玉県の首位は今年だけではなく、5年のうち3回を占めます。ただし2023年は28位で、順位は年で大きく振れます。|
|`vinegar-consumption-quantity-prefecture-gap`|1277→1781|上位が毎年入れ替わる|`vinegar-consumption-quantity` (ml) 2021〜2025: 今年1位 鹿児島県 2,447 (5位以内2回)、平均1位 鹿児島県 2,209、rotating|首位は年ごとに入れ替わり、鹿児島県の首位は2021年以来です。5年の平均では、鹿児島県が長野県をわずかに上回って最も多くなります。|
|`washing-machine-consumption-quantity-prefecture-gap`|1334→1749|今年だけ|`washing-machine-consumption-quantity` (台) 2021〜2025: 今年1位 岩手県 0.105 (5位以内1回)、平均1位 愛媛県 0.089、this-year-only|洗濯機を買った台数で岩手県が先頭に立ったのはこの5年で初めてで、それまでの4年は19位以下でした。|
|`western-food-dining-consumption-expenditure-prefecture-gap`|1189→1625|今年だけ|`western-food-dining-consumption-expenditure` (円) 2021〜2025: 今年1位 京都府 26,463 (5位以内2回)、平均1位 栃木県 19,019、rotating|京都府の首位は今年が初めてで、2021年から2023年は20位以下でした。5年を通じて多いのは栃木県です。|

## 下書き審査の指摘の処置 (2026-12-26)

blog-critic の指摘が付いた下書き (要修正 50本、合格でも重い指摘が残る 42本) と、図の年の書き方・出典の誤り 31本を直した。要修正のうち 3本 (`information-communication-coefficient-ranking`、`real-disposable-income-reversal`、`soba-udon-dining-consumption-expenditure-prefecture-gap`) は前の修正で指摘が解けていたので本文を変えていない。`review.md` は書き換えていないので、再審査はこれから。公開はしていない。

### 直していないもの

|slug|指摘|理由|
|---|---|---|
|`household-spending-prefecture-gap`|散布図の出典が「社会・人口統計体系」のまま|散布図の出典は指標の定義の出典名から作られ、図の JSON の指定が効かない|
|`vacant-house-crisis`、`vacant-housing-rate-vs-dependent-population-index`、`vacant-housing-aging-correlation`|散布図の出典に「社会・人口統計体系」が残る (2025年の値は国勢調査)|同上|

### 検査で止まるまま残るもの

|slug|止まる理由|次に要る作業|
|---|---|---|
|`cc-estat-10-wage-box-plot`、`divorces-prefecture-gap`|`STATS_TABLE_UNVERIFIED`|`data/estat/meta/` の控えを `fetch-estat-meta.mjs --full --ids 0003426933,0003411861` で取り直す|
|`municipality-count-prefecture-gap`、`pachinko-shop-density-per-10k-vs-dependent-population-index`、`railway-station-count-prefecture-gap`|本文が1,600字に届かない|問いに答える値を足せるまで字数合わせをしない|

`pachinko-shop-density-per-10k-vs-high-school-students-per` は年の書き方と図だけを直した。本文は図の値 (教員1人当たりの生徒数) を「人口に占める高校生の比率」と読んでおり、公開の前に書き直しが要る。

## 審査の結果と検収

審査は3回に分けた。最初の審査で要修正になった記事と、直した記事を合わせた112本の再審査は、合格96本、要修正16本だった。16本の主な原因は、図の出典が、その年の値を取った調査と違う名前になることだった。図を作る道具を、軸や地図の年ごとに調査名を選ぶ形に直した(`apps/admin/lib/type-chart-input.ts` の `axisSourceName`)。

最後の19本の確認は合格16本、要修正3本で、3本の指摘(地図の副題、地方税の割合の呼び方、物価の説明の1文)は親が直した。直した後の4本は審査を受け直していない。124本すべてが公開前の検査に通る。

公開後28日に、記事ごとの表示回数・掲載順位・クリックを週次レビューで読み、公開前の28日と比べる。
