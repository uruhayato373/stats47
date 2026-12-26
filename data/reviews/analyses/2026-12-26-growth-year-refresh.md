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
