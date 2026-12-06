# ページ品質監査 Latest — 2026-12-06

- モード: full / 対象 9444 URL / commit 61cd7fed96d4b096a83cf70e722d3bf794ebd91a
- 違反: **error 25 / warning 2001**

## テンプレート別集計

| テンプレート | URL数 | error | warning |
|---|---|---|---|
| home | 1 | 0 | 5 |
| ranking | 2507 | 0 | 72 |
| prefecture-list | 1 | 0 | 5 |
| theme | 57 | 0 | 15 |
| geo-analysis | 238 | 2 | 15 |
| other | 1331 | 0 | 90 |
| prefecture-detail | 2538 | 10 | 510 |
| blog | 1 | 0 | 3 |
| blog-article | 863 | 13 | 919 |
| category | 17 | 0 | 23 |
| survey | 149 | 0 | 89 |
| municipality | 1741 | 0 | 255 |

## 違反の詳細

上位 100 件 (error を先に) / 全 2026 件。全件は R2 `state/page-quality/latest.json` (`npm run state:pull -- page-quality`)。

| URL | metric | 実測 | 前回 | 閾値 | 種別 |
|---|---|---|---|---|---|
| `/geo` | console_errors (absolute) | 3 | - | <= 0 | 🚨 |
| `/geo` | page_errors (absolute) | 3 | - | <= 0 | 🚨 |
| `/areas/09000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/11000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/17000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/22000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/28000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/29000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/33000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/34000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/37000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/43000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/blog/depopulation-area-medical-facilities` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/household-spending-before-after-inflation` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/international-cooperation-volunteer-map` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/per-capita-income-gap` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/population-migration-tokyo-concentration` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/precipitation-snow-regional-gap` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/prefecture-salary-gap-career` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/prefecture-salary-remote-gap` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/public-phone-count-gap` | broken_images (absolute) | 1 | - | <= 0 | 🚨 |
| `/blog/purchasing-power-adjusted` | broken_images (absolute) | 2 | - | <= 0 | 🚨 |
| `/blog/retail-establishments-by-prefecture` | broken_images (absolute) | 2 | - | <= 0 | 🚨 |
| `/blog/temperature-extremes-map` | broken_images (absolute) | 2 | - | <= 0 | 🚨 |
| `/blog/vacant-house-crisis` | broken_images (absolute) | 2 | - | <= 0 | 🚨 |
| `/` | duplicate_link_ratio (absolute) | 0.2928 | - | <= 0.15 | ⚠️ |
| `/` | small_tap_targets (absolute) | 72 | - | <= 5 | ⚠️ |
| `/` | cls (absolute) | 0.42365811466277725 | - | <= 0.25 | ⚠️ |
| `/` | a11y_violations (absolute) | 3 | - | <= 0 | ⚠️ |
| `/` | mobile_page_height (absolute) | 4483 | - | <= 4300 | ⚠️ |
| `/ranking` | duplicate_link_ratio (absolute) | 0.2441 | - | <= 0.15 | ⚠️ |
| `/ranking` | small_tap_targets (absolute) | 22 | - | <= 5 | ⚠️ |
| `/ranking` | a11y_violations (absolute) | 3 | - | <= 0 | ⚠️ |
| `/areas` | duplicate_link_ratio (absolute) | 0.2813 | - | <= 0.15 | ⚠️ |
| `/areas` | small_tap_targets (absolute) | 68 | - | <= 5 | ⚠️ |
| `/areas` | cls (absolute) | 0.41130565695097104 | - | <= 0.25 | ⚠️ |
| `/areas` | a11y_violations (absolute) | 4 | - | <= 0 | ⚠️ |
| `/areas` | mobile_page_height (absolute) | 3048 | - | <= 2600 | ⚠️ |
| `/themes` | small_tap_targets (absolute) | 21 | - | <= 5 | ⚠️ |
| `/themes` | a11y_violations (absolute) | 3 | - | <= 0 | ⚠️ |
| `/themes` | mobile_page_height (absolute) | 21438 | - | <= 19900 | ⚠️ |
| `/geo` | html_bytes (absolute) | 1985710 | - | <= 900000 | ⚠️ |
| `/geo` | rsc_bytes (absolute) | 952606 | - | <= 500000 | ⚠️ |
| `/geo` | small_tap_targets (absolute) | 21 | - | <= 5 | ⚠️ |
| `/geo` | a11y_violations (absolute) | 1 | - | <= 0 | ⚠️ |
| `/geo/compare` | small_tap_targets (absolute) | 29 | - | <= 5 | ⚠️ |
| `/geo/compare` | a11y_violations (absolute) | 4 | - | <= 0 | ⚠️ |
| `/geo/data-catalog` | duplicate_link_ratio (absolute) | 0.1527 | - | <= 0.15 | ⚠️ |
| `/geo/layers/population-mesh` | cls (absolute) | 0.4025976940116839 | - | <= 0.25 | ⚠️ |
| `/geo/population-land-price` | small_tap_targets (absolute) | 92 | - | <= 5 | ⚠️ |
| `/geo/population-land-price` | a11y_violations (absolute) | 2 | - | <= 0 | ⚠️ |
| `/geo/population-land-price` | mobile_page_height (absolute) | 9177 | - | <= 8900 | ⚠️ |
| `/geo/population-flood-risk/15/overlap` | small_tap_targets (absolute) | 93 | - | <= 5 | ⚠️ |
| `/geo/population-flood-risk/15/overlap` | cls (absolute) | 0.3983069589289861 | - | <= 0.25 | ⚠️ |
| `/geo/population-flood-risk/15/overlap` | a11y_violations (absolute) | 2 | - | <= 0 | ⚠️ |
| `/geo/datasets/A31b` | html_bytes (absolute) | 3301129 | - | <= 900000 | ⚠️ |
| `/about` | small_tap_targets (absolute) | 34 | - | <= 5 | ⚠️ |
| `/about` | a11y_violations (absolute) | 5 | - | <= 0 | ⚠️ |
| `/products` | small_tap_targets (absolute) | 21 | - | <= 5 | ⚠️ |
| `/products` | a11y_violations (absolute) | 2 | - | <= 0 | ⚠️ |
| `/products/data-p-01` | small_tap_targets (absolute) | 25 | - | <= 5 | ⚠️ |
| `/products/kindle-k-s1-01` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-02` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-03` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-04` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-05` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-06` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-07` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-08` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-09` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-10` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-11` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-12` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/products/kindle-k-s1-13` | ad_duplicate_count (absolute) | 1 | - | <= 0 | ⚠️ |
| `/privacy` | small_tap_targets (absolute) | 28 | - | <= 5 | ⚠️ |
| `/privacy` | a11y_violations (absolute) | 3 | - | <= 0 | ⚠️ |
| `/terms` | small_tap_targets (absolute) | 21 | - | <= 5 | ⚠️ |
| `/terms` | a11y_violations (absolute) | 4 | - | <= 0 | ⚠️ |
| `/themes/population-dynamics` | html_bytes (absolute) | 1193250 | - | <= 900000 | ⚠️ |
| `/themes/population-dynamics` | rsc_bytes (absolute) | 841333 | - | <= 500000 | ⚠️ |
| `/themes/population-dynamics` | small_tap_targets (absolute) | 52 | - | <= 5 | ⚠️ |
| `/themes/population-dynamics` | a11y_violations (absolute) | 4 | - | <= 0 | ⚠️ |
| `/themes/healthcare` | html_bytes (absolute) | 1199923 | - | <= 900000 | ⚠️ |
| `/themes/safety` | html_bytes (absolute) | 1012849 | - | <= 900000 | ⚠️ |
| `/themes/education-culture` | html_bytes (absolute) | 946694 | - | <= 900000 | ⚠️ |
| `/themes/roads` | html_bytes (absolute) | 1021003 | - | <= 900000 | ⚠️ |
| `/themes/freight-logistics` | html_bytes (absolute) | 1136386 | - | <= 900000 | ⚠️ |
| `/themes/household-food-spending` | html_bytes (absolute) | 3417891 | - | <= 900000 | ⚠️ |
| `/themes/household-food-spending` | dom_nodes (absolute) | 4275 | - | <= 4000 | ⚠️ |
| `/themes/household-food-spending` | duplicate_link_ratio (absolute) | 0.2108 | - | <= 0.15 | ⚠️ |
| `/areas/01000` | html_bytes (absolute) | 1175213 | - | <= 900000 | ⚠️ |
| `/areas/01000` | rsc_bytes (absolute) | 566532 | - | <= 500000 | ⚠️ |
| `/areas/02000` | html_bytes (absolute) | 1053648 | - | <= 900000 | ⚠️ |
| `/areas/03000` | html_bytes (absolute) | 1044153 | - | <= 900000 | ⚠️ |
| `/areas/04000` | html_bytes (absolute) | 1041402 | - | <= 900000 | ⚠️ |
| `/areas/05000` | html_bytes (absolute) | 1031278 | - | <= 900000 | ⚠️ |
| `/areas/06000` | html_bytes (absolute) | 1042294 | - | <= 900000 | ⚠️ |
| `/areas/07000` | html_bytes (absolute) | 1064387 | - | <= 900000 | ⚠️ |
| `/areas/07000` | degraded_images (absolute) | 1 | - | <= 0 | ⚠️ |
| `/areas/08000` | html_bytes (absolute) | 1053908 | - | <= 900000 | ⚠️ |

