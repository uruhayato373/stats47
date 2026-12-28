# 図の年が古い公開記事 (stale-data-years)

- 生成: 2026-12-26T02:58:37.714Z
- 公開記事 1057 件のうち、使う指標を snapshot から読めた記事 999 件を判定
- 図の年が指標の最新年より古い記事: **185 件**。遅れの大きい順
- 直し方: `node .claude/scripts/blog/refresh-article-data-years.mjs --slug <slug> --pull --apply` で図を最新年で作り直す → 本文の年と数値を書き直して critic を通す (`/brushup-blog` の focus `最新データ更新`)。本文がその年そのものを主題にした図だけ、取り直さず source.json に `yearPinnedReason` を書く (本文が図の年を語っていない図は図だけの食い違いなので取り直す)

| 記事 | 指標 (図の年 → 最新年) |
|---|---|
| `international-cooperation-volunteer-map` | `foreign-resident-count-per-100k` 2005 → 2020 |
| `household-survey-capital-city-vs-prefecture` | `consumption-expenditure-multi-person-households-kakei` 2014 → 2025 |
| `agriculture-output-employment-productivity-gap` | `agricultural-output` 2014 → 2024 |
| `flood-affected-rivers-prefecture-gap` | `flood-affected-rivers` 2014 → 2023 |
| `flood-damage-public-infrastructure-prefecture-gap` | `flood-damage-public-infrastructure` 2014 → 2023 |
| `flood-damage-total-prefecture-gap` | `flood-damage-total` 2014 → 2023 |
| `beef-consumption-quantity-vs-unmarried-ratio-male-45-49` | `beef-consumption-quantity` 2024 → 2025<br>`unmarried-ratio-male-45-49` 2020 → 2025 |
| `general-households-prefecture-gap` | `general-households` 2020 → 2025 |
| `gini-coefficient-disposable-income-prefecture-gap` | `gini-coefficient-disposable-income` 2019 → 2024 |
| `household-solo-vs-dualincome` | `single-person-household-ratio` 2020 → 2025 |
| `household-structure-daytime-population-gap` | `nuclear-family-households-ratio` 2020 → 2025 |
| `it-establishments-prefecture` | `total-population` 2020 → 2025 |
| `local-production-local-consumption-meat` | `beef-consumption-quantity` 2020 → 2025<br>`chicken-consumption-quantity` 2020 → 2025<br>`pork-consumption-expenditure` 2020 → 2025<br>`pork-consumption-quantity` 2020 → 2025<br>`total-population` 2020 → 2025 |
| `semiconductor-electronics-regional-map` | `manufacturing-shipment-amount` 2019 → 2024 |
| `sex-ratio-age-20-39-vs-unmarried-ratio-male-30-34` | `unmarried-ratio-male-30-34` 2020 → 2025 |
| `unmarried-rate-40years-crisis` | `total-fertility-rate` 2020 → 2024<br>`unmarried-ratio-male-30-34` 2020 → 2025 |
| `employed-people-ratio-primary-vs-per-taxpayer-taxable-income` | `per-taxpayer-taxable-income` 2020 → 2024 |
| `engel-coefficient-vs-prefectural-income` | `engel-coefficient` 2021 → 2025<br>`information-communication-coefficient` 2021 → 2025 |
| `library-museum-cultural-capital` | `japanese-population` 2020 → 2024 |
| `retail-establishments-by-prefecture` | `total-population` 2021 → 2025 |
| `aging-rate-akita-vs-okinawa` | `young-population-index` 2022 → 2025 |
| `dual-income-household-ratio-vs-persons-on-public-assistance` | `persons-on-public-assistance-per-1000` 2020 → 2023 |
| `fiscal-health-50years-trend` | `fiscal-strength-index-prefecture` 2022 → 2024<br>`total-population` 2022 → 2025 |
| `food-self-sufficiency-rate-calorie-vs-national-assessment` | `food-self-sufficiency-rate-calorie` 2021 → 2024 |
| `food-self-sufficiency-rate-calorie-vs-passport-issuance` | `food-self-sufficiency-rate-calorie` 2021 → 2024 |
| `local-allocation-tax-total-per-capita-ratio` | `total-population` 2022 → 2025 |
| `local-tax-regional-gap` | `total-population` 2022 → 2025 |
| `pachinko-shop-density-per-10k-vs-dependent-population-index` | `dependent-population-index` 2022 → 2025 |
| `prefectural-debt-future-burden` | `future-burden-ratio` 2022 → 2024<br>`population-aged-15-64-female` 2022 → 2025<br>`population-aged-15-64-male` 2022 → 2025 |
| `road-infrastructure-density` | `road-length-per-km2` 2020 → 2023 |
| `same-size-cities-expenditure-mix` | `total-population` 2022 → 2025 |
| `school-education-cost-per-pupil-elementary-vs-academic` | `academic-achievement-test-average-rate` 2022 → 2025 |
| `vacant-housing-aging-correlation` | `old-population-index` 2022 → 2025 |
| `vacant-housing-rate-vs-dependent-population-index` | `dependent-population-index` 2022 → 2025 |
| `welfare-expenses-squeeze` | `total-population` 2022 → 2025 |
| `birth-death-gap-decline` | `total-fertility-rate` 2022 → 2024 |
| `bonito-catch-prefecture` | `bonito-consumption-quantity` 2023 → 2025 |
| `dual-income-childcare-dilemma` | `total-fertility-rate` 2022 → 2024 |
| `fertility-fiscal-nexus` | `fiscal-strength-index-prefecture` 2022 → 2024<br>`total-fertility-rate` 2023 → 2024 |
| `fiscal-self-reliance-gap` | `fiscal-strength-index-prefecture` 2022 → 2024 |
| `fish-catch-vs-consumption-prefecture` | `tuna-consumption-expenditure` 2023 → 2025<br>`yellowtail-consumption-expenditure` 2023 → 2025 |
| `future-burden-ratio-extreme-gap` | `future-burden-ratio` 2022 → 2024 |
| `intellectual-crime-tokyo-kagawa-gap` | `total-population` 2023 → 2025 |
| `laspeyres-index-prefecture-vs-male-scheduled-earnings` | `laspeyres-index-prefecture` 2023 → 2025 |
| `local-government-debt-burden` | `future-burden-ratio` 2022 → 2024 |
| `manufacturing-shipment-vs-per-establishment-cities` | `manufacturing-establishments` 2023 → 2025<br>`manufacturing-shipment-amount` 2023 → 2024 |
| `nursing-care-shortage-2040` | `ratio-65-plus` 2023 → 2025 |
| `telework-rate-vs-moving-in-excess-rate` | `moving-in-excess-rate` 2022 → 2024 |
| `accommodation-expenditure-ranking` | `accommodation-consumption-expenditure` 2024 → 2025 |
| `annual-sales-amount-prefecture-gap` | `annual-sales-amount` 2022 → 2023 |

ほか 135 件 (全件は stale-data-years.json)

## 公表済みなのに古い年のままの記事 (公表暦)

- 基準日 2026-12-26。公表暦 (`data/surveys/release-calendar/release-calendar.json`) の 11 調査について、公表月の翌月 1 日から公表済みとみなす。指標の調査が 1 つでも公表暦に無い図は判定しない
- 該当する記事: **241 件**。うち指標の年次更新が先 (`ingest-metric`) の指標 97 件、記事の更新だけで済む行 (`refresh-article`) 188 件
- 順番: 先に `ingest-metric` の指標を公表済みの年まで取り込み、次に記事の数値と図を最新年にする (上の直し方)。検索実績のある既存 URL を新規記事より先にする

| 記事 | 指標 (図の年 / サイトの最新年 / 公表済みの年・次の作業) |
|---|---|
| `international-cooperation-volunteer-map` | `foreign-resident-count-per-100k` 2005 / 2020 / 2025・ingest-metric |
| `household-survey-capital-city-vs-prefecture` | `consumption-expenditure-multi-person-households-kakei` 2014 / 2025 / 2025・refresh-article |
| `high-school-teacher-annual-income-vs-new-graduate-starting` | `new-graduate-starting-salary-college-male` 2019 / 2019 / 2025・ingest-metric<br>`high-school-teacher-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `convenience-store-count-commercial-vs-ratio-of-general` | `ratio-of-general-households-to-national` 2020 / 2020 / 2025・ingest-metric |
| `foreign-population-growth-rate` | `foreign-resident-count-per-100k` 2020 / 2020 / 2025・ingest-metric |
| `foreign-resident-count-per-100k-vs-census-population-change` | `foreign-resident-count-per-100k` 2020 / 2020 / 2025・ingest-metric |
| `general-households-prefecture-gap` | `general-households` 2020 / 2025 / 2025・refresh-article |
| `household-solo-vs-dualincome` | `single-person-household-ratio` 2020 / 2025 / 2025・refresh-article |
| `household-structure-daytime-population-gap` | `nuclear-family-households-ratio` 2020 / 2025 / 2025・refresh-article |
| `local-production-local-consumption-meat` | `beef-consumption-quantity` 2020 / 2025 / 2025・refresh-article<br>`chicken-consumption-quantity` 2020 / 2025 / 2025・refresh-article<br>`pork-consumption-expenditure` 2020 / 2025 / 2025・refresh-article<br>`pork-consumption-quantity` 2020 / 2025 / 2025・refresh-article<br>`total-population` 2020 / 2025 / 2024・refresh-article |
| `population-migration-tokyo-concentration` | `social-increase-rate` 2019 / 2019 / 2024・ingest-metric |
| `unmarried-rate-40years-crisis` | `total-fertility-rate` 2020 / 2024 / 2025・ingest-metric |
| `engel-coefficient-vs-prefectural-income` | `engel-coefficient` 2021 / 2025 / 2025・refresh-article<br>`information-communication-coefficient` 2021 / 2025 / 2025・refresh-article<br>`per-capita-prefectural-income-h27` 2021 / 2021 / 2023・ingest-metric |
| `it-establishments-prefecture` | `total-population` 2020 / 2025 / 2024・refresh-article |
| `library-museum-cultural-capital` | `japanese-population` 2020 / 2024 / 2024・refresh-article |
| `birth-death-gap-decline` | `marriages-per-total-population` 2022 / 2022 / 2025・ingest-metric<br>`total-fertility-rate` 2022 / 2024 / 2025・ingest-metric |
| `dual-income-childcare-dilemma` | `total-fertility-rate` 2022 / 2024 / 2025・ingest-metric |
| `engineer-telework-prefecture` | `software-engineer-annual-income` 2022 / 2023 / 2025・ingest-metric |
| `female-scheduled-earnings-prefecture-gap` | `female-scheduled-earnings` 2022 / 2023 / 2025・ingest-metric |
| `marriage-divorce-okinawa` | `divorces-per-total-population` 2022 / 2022 / 2025・ingest-metric<br>`marriages-per-total-population` 2022 / 2022 / 2025・ingest-metric |
| `retail-establishments-by-prefecture` | `total-population` 2021 / 2025 / 2024・refresh-article |
| `accidental-deaths-per-100k-prefecture-gap` | `accidental-deaths-per-100k` 2023 / 2023 / 2025・ingest-metric |
| `advancement-plus-employment-rate-prefecture` | `high-school-advancement-rate` 2023 / 2023 / 2025・ingest-metric<br>`high-school-graduates-job-ratio` 2023 / 2023 / 2025・ingest-metric |
| `aging-rate-akita-vs-okinawa` | `aging-index` 2022 / 2022 / 2024・ingest-metric<br>`young-population-index` 2022 / 2025 / 2024・refresh-article |
| `ai-claude-code-pref-analysis` | `per-capita-prefectural-income-h27` 2021 / 2021 / 2023・ingest-metric |
| `architect-annual-income-prefecture-gap` | `architect-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `associate-professor-annual-income-prefecture-gap` | `associate-professor-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `auto-mechanic-annual-income-prefecture-gap` | `auto-mechanic-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `average-age-of-first-marriage-wife-prefecture-gap` | `average-age-of-first-marriage-wife` 2023 / 2023 / 2025・ingest-metric |
| `average-height-primary-school-fifth-grade-male-vs-avg` | `average-height-primary-school-fifth-grade-male` 2023 / 2023 / 2025・ingest-metric<br>`avg-height-high-school-2nd-male` 2023 / 2023 / 2025・ingest-metric |
| `average-height-primary-school-fifth-grade-male-vs-other` | `average-height-primary-school-fifth-grade-male` 2023 / 2023 / 2025・ingest-metric |
| `avg-height-high-school-2nd-male` | `avg-height-high-school-2nd-male` 2023 / 2023 / 2025・ingest-metric |
| `avg-height-high-school-2nd-male-vs-fish-pickled-consumption` | `avg-height-high-school-2nd-male` 2023 / 2023 / 2025・ingest-metric<br>`fish-pickled-consumption-expenditure` 2024 / 2025 / 2025・refresh-article |
| `avg-height-high-school-2nd-male-vs-floor-area-new-owner` | `avg-height-high-school-2nd-male` 2023 / 2023 / 2025・ingest-metric |
| `avg-height-high-school-2nd-male-vs-rice-cracker-consumption` | `avg-height-high-school-2nd-male` 2023 / 2023 / 2025・ingest-metric<br>`rice-cracker-consumption-expenditure` 2024 / 2025 / 2025・refresh-article |
| `bonito-catch-prefecture` | `bonito-consumption-quantity` 2023 / 2025 / 2025・refresh-article |
| `bread-consumption-expenditure-vs-high-school-advancement` | `high-school-advancement-rate` 2023 / 2023 / 2025・ingest-metric<br>`bread-consumption-expenditure` 2024 / 2025 / 2025・refresh-article |
| `carpenter-income-prefecture-gap` | `carpenter-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `cc-estat-07-birthrate-line` | `total-fertility-rate` 2023 / 2024 / 2025・ingest-metric |
| `cc-estat-10-wage-box-plot` | `regular-cash-salary-male` 2023 / 2024 / 2025・ingest-metric |
| `childcare-friendly-prefecture-ranking` | `total-fertility-rate` 2023 / 2024 / 2025・ingest-metric |
| `crude-birth-rate-prefecture-gap` | `crude-birth-rate` 2023 / 2023 / 2025・ingest-metric |
| `deaths-cerebrovascular-disease-prefecture-gap` | `deaths-cerebrovascular-disease` 2023 / 2023 / 2025・ingest-metric |
| `deaths-hypertensive-diseases-prefecture-gap` | `deaths-hypertensive-diseases` 2023 / 2023 / 2025・ingest-metric |
| `deaths-lifestyle-diseases-prefecture-gap` | `deaths-lifestyle-diseases` 2023 / 2023 / 2025・ingest-metric |
| `delivery-hospital-count-prefecture-gap` | `delivery-hospital-count` 2023 / 2023 / 2025・ingest-metric |
| `dental-clinic-count-prefecture-gap` | `dental-clinic-count` 2023 / 2024 / 2025・ingest-metric |
| `dental-hygienist-income-prefecture-gap` | `dental-hygienist-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `dentist-income-prefecture-gap` | `dentist-annual-income` 2023 / 2023 / 2025・ingest-metric |
| `designer-annual-income-prefecture-gap` | `designer-annual-income` 2023 / 2023 / 2025・ingest-metric |

ほか 191 件 (全件は stale-data-years.json の releaseDue)