## 代表URLのスクショ (先週比の変化)

| テンプレート | 端末 | 先週比 | スクショ |
|---|---|---|---|
| home | mobile-390 | 2% | [home-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/home-mobile-390.webp) |
| home | sm-640 | 1% | [home-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-sm-640.png) |
| home | tablet-768 | 1% | [home-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/home-tablet-768.webp) |
| home | rail-992 | 1% | [home-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-rail-992.png) |
| home | laptop-1024 | 1% | [home-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-laptop-1024.png) |
| home | desktop-1440 | 1% | [home-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/home-desktop-1440.webp) |
| home | wide-1920 | 1% | [home-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--index-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--index-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--index-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-wide-1920.png) |
| prefecture-list | mobile-390 | 0% | [prefecture-list-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-list-mobile-390.webp) |
| prefecture-list | sm-640 | 0% | [prefecture-list-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-sm-640.png) |
| prefecture-list | tablet-768 | 0% | [prefecture-list-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-list-tablet-768.webp) |
| prefecture-list | rail-992 | 0% | [prefecture-list-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-rail-992.png) |
| prefecture-list | laptop-1024 | 0% | [prefecture-list-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-laptop-1024.png) |
| prefecture-list | desktop-1440 | 0% | [prefecture-list-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-list-desktop-1440.webp) |
| prefecture-list | wide-1920 | 0% | [prefecture-list-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-wide-1920.png) |
| theme | mobile-390 | 0% | [theme--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme--index-mobile-390.webp) |
| theme | sm-640 | 0% | [theme--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-sm-640.png) |
| theme | tablet-768 | 0% | [theme--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme--index-tablet-768.webp) |
| theme | rail-992 | 0% | [theme--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-rail-992.png) |
| theme | laptop-1024 | 0% | [theme--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-laptop-1024.png) |
| theme | desktop-1440 | 0% | [theme--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme--index-desktop-1440.webp) |
| theme | wide-1920 | 0% | [theme--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--compare-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--compare-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--compare-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--compare-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--compare-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--compare-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--compare-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--compare-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--compare-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--compare-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--layer-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--layer-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--layer-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--layer-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--layer-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--layer-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--layer-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--layer-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--layer-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--layer-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--analysis-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--analysis-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--analysis-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--analysis-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--analysis-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--analysis-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--analysis-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--analysis-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--analysis-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--analysis-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--analysis-pref-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--analysis-pref-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--analysis-pref-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--analysis-pref-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--analysis-pref-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--analysis-pref-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--analysis-pref-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--analysis-pref-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--analysis-pref-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--analysis-pref-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--dataset-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--dataset-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--dataset-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-sm-640.png) |
| geo-analysis | tablet-768 | 1% | [geo-analysis--dataset-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--dataset-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--dataset-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--dataset-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--dataset-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/geo-analysis--dataset-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--dataset-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-wide-1920.png) |
| other | mobile-390 | 0% | [other--about-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--about-mobile-390.webp) |
| other | sm-640 | 0% | [other--about-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-sm-640.png) |
| other | tablet-768 | 0% | [other--about-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--about-tablet-768.webp) |
| other | rail-992 | 0% | [other--about-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-rail-992.png) |
| other | laptop-1024 | 0% | [other--about-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--about-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--about-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--about-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-wide-1920.png) |
| other | mobile-390 | 0% | [other--products-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--products-mobile-390.webp) |
| other | sm-640 | 0% | [other--products-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-sm-640.png) |
| other | tablet-768 | 0% | [other--products-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--products-tablet-768.webp) |
| other | rail-992 | 0% | [other--products-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-rail-992.png) |
| other | laptop-1024 | 0% | [other--products-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--products-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--products-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--products-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-wide-1920.png) |
| other | mobile-390 | 0% | [other--product-item-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--product-item-mobile-390.webp) |
| other | sm-640 | 0% | [other--product-item-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-sm-640.png) |
| other | tablet-768 | 0% | [other--product-item-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--product-item-tablet-768.webp) |
| other | rail-992 | 0% | [other--product-item-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-rail-992.png) |
| other | laptop-1024 | 0% | [other--product-item-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-laptop-1024.png) |
| other | desktop-1440 | 比較元なし | [other--product-item-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--product-item-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--product-item-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-wide-1920.png) |
| other | mobile-390 | 0% | [other--privacy-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--privacy-mobile-390.webp) |
| other | sm-640 | 0% | [other--privacy-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-sm-640.png) |
| other | tablet-768 | 0% | [other--privacy-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--privacy-tablet-768.webp) |
| other | rail-992 | 0% | [other--privacy-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-rail-992.png) |
| other | laptop-1024 | 0% | [other--privacy-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--privacy-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--privacy-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--privacy-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-wide-1920.png) |
| other | mobile-390 | 0% | [other--terms-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--terms-mobile-390.webp) |
| other | sm-640 | 0% | [other--terms-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-sm-640.png) |
| other | tablet-768 | 0% | [other--terms-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--terms-tablet-768.webp) |
| other | rail-992 | 0% | [other--terms-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-rail-992.png) |
| other | laptop-1024 | 0% | [other--terms-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--terms-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--terms-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--terms-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-wide-1920.png) |
| theme | mobile-390 | 0% | [theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme-mobile-390.webp) |
| theme | sm-640 | 0% | [theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-sm-640.png) |
| theme | tablet-768 | 0% | [theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme-tablet-768.webp) |
| theme | rail-992 | 0% | [theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-rail-992.png) |
| theme | laptop-1024 | 0% | [theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-laptop-1024.png) |
| theme | desktop-1440 | 0% | [theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme-desktop-1440.webp) |
| theme | wide-1920 | 0% | [theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-wide-1920.png) |
| theme | mobile-390 | 0% | [theme--real-income-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme--real-income-mobile-390.webp) |
| theme | sm-640 | 0% | [theme--real-income-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-sm-640.png) |
| theme | tablet-768 | 0% | [theme--real-income-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme--real-income-tablet-768.webp) |
| theme | rail-992 | 0% | [theme--real-income-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-rail-992.png) |
| theme | laptop-1024 | 0% | [theme--real-income-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-laptop-1024.png) |
| theme | desktop-1440 | 0% | [theme--real-income-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/theme--real-income-desktop-1440.webp) |
| theme | wide-1920 | 0% | [theme--real-income-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-wide-1920.png) |
| prefecture-detail | mobile-390 | 0% | [prefecture-detail--hokkaido-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--hokkaido-mobile-390.webp) |
| prefecture-detail | sm-640 | 0% | [prefecture-detail--hokkaido-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-sm-640.png) |
| prefecture-detail | tablet-768 | 0% | [prefecture-detail--hokkaido-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--hokkaido-tablet-768.webp) |
| prefecture-detail | rail-992 | 0% | [prefecture-detail--hokkaido-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-rail-992.png) |
| prefecture-detail | laptop-1024 | 0% | [prefecture-detail--hokkaido-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 0% | [prefecture-detail--hokkaido-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--hokkaido-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 0% | [prefecture-detail--hokkaido-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-wide-1920.png) |
| prefecture-detail | mobile-390 | 0% | [prefecture-detail-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail-mobile-390.webp) |
| prefecture-detail | sm-640 | 0% | [prefecture-detail-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-sm-640.png) |
| prefecture-detail | tablet-768 | 0% | [prefecture-detail-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail-tablet-768.webp) |
| prefecture-detail | rail-992 | 0% | [prefecture-detail-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-rail-992.png) |
| prefecture-detail | laptop-1024 | 0% | [prefecture-detail-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 0% | [prefecture-detail-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 0% | [prefecture-detail-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-wide-1920.png) |
| prefecture-detail | mobile-390 | 0% | [prefecture-detail--okinawa-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--okinawa-mobile-390.webp) |
| prefecture-detail | sm-640 | 0% | [prefecture-detail--okinawa-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-sm-640.png) |
| prefecture-detail | tablet-768 | 0% | [prefecture-detail--okinawa-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--okinawa-tablet-768.webp) |
| prefecture-detail | rail-992 | 0% | [prefecture-detail--okinawa-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-rail-992.png) |
| prefecture-detail | laptop-1024 | 0% | [prefecture-detail--okinawa-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 0% | [prefecture-detail--okinawa-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--okinawa-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 0% | [prefecture-detail--okinawa-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-wide-1920.png) |
| prefecture-detail | mobile-390 | 0% | [prefecture-detail--theme-geo-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-geo-mobile-390.webp) |
| prefecture-detail | sm-640 | 0% | [prefecture-detail--theme-geo-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-sm-640.png) |
| prefecture-detail | tablet-768 | 0% | [prefecture-detail--theme-geo-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-geo-tablet-768.webp) |
| prefecture-detail | rail-992 | 0% | [prefecture-detail--theme-geo-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-rail-992.png) |
| prefecture-detail | laptop-1024 | 0% | [prefecture-detail--theme-geo-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 0% | [prefecture-detail--theme-geo-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-geo-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 0% | [prefecture-detail--theme-geo-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-wide-1920.png) |
| prefecture-detail | mobile-390 | 0% | [prefecture-detail--theme-population-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-population-mobile-390.webp) |
| prefecture-detail | sm-640 | 0% | [prefecture-detail--theme-population-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-sm-640.png) |
| prefecture-detail | tablet-768 | 0% | [prefecture-detail--theme-population-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-population-tablet-768.webp) |
| prefecture-detail | rail-992 | 0% | [prefecture-detail--theme-population-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-rail-992.png) |
| prefecture-detail | laptop-1024 | 0% | [prefecture-detail--theme-population-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 0% | [prefecture-detail--theme-population-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-population-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 0% | [prefecture-detail--theme-population-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-wide-1920.png) |
| prefecture-detail | mobile-390 | 0% | [prefecture-detail--theme-care-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-care-mobile-390.webp) |
| prefecture-detail | sm-640 | 0% | [prefecture-detail--theme-care-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-sm-640.png) |
| prefecture-detail | tablet-768 | 0% | [prefecture-detail--theme-care-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-care-tablet-768.webp) |
| prefecture-detail | rail-992 | 0% | [prefecture-detail--theme-care-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-rail-992.png) |
| prefecture-detail | laptop-1024 | 0% | [prefecture-detail--theme-care-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 0% | [prefecture-detail--theme-care-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/prefecture-detail--theme-care-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 0% | [prefecture-detail--theme-care-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-wide-1920.png) |
| ranking | mobile-390 | 5% | [ranking--single-year-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--single-year-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--single-year-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--single-year-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--single-year-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--single-year-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--single-year-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--single-year-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--single-year-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--single-year-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--old-2years-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--old-2years-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--old-2years-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--old-2years-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--old-2years-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--old-2years-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--old-2years-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--old-2years-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--old-2years-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--old-2years-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--kakei-city-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--kakei-city-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--kakei-city-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--kakei-city-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--kakei-city-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--kakei-city-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--kakei-city-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--kakei-city-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--kakei-city-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--kakei-city-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--negative-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--negative-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--negative-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--negative-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--negative-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--negative-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-rail-992.png) |
| ranking | laptop-1024 | 比較元なし | [ranking--negative-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--negative-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--negative-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--negative-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--long-title-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--long-title-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--long-title-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--long-title-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--long-title-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--long-title-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--long-title-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--long-title-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking--long-title-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--long-title-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/ranking-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-wide-1920.png) |
| blog | mobile-390 | 0% | [blog-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-mobile-390.webp) |
| blog | sm-640 | 0% | [blog-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-sm-640.png) |
| blog | tablet-768 | 0% | [blog-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-tablet-768.webp) |
| blog | rail-992 | 0% | [blog-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-rail-992.png) |
| blog | laptop-1024 | 0% | [blog-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-laptop-1024.png) |
| blog | desktop-1440 | 0% | [blog-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-desktop-1440.webp) |
| blog | wide-1920 | 0% | [blog-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-wide-1920.png) |
| blog-article | mobile-390 | 0% | [blog-article-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-article-mobile-390.webp) |
| blog-article | sm-640 | 0% | [blog-article-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-sm-640.png) |
| blog-article | tablet-768 | 0% | [blog-article-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-article-tablet-768.webp) |
| blog-article | rail-992 | 0% | [blog-article-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-rail-992.png) |
| blog-article | laptop-1024 | 0% | [blog-article-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-laptop-1024.png) |
| blog-article | desktop-1440 | 0% | [blog-article-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-article-desktop-1440.webp) |
| blog-article | wide-1920 | 0% | [blog-article-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-wide-1920.png) |
| blog-article | mobile-390 | 9% | [blog-article--charts-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-article--charts-mobile-390.webp) |
| blog-article | sm-640 | 0% | [blog-article--charts-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-sm-640.png) |
| blog-article | tablet-768 | 0% | [blog-article--charts-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-article--charts-tablet-768.webp) |
| blog-article | rail-992 | 0% | [blog-article--charts-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-rail-992.png) |
| blog-article | laptop-1024 | 0% | [blog-article--charts-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-laptop-1024.png) |
| blog-article | desktop-1440 | 1% | [blog-article--charts-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/blog-article--charts-desktop-1440.webp) |
| blog-article | wide-1920 | 0% | [blog-article--charts-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-wide-1920.png) |
| category | mobile-390 | 1% | [category--landweather-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/category--landweather-mobile-390.webp) |
| category | sm-640 | 1% | [category--landweather-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-sm-640.png) |
| category | tablet-768 | 1% | [category--landweather-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/category--landweather-tablet-768.webp) |
| category | rail-992 | 1% | [category--landweather-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-rail-992.png) |
| category | laptop-1024 | 0% | [category--landweather-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-laptop-1024.png) |
| category | desktop-1440 | 1% | [category--landweather-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/category--landweather-desktop-1440.webp) |
| category | wide-1920 | 0% | [category--landweather-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-wide-1920.png) |
| category | mobile-390 | 1% | [category-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/category-mobile-390.webp) |
| category | sm-640 | 1% | [category-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-sm-640.png) |
| category | tablet-768 | 1% | [category-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/category-tablet-768.webp) |
| category | rail-992 | 1% | [category-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-rail-992.png) |
| category | laptop-1024 | 0% | [category-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-laptop-1024.png) |
| category | desktop-1440 | 1% | [category-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/category-desktop-1440.webp) |
| category | wide-1920 | 0% | [category-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-wide-1920.png) |
| survey | mobile-390 | 1% | [survey--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey--index-mobile-390.webp) |
| survey | sm-640 | 0% | [survey--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-sm-640.png) |
| survey | tablet-768 | 0% | [survey--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey--index-tablet-768.webp) |
| survey | rail-992 | 0% | [survey--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-rail-992.png) |
| survey | laptop-1024 | 0% | [survey--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-laptop-1024.png) |
| survey | desktop-1440 | 0% | [survey--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey--index-desktop-1440.webp) |
| survey | wide-1920 | 0% | [survey--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-wide-1920.png) |
| survey | mobile-390 | 0% | [survey-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey-mobile-390.webp) |
| survey | sm-640 | 1% | [survey-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-sm-640.png) |
| survey | tablet-768 | 1% | [survey-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey-tablet-768.webp) |
| survey | rail-992 | 0% | [survey-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-rail-992.png) |
| survey | laptop-1024 | 0% | [survey-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-laptop-1024.png) |
| survey | desktop-1440 | 0% | [survey-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey-desktop-1440.webp) |
| survey | wide-1920 | 0% | [survey-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-wide-1920.png) |
| survey | mobile-390 | 0% | [survey--police-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey--police-mobile-390.webp) |
| survey | sm-640 | 0% | [survey--police-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-sm-640.png) |
| survey | tablet-768 | 0% | [survey--police-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey--police-tablet-768.webp) |
| survey | rail-992 | 0% | [survey--police-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-rail-992.png) |
| survey | laptop-1024 | 0% | [survey--police-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-laptop-1024.png) |
| survey | desktop-1440 | 0% | [survey--police-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/survey--police-desktop-1440.webp) |
| survey | wide-1920 | 0% | [survey--police-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-wide-1920.png) |
| municipality | mobile-390 | 0% | [municipality--designated-city-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality--designated-city-mobile-390.webp) |
| municipality | sm-640 | 0% | [municipality--designated-city-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-sm-640.png) |
| municipality | tablet-768 | 0% | [municipality--designated-city-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality--designated-city-tablet-768.webp) |
| municipality | rail-992 | 0% | [municipality--designated-city-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-rail-992.png) |
| municipality | laptop-1024 | 0% | [municipality--designated-city-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-laptop-1024.png) |
| municipality | desktop-1440 | 0% | [municipality--designated-city-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality--designated-city-desktop-1440.webp) |
| municipality | wide-1920 | 0% | [municipality--designated-city-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-wide-1920.png) |
| municipality | mobile-390 | 1% | [municipality-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality-mobile-390.webp) |
| municipality | sm-640 | 0% | [municipality-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-sm-640.png) |
| municipality | tablet-768 | 0% | [municipality-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality-tablet-768.webp) |
| municipality | rail-992 | 0% | [municipality-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-rail-992.png) |
| municipality | laptop-1024 | 0% | [municipality-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-laptop-1024.png) |
| municipality | desktop-1440 | 0% | [municipality-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality-desktop-1440.webp) |
| municipality | wide-1920 | 0% | [municipality-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-wide-1920.png) |
| municipality | mobile-390 | 0% | [municipality--village-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality--village-mobile-390.webp) |
| municipality | sm-640 | 0% | [municipality--village-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-sm-640.png) |
| municipality | tablet-768 | 0% | [municipality--village-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality--village-tablet-768.webp) |
| municipality | rail-992 | 0% | [municipality--village-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-rail-992.png) |
| municipality | laptop-1024 | 0% | [municipality--village-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-laptop-1024.png) |
| municipality | desktop-1440 | 0% | [municipality--village-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/municipality--village-desktop-1440.webp) |
| municipality | wide-1920 | 0% | [municipality--village-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-wide-1920.png) |
| other | mobile-390 | 0% | [other--japan-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--japan-mobile-390.webp) |
| other | sm-640 | 0% | [other--japan-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-sm-640.png) |
| other | tablet-768 | 0% | [other--japan-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--japan-tablet-768.webp) |
| other | rail-992 | 0% | [other--japan-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-rail-992.png) |
| other | laptop-1024 | 0% | [other--japan-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--japan-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--japan-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--japan-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-theme-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-theme-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-theme-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-ranking-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-ranking-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-ranking-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-wide-1920.png) |
| other | mobile-390 | 5% | [other--municipalities-ranking-product-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-ranking-product-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-ranking-product-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-ranking-product-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-ranking-product-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-ranking-product-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-ranking-product-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-ranking-product-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-ranking-product-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-ranking-product-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-pref-ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-pref-ranking-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-pref-ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-pref-ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-pref-ranking-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-pref-ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-pref-ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-pref-ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-pref-ranking-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-pref-ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-wide-1920.png) |
| other | mobile-390 | 0% | [other-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other-mobile-390.webp) |
| other | sm-640 | 0% | [other-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-sm-640.png) |
| other | tablet-768 | 0% | [other-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other-tablet-768.webp) |
| other | rail-992 | 0% | [other-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-rail-992.png) |
| other | laptop-1024 | 0% | [other-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-laptop-1024.png) |
| other | desktop-1440 | 0% | [other-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other-desktop-1440.webp) |
| other | wide-1920 | 0% | [other-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-pref-ranking-tokyo-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-pref-ranking-tokyo-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-pref-ranking-tokyo-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-pref-ranking-tokyo-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-pref-ranking-tokyo-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-pref-ranking-tokyo-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-pref-ranking-tokyo-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-pref-ranking-tokyo-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--municipalities-pref-ranking-tokyo-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-pref-ranking-tokyo-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-wide-1920.png) |
| other | mobile-390 | 0% | [other--japan-theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--japan-theme-mobile-390.webp) |
| other | sm-640 | 0% | [other--japan-theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-sm-640.png) |
| other | tablet-768 | 0% | [other--japan-theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--japan-theme-tablet-768.webp) |
| other | rail-992 | 0% | [other--japan-theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-rail-992.png) |
| other | laptop-1024 | 0% | [other--japan-theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--japan-theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--japan-theme-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--japan-theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-wide-1920.png) |
| other | mobile-390 | 0% | [other--search-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--search-mobile-390.webp) |
| other | sm-640 | 0% | [other--search-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-sm-640.png) |
| other | tablet-768 | 0% | [other--search-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--search-tablet-768.webp) |
| other | rail-992 | 0% | [other--search-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-rail-992.png) |
| other | laptop-1024 | 0% | [other--search-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--search-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-06/other--search-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--search-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-wide-1920.png) |

## UI 指摘の場所

- `/`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 3 箇所)
- `/ranking`
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 3 箇所)
  - a11y: link-name (serious, 2 箇所)
- `/areas`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: frame-title (serious, 2 箇所)
  - a11y: image-alt (critical, 4 箇所)
  - a11y: link-name (serious, 3 箇所)
- `/themes`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: image-alt (critical, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/geo`
  - a11y: aria-valid-attr (critical, 1 箇所)
- `/geo/compare`
  - a11y: aria-command-name (serious, 1 箇所)
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: image-alt (critical, 1 箇所)
  - a11y: link-name (serious, 2 箇所)
- `/geo/population-land-price`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/geo/population-flood-risk/15/overlap`
  - a11y: image-alt (critical, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/about`
  - a11y: aria-command-name (serious, 1 箇所)
  - a11y: color-contrast (serious, 2 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 3 箇所)
- `/products`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/privacy`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: image-alt (critical, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/terms`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 3 箇所)
  - a11y: link-name (serious, 2 箇所)
- `/themes/population-dynamics`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 3 箇所)
  - a11y: link-name (serious, 7 箇所)
  - small_text: 10px「出典: 厚生労働白書 (令和7年版) /」
- `/areas/07000`
  - degraded_image: https://storage.stats47.jp/app/areas/07000/specialty/nameko.webp (HTTP 404)
- `/areas/10000`
  - degraded_image: https://storage.stats47.jp/app/areas/10000/specialty/brix-nine.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/10000/specialty/aka-imo.webp (HTTP 404)
- `/areas/12000`
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/tomisato-suika.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/shiro-takenoko.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/mineoka-gyunyu.webp (HTTP 404)
- `/areas/13000`
  - a11y: frame-title (serious, 2 箇所)
  - a11y: image-alt (critical, 4 箇所)
  - a11y: link-name (serious, 2 箇所)
  - small_text: 10px「15歳未満」
  - small_text: 10px「15〜64歳」
  - small_text: 10px「65歳以上」
  - small_text: 10px「高齢化率（65歳以上）」
  - small_text: 10px「年少人口割合（15歳未満）」
  - small_text: 10px「65歳以上世帯員のいる世帯」
  - small_text: 10px「65歳以上単独世帯」
  - small_text: 10px「高齢夫婦のみ世帯」
  - small_text: 10px「※」
  - small_text: 10px「※」
- `/areas/19000`
  - degraded_image: https://storage.stats47.jp/app/areas/19000/specialty/yugao.webp (HTTP 404)
- `/areas/22000`
  - degraded_image: https://storage.stats47.jp/app/areas/22000/specialty/midori-mai.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/22000/specialty/kajiki.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/22000/specialty/me-kyabetsu.webp (HTTP 404)
- `/areas/24000`
  - degraded_image: https://storage.stats47.jp/app/areas/24000/specialty/ise-hijiki.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/24000/specialty/ao-sanori.webp (HTTP 404)
- `/areas/28000`
  - degraded_image: https://storage.stats47.jp/app/areas/28000/specialty/tamba-dainagon-azuki.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/28000/specialty/botan-nabe-inoshishi.webp (HTTP 404)
- `/areas/32000`
  - degraded_image: https://storage.stats47.jp/app/areas/32000/specialty/ita-wakame.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/32000/specialty/shussai-shoga.webp (HTTP 404)
- `/areas/33000`
  - degraded_image: https://storage.stats47.jp/app/areas/33000/specialty/satosho-makomotake.webp (HTTP 404)
- `/areas/39000`
  - degraded_image: https://storage.stats47.jp/app/areas/39000/specialty/monpa-ebi.webp (HTTP 404)
- `/areas/43000`
  - degraded_image: https://storage.stats47.jp/app/areas/43000/specialty/shichijo-melon.webp (HTTP 404)
- `/areas/45000`
  - degraded_image: https://storage.stats47.jp/app/areas/45000/specialty/miyazaki-jidokko.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/45000/specialty/miyazaki-boshiitake.webp (HTTP 404)
- `/areas/47000`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: image-alt (critical, 1 箇所)
  - a11y: link-name (serious, 2 箇所)
  - small_text: 10px「15歳未満」
  - small_text: 10px「15〜64歳」
  - small_text: 10px「65歳以上」
  - small_text: 10px「高齢化率（65歳以上）」
  - small_text: 10px「年少人口割合（15歳未満）」
  - small_text: 10px「65歳以上世帯員のいる世帯」
  - small_text: 10px「65歳以上単独世帯」
  - small_text: 10px「高齢夫婦のみ世帯」
  - small_text: 10px「※」
  - small_text: 10px「※」
- `/areas/13000/population-dynamics`
  - a11y: frame-title (serious, 2 箇所)
  - a11y: image-alt (critical, 5 箇所)
  - a11y: link-name (serious, 3 箇所)
  - small_text: 10px「出生数」
  - small_text: 10px「死亡数」
  - small_text: 10px「外国人転入者数」
  - small_text: 10px「外国人転出者数」
  - small_text: 10px「出典: 厚生労働白書 (令和7年版) /」
- `/ranking/main-road-paving-rate`
  - unit_symbol_mixing: % ×22 / ％ ×1
- `/ranking/population-growth-rate`
  - clipped_text: div.relative.flex.w-full "stats47Toggle Sidebar{"@context":"https:"
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 6 箇所)
- `/blog`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 2 箇所)
  - small_text: 10px「183」
  - small_text: 10px「91」
  - small_text: 10px「75」
  - small_text: 10px「51」
  - small_text: 10px「34」
  - small_text: 10px「28」
  - small_text: 10px「22」
  - small_text: 10px「21」
  - small_text: 10px「19」
  - small_text: 10px「17」
- `/blog/2050-population-flood-exposure`
  - internal_jargon: 保存則 ×6
- `/blog/2050-population-map-reading`
  - internal_jargon: 保存則 ×1
- `/blog/2050-station-access-population`
  - internal_jargon: 保存則 ×9
- `/blog/academic-achievement-lifestyle-habits`
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-lifestyle-habits/data/tutoring-math-scatter.svg (1 件: はみ出し "出典：国立教育政策研究所「全国学力・学…" right +460px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-lifestyle-habits/data/tutoring-math-scatter-dark.svg (1 件: はみ出し "出典：国立教育政策研究所「全国学力・学…" right +460px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-lifestyle-habits/data/breakfast-math-scatter.svg (1 件: はみ出し "出典：国立教育政策研究所「全国学力・学…" right +460px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-lifestyle-habits/data/breakfast-math-scatter-dark.svg (1 件: はみ出し "出典：国立教育政策研究所「全国学力・学…" right +460px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-lifestyle-habits/data/study-1h-math-scatter.svg (1 件: はみ出し "出典：国立教育政策研究所「全国学力・学…" right +460px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-lifestyle-habits/data/study-1h-math-scatter-dark.svg (1 件: はみ出し "出典：国立教育政策研究所「全国学力・学…" right +460px)
- `/blog/academic-achievement-test-prefecture-ranking`
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-test-prefecture-ranking/data/academic-achievement-ranking.svg (1 件: はみ出し "公立小学校6年生の国語・算数と公立中学…" right +157px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-test-prefecture-ranking/data/academic-achievement-ranking-dark.svg (1 件: はみ出し "公立小学校6年生の国語・算数と公立中学…" right +157px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-test-prefecture-ranking/data/academic-achievement-test-prefecture-ranking-map.svg (1 件: はみ出し "公立小学校6年生の国語・算数と公立中学…" right +157px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/academic-achievement-test-prefecture-ranking/data/academic-achievement-test-prefecture-ranking-map-dark.svg (1 件: はみ出し "公立小学校6年生の国語・算数と公立中学…" right +157px)
- `/blog/alcohol-prefecture-map`
  - blog_svg_text: https://storage.stats47.jp/app/blog/alcohol-prefecture-map/data/beer-tax-reform-comparison.svg (1 件: 重なり "2020年9月まで" ⇄ "2020年10月")
- `/blog/care-worker-income-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/care-worker-income-prefecture-gap/data/care-worker-prefecture-rankings.svg (1 件: はみ出し "上位5・下位5（全国平均360.3万円…" right +51px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/care-worker-income-prefecture-gap/data/care-worker-prefecture-rankings-dark.svg (1 件: はみ出し "上位5・下位5（全国平均360.3万円…" right +51px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/care-worker-income-prefecture-gap/data/care-manager-prefecture-rankings.svg (1 件: はみ出し "上位5・下位5（全国平均412.7万円…" right +51px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/care-worker-income-prefecture-gap/data/care-manager-prefecture-rankings-dark.svg (1 件: はみ出し "上位5・下位5（全国平均412.7万円…" right +51px)
- `/blog/cc-estat-04-aging-heatmap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/cc-estat-04-aging-heatmap/data/aging-heatmap-oranges.svg (8 件: 重なり "65歳以上人口割合 2020〜2024…" ⇄ "22.6%" / 重なり "65歳以上人口割合 2020〜2024…" ⇄ "39.5%" / 重なり "65歳以上人口割合 2020〜2024…" ⇄ "2020")
  - blog_svg_text: https://storage.stats47.jp/app/blog/cc-estat-04-aging-heatmap/data/aging-heatmap-viridis.svg (8 件: 重なり "65歳以上人口割合 2020〜2024…" ⇄ "22.6%" / 重なり "65歳以上人口割合 2020〜2024…" ⇄ "39.5%" / 重なり "65歳以上人口割合 2020〜2024…" ⇄ "2020")
- `/blog/cc-estat-12-housing-treemap`
  - abnormal_value: …側で中間ノードに を絶対に入れない で undefined を 0 に倒す 両方やっておくのが安全…
- `/blog/child-height-regional-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/child-height-regional-gap/data/inline-chart-1.svg (2 件: はみ出し "47. 高知" bottom +4px / はみ出し "159.7" bottom +4px)
- `/blog/consumer-price-difference-index-utilities-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/consumer-price-difference-index-utilities-prefecture-gap/data/consumer-price-difference-index-utilities-prefecture-gap-map.svg (4 件: 重なり "北海道" ⇄ "119.6" / 重なり "岩手" ⇄ "112.1" / 重なり "山形" ⇄ "111.2")
  - blog_svg_text: https://storage.stats47.jp/app/blog/consumer-price-difference-index-utilities-prefecture-gap/data/consumer-price-difference-index-utilities-prefecture-gap-map-dark.svg (4 件: 重なり "北海道" ⇄ "119.6" / 重なり "岩手" ⇄ "112.1" / 重なり "山形" ⇄ "111.2")
- `/blog/deaths-lifestyle-diseases-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/deaths-lifestyle-diseases-prefecture-gap/data/deaths-lifestyle-diseases-prefecture-gap-map.svg (2 件: 重なり "21,307.0〜65,186.0" ⇄ "10県" / 重なり "12,026.6〜21,307.0" ⇄ "9県")
  - blog_svg_text: https://storage.stats47.jp/app/blog/deaths-lifestyle-diseases-prefecture-gap/data/deaths-lifestyle-diseases-prefecture-gap-map-dark.svg (2 件: 重なり "21,307.0〜65,186.0" ⇄ "10県" / 重なり "12,026.6〜21,307.0" ⇄ "9県")
- `/blog/densely-inhabited-district-population-density-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/densely-inhabited-district-population-density-prefecture-gap/data/densely-inhabited-district-population-density-prefecture-gap-map.svg (1 件: 重なり "6,139.1〜12,680.2" ⇄ "10県")
  - blog_svg_text: https://storage.stats47.jp/app/blog/densely-inhabited-district-population-density-prefecture-gap/data/densely-inhabited-district-population-density-prefecture-gap-map-dark.svg (1 件: 重なり "6,139.1〜12,680.2" ⇄ "10県")
- `/blog/depopulation-area-medical-facilities`
  - broken_image: https://storage.stats47.jp/app/blog/depopulation-area-medical-facilities/data/depopulation-medical-prefecture-rankings-dark.svg (HTTP 404)
- `/blog/designated-difficult-disease-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/designated-difficult-disease-prefecture-gap/data/designated-difficult-disease-prefecture-gap-prefecture-rankings.svg (1 件: はみ出し "指定難病受給者証所持者数（都道府県別・…" right +28px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/designated-difficult-disease-prefecture-gap/data/designated-difficult-disease-prefecture-gap-prefecture-rankings-dark.svg (1 件: はみ出し "指定難病受給者証所持者数（都道府県別・…" right +28px)
- `/blog/evacuation-plan-coverage-urban-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/evacuation-plan-coverage-urban-prefecture-gap/data/evacuation-plan-coverage-urban-prefecture-gap-prefecture-rankings.svg (1 件: はみ出し "出典：内閣府・消防庁「避難行動要支援者…" right +214px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/evacuation-plan-coverage-urban-prefecture-gap/data/evacuation-plan-coverage-urban-prefecture-gap-prefecture-rankings-dark.svg (1 件: はみ出し "出典：内閣府・消防庁「避難行動要支援者…" right +214px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/evacuation-plan-coverage-urban-prefecture-gap/data/evacuation-plan-coverage-urban-prefecture-gap-map.svg (1 件: はみ出し "出典：内閣府・消防庁「避難行動要支援者…" right +214px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/evacuation-plan-coverage-urban-prefecture-gap/data/evacuation-plan-coverage-urban-prefecture-gap-map-dark.svg (1 件: はみ出し "出典：内閣府・消防庁「避難行動要支援者…" right +214px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/evacuation-plan-coverage-urban-prefecture-gap/data/individual-evacuation-plan-listed-persons-prefecture-rankings.svg (1 件: はみ出し "出典：内閣府・消防庁「避難行動要支援者…" right +214px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/evacuation-plan-coverage-urban-prefecture-gap/data/individual-evacuation-plan-listed-persons-prefecture-rankings-dark.svg (1 件: はみ出し "出典：内閣府・消防庁「避難行動要支援者…" right +214px)
- `/blog/food-manufacturing-establishments-prefecture-gap`
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-prefecture-gap/data/food-manufacturing-establishments-prefecture-gap-prefecture-rankings.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +177px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-prefecture-gap/data/food-manufacturing-establishments-prefecture-gap-prefecture-rankings-dark.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +177px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-prefecture-gap/data/food-manufacturing-establishments-prefecture-gap-map.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +177px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-prefecture-gap/data/food-manufacturing-establishments-prefecture-gap-map-dark.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +177px)
- `/blog/food-manufacturing-establishments-vs-regional-transport-co2`
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-vs-regional-transport-co2/data/food-manufacturing-establishments-vs-regional-transport-co2-prefecture-rankings.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +177px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-vs-regional-transport-co2/data/food-manufacturing-establishments-vs-regional-transport-co2-prefecture-rankings-dark.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +177px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-vs-regional-transport-co2/data/food-manufacturing-establishments--regional-transport-co2-emissions-estimate-scatter.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +706px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-manufacturing-establishments-vs-regional-transport-co2/data/food-manufacturing-establishments--regional-transport-co2-emissions-estimate-scatter-dark.svg (1 件: はみ出し "出典：総務省・経済産業省「2024年経…" right +706px)
- `/blog/food-self-sufficiency-rate-calorie-vs-national-assessment`
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-self-sufficiency-rate-calorie-vs-national-assessment/data/food-self-sufficiency-rate-calorie--national-assessment-elementary-tutoring-rate-scatter.svg (1 件: はみ出し "出典：農林水産省「都道府県別食料自給率…" right +274px)
  - blog_svg_text: https://storage.stats47.jp/app/blog/food-self-sufficiency-rate-calorie-vs-national-assessment/data/food-self-sufficiency-rate-calorie--national-assessment-elementary-tutoring-rate-scatter-dark.svg (1 件: はみ出し "出典：農林水産省「都道府県別食料自給率…" right +274px)
- ほか 60 URL (latest.json の ui_findings を参照)
