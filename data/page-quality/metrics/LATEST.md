# ページ品質監査 Latest — 2026-12-12

- モード: full / 対象 13786 URL / commit f0eb280f2ea47b63dc28a4fec12f564c0404bab8
- 違反: **error 857 / warning 6131**

## テンプレート別集計

| テンプレート | URL数 | error | warning |
|---|---|---|---|
| home | 1 | 0 | 3 |
| ranking | 2508 | 99 | 52 |
| prefecture-list | 1 | 0 | 4 |
| theme | 57 | 0 | 46 |
| geo-analysis | 238 | 3 | 18 |
| other | 5561 | 64 | 1066 |
| prefecture-detail | 2538 | 678 | 2899 |
| blog | 1 | 0 | 4 |
| blog-article | 974 | 13 | 1034 |
| category | 17 | 0 | 23 |
| survey | 149 | 0 | 88 |
| municipality | 1741 | 0 | 894 |

## 違反の詳細

上位 100 件 (error を先に) / 全 6988 件。全件は R2 `state/page-quality/latest.json` (`npm run state:pull -- page-quality`)。

| URL | metric | 実測 | 前回 | 閾値 | 種別 |
|---|---|---|---|---|---|
| `/geo` | console_errors (absolute) | 3 | - | <= 0 | 🚨 |
| `/geo` | page_errors (absolute) | 3 | - | <= 0 | 🚨 |
| `/geo/population-land-price` | console_errors (absolute) | 3 | - | <= 0 | 🚨 |
| `/areas/01000/waste-recycling` | html_bytes (delta_pct) | 31 | 365791 | <= 30 | 🚨 |
| `/areas/01000/information-industry` | html_bytes (delta_pct) | 34.8 | 392053 | <= 30 | 🚨 |
| `/areas/01000/retail-commerce` | html_bytes (delta_pct) | 31.6 | 426101 | <= 30 | 🚨 |
| `/areas/01000/business-demography` | html_bytes (delta_pct) | 31.9 | 441021 | <= 30 | 🚨 |
| `/areas/01000/innovation-patents` | html_bytes (delta_pct) | 35.3 | 403651 | <= 30 | 🚨 |
| `/areas/01000/childcare-services` | html_bytes (delta_pct) | 30.2 | 444904 | <= 30 | 🚨 |
| `/areas/01000/disability-support` | html_bytes (delta_pct) | 31.3 | 436332 | <= 30 | 🚨 |
| `/areas/01000/public-assistance` | html_bytes (delta_pct) | 31.8 | 429172 | <= 30 | 🚨 |
| `/areas/01000/environmental-quality` | html_bytes (delta_pct) | 30.4 | 433005 | <= 30 | 🚨 |
| `/areas/01000/natural-environment` | html_bytes (delta_pct) | 32.2 | 412800 | <= 30 | 🚨 |
| `/areas/01000/earthquake-exposure` | html_bytes (delta_pct) | 35.9 | 368478 | <= 30 | 🚨 |
| `/areas/01000/landslide-exposure` | dom_nodes (delta_pct) | 32.3 | 1015 | <= 30 | 🚨 |
| `/areas/01000/tsunami-exposure` | html_bytes (delta_pct) | 32.6 | 410420 | <= 30 | 🚨 |
| `/areas/01000/community-participation` | html_bytes (delta_pct) | 32 | 417973 | <= 30 | 🚨 |
| `/areas/01000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/02000/waste-recycling` | html_bytes (delta_pct) | 31.6 | 359568 | <= 30 | 🚨 |
| `/areas/02000/information-industry` | html_bytes (delta_pct) | 35.2 | 385782 | <= 30 | 🚨 |
| `/areas/02000/retail-commerce` | html_bytes (delta_pct) | 32.1 | 419858 | <= 30 | 🚨 |
| `/areas/02000/business-demography` | html_bytes (delta_pct) | 32.3 | 434805 | <= 30 | 🚨 |
| `/areas/02000/innovation-patents` | html_bytes (delta_pct) | 35.7 | 397362 | <= 30 | 🚨 |
| `/areas/02000/childcare-services` | html_bytes (delta_pct) | 30.6 | 438661 | <= 30 | 🚨 |
| `/areas/02000/disability-support` | html_bytes (delta_pct) | 31.7 | 430136 | <= 30 | 🚨 |
| `/areas/02000/public-assistance` | html_bytes (delta_pct) | 32.3 | 422954 | <= 30 | 🚨 |
| `/areas/02000/environmental-quality` | html_bytes (delta_pct) | 30.9 | 426822 | <= 30 | 🚨 |
| `/areas/02000/natural-environment` | html_bytes (delta_pct) | 32.6 | 406547 | <= 30 | 🚨 |
| `/areas/02000/earthquake-exposure` | html_bytes (delta_pct) | 36.6 | 362202 | <= 30 | 🚨 |
| `/areas/02000/landslide-exposure` | dom_nodes (delta_pct) | 32.3 | 1015 | <= 30 | 🚨 |
| `/areas/02000/tsunami-exposure` | html_bytes (delta_pct) | 32.1 | 406126 | <= 30 | 🚨 |
| `/areas/02000/community-participation` | html_bytes (delta_pct) | 32.9 | 407497 | <= 30 | 🚨 |
| `/areas/02000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/03000/waste-recycling` | html_bytes (delta_pct) | 31.6 | 359243 | <= 30 | 🚨 |
| `/areas/03000/information-industry` | html_bytes (delta_pct) | 35.5 | 385455 | <= 30 | 🚨 |
| `/areas/03000/retail-commerce` | html_bytes (delta_pct) | 32.2 | 419581 | <= 30 | 🚨 |
| `/areas/03000/business-demography` | html_bytes (delta_pct) | 32.3 | 434476 | <= 30 | 🚨 |
| `/areas/03000/innovation-patents` | html_bytes (delta_pct) | 35.8 | 397028 | <= 30 | 🚨 |
| `/areas/03000/childcare-services` | html_bytes (delta_pct) | 30.6 | 438322 | <= 30 | 🚨 |
| `/areas/03000/disability-support` | html_bytes (delta_pct) | 31.8 | 429775 | <= 30 | 🚨 |
| `/areas/03000/public-assistance` | html_bytes (delta_pct) | 32.3 | 422569 | <= 30 | 🚨 |
| `/areas/03000/environmental-quality` | html_bytes (delta_pct) | 30.8 | 426467 | <= 30 | 🚨 |
| `/areas/03000/natural-environment` | html_bytes (delta_pct) | 32.7 | 406196 | <= 30 | 🚨 |
| `/areas/03000/earthquake-exposure` | html_bytes (delta_pct) | 36.6 | 361912 | <= 30 | 🚨 |
| `/areas/03000/landslide-exposure` | dom_nodes (delta_pct) | 32.4 | 1014 | <= 30 | 🚨 |
| `/areas/03000/tsunami-exposure` | html_bytes (delta_pct) | 32.1 | 405910 | <= 30 | 🚨 |
| `/areas/03000/community-participation` | html_bytes (delta_pct) | 33.6 | 397421 | <= 30 | 🚨 |
| `/areas/03000/household-food-spending` | http_status (absolute) | 503 | - | < 400 | 🚨 |
| `/areas/04000/waste-recycling` | html_bytes (delta_pct) | 31.6 | 359348 | <= 30 | 🚨 |
| `/areas/04000/information-industry` | html_bytes (delta_pct) | 35.3 | 385574 | <= 30 | 🚨 |
| `/areas/04000/retail-commerce` | html_bytes (delta_pct) | 32.2 | 419675 | <= 30 | 🚨 |
| `/areas/04000/business-demography` | html_bytes (delta_pct) | 32.4 | 434570 | <= 30 | 🚨 |
| `/areas/04000/innovation-patents` | html_bytes (delta_pct) | 35.8 | 397161 | <= 30 | 🚨 |
| `/areas/04000/childcare-services` | html_bytes (delta_pct) | 30.6 | 438438 | <= 30 | 🚨 |
| `/areas/04000/disability-support` | html_bytes (delta_pct) | 31.9 | 429905 | <= 30 | 🚨 |
| `/areas/04000/public-assistance` | html_bytes (delta_pct) | 32.2 | 422664 | <= 30 | 🚨 |
| `/areas/04000/environmental-quality` | html_bytes (delta_pct) | 30.8 | 426587 | <= 30 | 🚨 |
| `/areas/04000/natural-environment` | html_bytes (delta_pct) | 32.7 | 406331 | <= 30 | 🚨 |
| `/areas/04000/earthquake-exposure` | html_bytes (delta_pct) | 36.7 | 361959 | <= 30 | 🚨 |
| `/areas/04000/landslide-exposure` | dom_nodes (delta_pct) | 32.3 | 1015 | <= 30 | 🚨 |
| `/areas/04000/tsunami-exposure` | html_bytes (delta_pct) | 32.9 | 406012 | <= 30 | 🚨 |
| `/areas/04000/local-government-digital` | html_bytes (delta_pct) | 30 | 442119 | <= 30 | 🚨 |
| `/areas/04000/community-participation` | html_bytes (delta_pct) | 33.1 | 403627 | <= 30 | 🚨 |
| `/areas/05000/waste-recycling` | html_bytes (delta_pct) | 31.6 | 358905 | <= 30 | 🚨 |
| `/areas/05000/information-industry` | html_bytes (delta_pct) | 35.4 | 385106 | <= 30 | 🚨 |
| `/areas/05000/retail-commerce` | html_bytes (delta_pct) | 32.1 | 419236 | <= 30 | 🚨 |
| `/areas/05000/business-demography` | html_bytes (delta_pct) | 32.4 | 434137 | <= 30 | 🚨 |
| `/areas/05000/innovation-patents` | html_bytes (delta_pct) | 36.1 | 396671 | <= 30 | 🚨 |
| `/areas/05000/childcare-services` | html_bytes (delta_pct) | 30.5 | 437944 | <= 30 | 🚨 |
| `/areas/05000/disability-support` | html_bytes (delta_pct) | 31.9 | 429499 | <= 30 | 🚨 |
| `/areas/05000/public-assistance` | html_bytes (delta_pct) | 32.3 | 422280 | <= 30 | 🚨 |
| `/areas/05000/environmental-quality` | html_bytes (delta_pct) | 30.9 | 426101 | <= 30 | 🚨 |
| `/areas/05000/natural-environment` | html_bytes (delta_pct) | 32.6 | 405830 | <= 30 | 🚨 |
| `/areas/05000/earthquake-exposure` | html_bytes (delta_pct) | 36.7 | 361540 | <= 30 | 🚨 |
| `/areas/05000/landslide-exposure` | dom_nodes (delta_pct) | 32.3 | 1015 | <= 30 | 🚨 |
| `/areas/05000/tsunami-exposure` | html_bytes (delta_pct) | 32.4 | 402495 | <= 30 | 🚨 |
| `/areas/05000/local-government-digital` | html_bytes (delta_pct) | 30 | 441684 | <= 30 | 🚨 |
| `/areas/05000/community-participation` | html_bytes (delta_pct) | 32.9 | 406831 | <= 30 | 🚨 |
| `/areas/06000/waste-recycling` | html_bytes (delta_pct) | 31.6 | 359322 | <= 30 | 🚨 |
| `/areas/06000/information-industry` | html_bytes (delta_pct) | 35.4 | 385535 | <= 30 | 🚨 |
| `/areas/06000/retail-commerce` | html_bytes (delta_pct) | 32.1 | 419665 | <= 30 | 🚨 |
| `/areas/06000/business-demography` | html_bytes (delta_pct) | 32.5 | 434550 | <= 30 | 🚨 |
| `/areas/06000/innovation-patents` | html_bytes (delta_pct) | 35.9 | 397129 | <= 30 | 🚨 |
| `/areas/06000/childcare-services` | html_bytes (delta_pct) | 30.6 | 438404 | <= 30 | 🚨 |
| `/areas/06000/disability-support` | html_bytes (delta_pct) | 31.8 | 429911 | <= 30 | 🚨 |
| `/areas/06000/public-assistance` | html_bytes (delta_pct) | 32.2 | 422640 | <= 30 | 🚨 |
| `/areas/06000/environmental-quality` | html_bytes (delta_pct) | 30.8 | 426483 | <= 30 | 🚨 |
| `/areas/06000/natural-environment` | html_bytes (delta_pct) | 32.6 | 406298 | <= 30 | 🚨 |
| `/areas/06000/earthquake-exposure` | html_bytes (delta_pct) | 36.5 | 361949 | <= 30 | 🚨 |
| `/areas/06000/landslide-exposure` | dom_nodes (delta_pct) | 32.4 | 1014 | <= 30 | 🚨 |
| `/areas/06000/tsunami-exposure` | html_bytes (delta_pct) | 33.2 | 402841 | <= 30 | 🚨 |
| `/areas/06000/community-participation` | html_bytes (delta_pct) | 33 | 407117 | <= 30 | 🚨 |
| `/areas/07000/waste-recycling` | html_bytes (delta_pct) | 31.5 | 360382 | <= 30 | 🚨 |
| `/areas/07000/information-industry` | html_bytes (delta_pct) | 35.2 | 386625 | <= 30 | 🚨 |
| `/areas/07000/retail-commerce` | html_bytes (delta_pct) | 31.9 | 420755 | <= 30 | 🚨 |
| `/areas/07000/business-demography` | html_bytes (delta_pct) | 32.3 | 435641 | <= 30 | 🚨 |
| `/areas/07000/innovation-patents` | html_bytes (delta_pct) | 35.7 | 398218 | <= 30 | 🚨 |
| `/areas/07000/childcare-services` | html_bytes (delta_pct) | 30.8 | 439475 | <= 30 | 🚨 |
| `/areas/07000/disability-support` | html_bytes (delta_pct) | 31.6 | 430976 | <= 30 | 🚨 |
| `/areas/07000/public-assistance` | html_bytes (delta_pct) | 32.2 | 423707 | <= 30 | 🚨 |

## 代表URLのスクショ (先週比の変化)

| テンプレート | 端末 | 先週比 | スクショ |
|---|---|---|---|
| home | mobile-390 | 6% | [home-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/home-mobile-390.webp) |
| home | sm-640 | 5% | [home-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-sm-640.png) |
| home | tablet-768 | 10% | [home-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/home-tablet-768.webp) |
| home | rail-992 | 5% | [home-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-rail-992.png) |
| home | laptop-1024 | 8% | [home-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-laptop-1024.png) |
| home | desktop-1440 | 4% | [home-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/home-desktop-1440.webp) |
| home | wide-1920 | 3% | [home-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--index-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-sm-640.png) |
| ranking | tablet-768 | 1% | [ranking--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--index-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-laptop-1024.png) |
| ranking | desktop-1440 | 1% | [ranking--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--index-desktop-1440.webp) |
| ranking | wide-1920 | 1% | [ranking--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-wide-1920.png) |
| prefecture-list | mobile-390 | 0% | [prefecture-list-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-list-mobile-390.webp) |
| prefecture-list | sm-640 | 0% | [prefecture-list-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-sm-640.png) |
| prefecture-list | tablet-768 | 0% | [prefecture-list-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-list-tablet-768.webp) |
| prefecture-list | rail-992 | 0% | [prefecture-list-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-rail-992.png) |
| prefecture-list | laptop-1024 | 0% | [prefecture-list-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-laptop-1024.png) |
| prefecture-list | desktop-1440 | 0% | [prefecture-list-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-list-desktop-1440.webp) |
| prefecture-list | wide-1920 | 0% | [prefecture-list-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-wide-1920.png) |
| theme | mobile-390 | 0% | [theme--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme--index-mobile-390.webp) |
| theme | sm-640 | 0% | [theme--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-sm-640.png) |
| theme | tablet-768 | 0% | [theme--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme--index-tablet-768.webp) |
| theme | rail-992 | 0% | [theme--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-rail-992.png) |
| theme | laptop-1024 | 0% | [theme--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-laptop-1024.png) |
| theme | desktop-1440 | 0% | [theme--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme--index-desktop-1440.webp) |
| theme | wide-1920 | 0% | [theme--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--compare-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--compare-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--compare-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--compare-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--compare-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--compare-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--compare-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--compare-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--compare-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--compare-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--layer-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--layer-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--layer-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--layer-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--layer-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--layer-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--layer-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--layer-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--layer-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--layer-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--analysis-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--analysis-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--analysis-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--analysis-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--analysis-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--analysis-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--analysis-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--analysis-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--analysis-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--analysis-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--analysis-pref-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--analysis-pref-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--analysis-pref-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--analysis-pref-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--analysis-pref-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--analysis-pref-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--analysis-pref-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--analysis-pref-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--analysis-pref-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--analysis-pref-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--dataset-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--dataset-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--dataset-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--dataset-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--dataset-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--dataset-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-rail-992.png) |
| geo-analysis | laptop-1024 | 0% | [geo-analysis--dataset-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-laptop-1024.png) |
| geo-analysis | desktop-1440 | 0% | [geo-analysis--dataset-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/geo-analysis--dataset-desktop-1440.webp) |
| geo-analysis | wide-1920 | 0% | [geo-analysis--dataset-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-wide-1920.png) |
| other | mobile-390 | 0% | [other--about-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--about-mobile-390.webp) |
| other | sm-640 | 0% | [other--about-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-sm-640.png) |
| other | tablet-768 | 0% | [other--about-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--about-tablet-768.webp) |
| other | rail-992 | 0% | [other--about-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-rail-992.png) |
| other | laptop-1024 | 0% | [other--about-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--about-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--about-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--about-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-wide-1920.png) |
| other | mobile-390 | 0% | [other--products-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--products-mobile-390.webp) |
| other | sm-640 | 0% | [other--products-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-sm-640.png) |
| other | tablet-768 | 0% | [other--products-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--products-tablet-768.webp) |
| other | rail-992 | 0% | [other--products-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-rail-992.png) |
| other | laptop-1024 | 0% | [other--products-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--products-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--products-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--products-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-wide-1920.png) |
| other | mobile-390 | 0% | [other--product-item-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--product-item-mobile-390.webp) |
| other | sm-640 | 0% | [other--product-item-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-sm-640.png) |
| other | tablet-768 | 0% | [other--product-item-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--product-item-tablet-768.webp) |
| other | rail-992 | 0% | [other--product-item-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-rail-992.png) |
| other | laptop-1024 | 0% | [other--product-item-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--product-item-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--product-item-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--product-item-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-wide-1920.png) |
| other | mobile-390 | 0% | [other--privacy-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--privacy-mobile-390.webp) |
| other | sm-640 | 0% | [other--privacy-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-sm-640.png) |
| other | tablet-768 | 0% | [other--privacy-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--privacy-tablet-768.webp) |
| other | rail-992 | 0% | [other--privacy-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-rail-992.png) |
| other | laptop-1024 | 0% | [other--privacy-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--privacy-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--privacy-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--privacy-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-wide-1920.png) |
| other | mobile-390 | 0% | [other--terms-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--terms-mobile-390.webp) |
| other | sm-640 | 0% | [other--terms-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-sm-640.png) |
| other | tablet-768 | 0% | [other--terms-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--terms-tablet-768.webp) |
| other | rail-992 | 0% | [other--terms-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-rail-992.png) |
| other | laptop-1024 | 0% | [other--terms-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--terms-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--terms-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--terms-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-wide-1920.png) |
| theme | mobile-390 | 28% | [theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme-mobile-390.webp) |
| theme | sm-640 | 18% | [theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-sm-640.png) |
| theme | tablet-768 | 19% | [theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme-tablet-768.webp) |
| theme | rail-992 | 14% | [theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-rail-992.png) |
| theme | laptop-1024 | 11% | [theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-laptop-1024.png) |
| theme | desktop-1440 | 13% | [theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme-desktop-1440.webp) |
| theme | wide-1920 | 10% | [theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-wide-1920.png) |
| theme | mobile-390 | 35% | [theme--real-income-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme--real-income-mobile-390.webp) |
| theme | sm-640 | 22% | [theme--real-income-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-sm-640.png) |
| theme | tablet-768 | 22% | [theme--real-income-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme--real-income-tablet-768.webp) |
| theme | rail-992 | 31% | [theme--real-income-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-rail-992.png) |
| theme | laptop-1024 | 22% | [theme--real-income-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-laptop-1024.png) |
| theme | desktop-1440 | 33% | [theme--real-income-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/theme--real-income-desktop-1440.webp) |
| theme | wide-1920 | 33% | [theme--real-income-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-wide-1920.png) |
| prefecture-detail | mobile-390 | 34% | [prefecture-detail--hokkaido-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--hokkaido-mobile-390.webp) |
| prefecture-detail | sm-640 | 20% | [prefecture-detail--hokkaido-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-sm-640.png) |
| prefecture-detail | tablet-768 | 25% | [prefecture-detail--hokkaido-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--hokkaido-tablet-768.webp) |
| prefecture-detail | rail-992 | 27% | [prefecture-detail--hokkaido-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-rail-992.png) |
| prefecture-detail | laptop-1024 | 23% | [prefecture-detail--hokkaido-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 25% | [prefecture-detail--hokkaido-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--hokkaido-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 21% | [prefecture-detail--hokkaido-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-wide-1920.png) |
| prefecture-detail | mobile-390 | 31% | [prefecture-detail-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail-mobile-390.webp) |
| prefecture-detail | sm-640 | 18% | [prefecture-detail-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-sm-640.png) |
| prefecture-detail | tablet-768 | 22% | [prefecture-detail-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail-tablet-768.webp) |
| prefecture-detail | rail-992 | 25% | [prefecture-detail-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-rail-992.png) |
| prefecture-detail | laptop-1024 | 19% | [prefecture-detail-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 23% | [prefecture-detail-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 19% | [prefecture-detail-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-wide-1920.png) |
| prefecture-detail | mobile-390 | 31% | [prefecture-detail--okinawa-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--okinawa-mobile-390.webp) |
| prefecture-detail | sm-640 | 19% | [prefecture-detail--okinawa-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-sm-640.png) |
| prefecture-detail | tablet-768 | 23% | [prefecture-detail--okinawa-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--okinawa-tablet-768.webp) |
| prefecture-detail | rail-992 | 26% | [prefecture-detail--okinawa-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-rail-992.png) |
| prefecture-detail | laptop-1024 | 21% | [prefecture-detail--okinawa-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 23% | [prefecture-detail--okinawa-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--okinawa-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 20% | [prefecture-detail--okinawa-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-wide-1920.png) |
| prefecture-detail | mobile-390 | 23% | [prefecture-detail--theme-geo-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-geo-mobile-390.webp) |
| prefecture-detail | sm-640 | 21% | [prefecture-detail--theme-geo-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-sm-640.png) |
| prefecture-detail | tablet-768 | 19% | [prefecture-detail--theme-geo-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-geo-tablet-768.webp) |
| prefecture-detail | rail-992 | 19% | [prefecture-detail--theme-geo-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-rail-992.png) |
| prefecture-detail | laptop-1024 | 15% | [prefecture-detail--theme-geo-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 16% | [prefecture-detail--theme-geo-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-geo-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 13% | [prefecture-detail--theme-geo-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-wide-1920.png) |
| prefecture-detail | mobile-390 | 13% | [prefecture-detail--theme-population-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-population-mobile-390.webp) |
| prefecture-detail | sm-640 | 14% | [prefecture-detail--theme-population-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-sm-640.png) |
| prefecture-detail | tablet-768 | 9% | [prefecture-detail--theme-population-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-population-tablet-768.webp) |
| prefecture-detail | rail-992 | 11% | [prefecture-detail--theme-population-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-rail-992.png) |
| prefecture-detail | laptop-1024 | 7% | [prefecture-detail--theme-population-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 9% | [prefecture-detail--theme-population-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-population-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 8% | [prefecture-detail--theme-population-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-wide-1920.png) |
| prefecture-detail | mobile-390 | 28% | [prefecture-detail--theme-care-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-care-mobile-390.webp) |
| prefecture-detail | sm-640 | 25% | [prefecture-detail--theme-care-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-sm-640.png) |
| prefecture-detail | tablet-768 | 25% | [prefecture-detail--theme-care-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-care-tablet-768.webp) |
| prefecture-detail | rail-992 | 26% | [prefecture-detail--theme-care-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-rail-992.png) |
| prefecture-detail | laptop-1024 | 10% | [prefecture-detail--theme-care-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 27% | [prefecture-detail--theme-care-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/prefecture-detail--theme-care-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 26% | [prefecture-detail--theme-care-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-wide-1920.png) |
| ranking | mobile-390 | 1% | [ranking--single-year-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--single-year-mobile-390.webp) |
| ranking | sm-640 | 1% | [ranking--single-year-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-sm-640.png) |
| ranking | tablet-768 | 1% | [ranking--single-year-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--single-year-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking--single-year-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--single-year-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--single-year-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--single-year-desktop-1440.webp) |
| ranking | wide-1920 | 1% | [ranking--single-year-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-wide-1920.png) |
| ranking | mobile-390 | 2% | [ranking--old-2years-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--old-2years-mobile-390.webp) |
| ranking | sm-640 | 1% | [ranking--old-2years-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-sm-640.png) |
| ranking | tablet-768 | 1% | [ranking--old-2years-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--old-2years-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking--old-2years-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--old-2years-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-laptop-1024.png) |
| ranking | desktop-1440 | 1% | [ranking--old-2years-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--old-2years-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--old-2years-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-wide-1920.png) |
| ranking | mobile-390 | 1% | [ranking--kakei-city-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--kakei-city-mobile-390.webp) |
| ranking | sm-640 | 1% | [ranking--kakei-city-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-sm-640.png) |
| ranking | tablet-768 | 2% | [ranking--kakei-city-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--kakei-city-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking--kakei-city-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-rail-992.png) |
| ranking | laptop-1024 | 1% | [ranking--kakei-city-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-laptop-1024.png) |
| ranking | desktop-1440 | 1% | [ranking--kakei-city-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--kakei-city-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--kakei-city-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-wide-1920.png) |
| ranking | mobile-390 | 0% | [ranking--negative-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--negative-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--negative-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-sm-640.png) |
| ranking | tablet-768 | 2% | [ranking--negative-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--negative-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking--negative-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-rail-992.png) |
| ranking | laptop-1024 | 1% | [ranking--negative-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-laptop-1024.png) |
| ranking | desktop-1440 | 0% | [ranking--negative-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--negative-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--negative-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-wide-1920.png) |
| ranking | mobile-390 | 1% | [ranking--long-title-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--long-title-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--long-title-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-sm-640.png) |
| ranking | tablet-768 | 1% | [ranking--long-title-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--long-title-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--long-title-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-rail-992.png) |
| ranking | laptop-1024 | 1% | [ranking--long-title-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-laptop-1024.png) |
| ranking | desktop-1440 | 1% | [ranking--long-title-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking--long-title-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--long-title-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-wide-1920.png) |
| ranking | mobile-390 | 8% | [ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking-mobile-390.webp) |
| ranking | sm-640 | 1% | [ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-sm-640.png) |
| ranking | tablet-768 | 2% | [ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking-tablet-768.webp) |
| ranking | rail-992 | 1% | [ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-rail-992.png) |
| ranking | laptop-1024 | 1% | [ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-laptop-1024.png) |
| ranking | desktop-1440 | 1% | [ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/ranking-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-wide-1920.png) |
| blog | mobile-390 | 53% | [blog-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-mobile-390.webp) |
| blog | sm-640 | 37% | [blog-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-sm-640.png) |
| blog | tablet-768 | 50% | [blog-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-tablet-768.webp) |
| blog | rail-992 | 35% | [blog-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-rail-992.png) |
| blog | laptop-1024 | 42% | [blog-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-laptop-1024.png) |
| blog | desktop-1440 | 20% | [blog-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-desktop-1440.webp) |
| blog | wide-1920 | 20% | [blog-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-wide-1920.png) |
| blog-article | mobile-390 | 7% | [blog-article-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-article-mobile-390.webp) |
| blog-article | sm-640 | 3% | [blog-article-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-sm-640.png) |
| blog-article | tablet-768 | 1% | [blog-article-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-article-tablet-768.webp) |
| blog-article | rail-992 | 0% | [blog-article-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-rail-992.png) |
| blog-article | laptop-1024 | 0% | [blog-article-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-laptop-1024.png) |
| blog-article | desktop-1440 | 1% | [blog-article-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-article-desktop-1440.webp) |
| blog-article | wide-1920 | 0% | [blog-article-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-wide-1920.png) |
| blog-article | mobile-390 | 17% | [blog-article--charts-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-article--charts-mobile-390.webp) |
| blog-article | sm-640 | 4% | [blog-article--charts-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-sm-640.png) |
| blog-article | tablet-768 | 0% | [blog-article--charts-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-article--charts-tablet-768.webp) |
| blog-article | rail-992 | 0% | [blog-article--charts-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-rail-992.png) |
| blog-article | laptop-1024 | 0% | [blog-article--charts-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-laptop-1024.png) |
| blog-article | desktop-1440 | 1% | [blog-article--charts-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/blog-article--charts-desktop-1440.webp) |
| blog-article | wide-1920 | 0% | [blog-article--charts-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-wide-1920.png) |
| category | mobile-390 | 5% | [category--landweather-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/category--landweather-mobile-390.webp) |
| category | sm-640 | 3% | [category--landweather-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-sm-640.png) |
| category | tablet-768 | 1% | [category--landweather-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/category--landweather-tablet-768.webp) |
| category | rail-992 | 1% | [category--landweather-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-rail-992.png) |
| category | laptop-1024 | 0% | [category--landweather-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-laptop-1024.png) |
| category | desktop-1440 | 1% | [category--landweather-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/category--landweather-desktop-1440.webp) |
| category | wide-1920 | 1% | [category--landweather-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-wide-1920.png) |
| category | mobile-390 | 5% | [category-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/category-mobile-390.webp) |
| category | sm-640 | 3% | [category-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-sm-640.png) |
| category | tablet-768 | 1% | [category-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/category-tablet-768.webp) |
| category | rail-992 | 1% | [category-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-rail-992.png) |
| category | laptop-1024 | 1% | [category-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-laptop-1024.png) |
| category | desktop-1440 | 1% | [category-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/category-desktop-1440.webp) |
| category | wide-1920 | 1% | [category-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-wide-1920.png) |
| survey | mobile-390 | 0% | [survey--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey--index-mobile-390.webp) |
| survey | sm-640 | 0% | [survey--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-sm-640.png) |
| survey | tablet-768 | 0% | [survey--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey--index-tablet-768.webp) |
| survey | rail-992 | 0% | [survey--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-rail-992.png) |
| survey | laptop-1024 | 0% | [survey--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-laptop-1024.png) |
| survey | desktop-1440 | 0% | [survey--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey--index-desktop-1440.webp) |
| survey | wide-1920 | 0% | [survey--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-wide-1920.png) |
| survey | mobile-390 | 18% | [survey-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey-mobile-390.webp) |
| survey | sm-640 | 13% | [survey-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-sm-640.png) |
| survey | tablet-768 | 11% | [survey-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey-tablet-768.webp) |
| survey | rail-992 | 11% | [survey-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-rail-992.png) |
| survey | laptop-1024 | 10% | [survey-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-laptop-1024.png) |
| survey | desktop-1440 | 8% | [survey-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey-desktop-1440.webp) |
| survey | wide-1920 | 7% | [survey-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-wide-1920.png) |
| survey | mobile-390 | 27% | [survey--police-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey--police-mobile-390.webp) |
| survey | sm-640 | 21% | [survey--police-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-sm-640.png) |
| survey | tablet-768 | 21% | [survey--police-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey--police-tablet-768.webp) |
| survey | rail-992 | 17% | [survey--police-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-rail-992.png) |
| survey | laptop-1024 | 17% | [survey--police-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-laptop-1024.png) |
| survey | desktop-1440 | 15% | [survey--police-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/survey--police-desktop-1440.webp) |
| survey | wide-1920 | 11% | [survey--police-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-wide-1920.png) |
| municipality | mobile-390 | 6% | [municipality--designated-city-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality--designated-city-mobile-390.webp) |
| municipality | sm-640 | 5% | [municipality--designated-city-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-sm-640.png) |
| municipality | tablet-768 | 4% | [municipality--designated-city-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality--designated-city-tablet-768.webp) |
| municipality | rail-992 | 3% | [municipality--designated-city-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-rail-992.png) |
| municipality | laptop-1024 | 3% | [municipality--designated-city-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-laptop-1024.png) |
| municipality | desktop-1440 | 2% | [municipality--designated-city-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality--designated-city-desktop-1440.webp) |
| municipality | wide-1920 | 2% | [municipality--designated-city-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-wide-1920.png) |
| municipality | mobile-390 | 6% | [municipality-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality-mobile-390.webp) |
| municipality | sm-640 | 5% | [municipality-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-sm-640.png) |
| municipality | tablet-768 | 4% | [municipality-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality-tablet-768.webp) |
| municipality | rail-992 | 3% | [municipality-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-rail-992.png) |
| municipality | laptop-1024 | 3% | [municipality-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-laptop-1024.png) |
| municipality | desktop-1440 | 2% | [municipality-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality-desktop-1440.webp) |
| municipality | wide-1920 | 2% | [municipality-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-wide-1920.png) |
| municipality | mobile-390 | 6% | [municipality--village-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality--village-mobile-390.webp) |
| municipality | sm-640 | 5% | [municipality--village-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-sm-640.png) |
| municipality | tablet-768 | 4% | [municipality--village-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality--village-tablet-768.webp) |
| municipality | rail-992 | 3% | [municipality--village-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-rail-992.png) |
| municipality | laptop-1024 | 3% | [municipality--village-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-laptop-1024.png) |
| municipality | desktop-1440 | 2% | [municipality--village-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/municipality--village-desktop-1440.webp) |
| municipality | wide-1920 | 2% | [municipality--village-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-wide-1920.png) |
| other | mobile-390 | 0% | [other--japan-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--japan-mobile-390.webp) |
| other | sm-640 | 0% | [other--japan-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-sm-640.png) |
| other | tablet-768 | 0% | [other--japan-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--japan-tablet-768.webp) |
| other | rail-992 | 0% | [other--japan-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-rail-992.png) |
| other | laptop-1024 | 0% | [other--japan-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--japan-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--japan-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--japan-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-wide-1920.png) |
| other | mobile-390 | 2% | [other--municipalities-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-theme-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-theme-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-theme-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-wide-1920.png) |
| other | mobile-390 | 7% | [other--municipalities-ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-ranking-mobile-390.webp) |
| other | sm-640 | 7% | [other--municipalities-ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-sm-640.png) |
| other | tablet-768 | 7% | [other--municipalities-ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-ranking-tablet-768.webp) |
| other | rail-992 | 8% | [other--municipalities-ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-rail-992.png) |
| other | laptop-1024 | 7% | [other--municipalities-ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-laptop-1024.png) |
| other | desktop-1440 | 8% | [other--municipalities-ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-ranking-desktop-1440.webp) |
| other | wide-1920 | 8% | [other--municipalities-ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-wide-1920.png) |
| other | mobile-390 | 7% | [other--municipalities-ranking-product-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-ranking-product-mobile-390.webp) |
| other | sm-640 | 8% | [other--municipalities-ranking-product-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-sm-640.png) |
| other | tablet-768 | 8% | [other--municipalities-ranking-product-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-ranking-product-tablet-768.webp) |
| other | rail-992 | 7% | [other--municipalities-ranking-product-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-rail-992.png) |
| other | laptop-1024 | 5% | [other--municipalities-ranking-product-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-laptop-1024.png) |
| other | desktop-1440 | 9% | [other--municipalities-ranking-product-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-ranking-product-desktop-1440.webp) |
| other | wide-1920 | 9% | [other--municipalities-ranking-product-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-pref-ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-pref-ranking-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-pref-ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-pref-ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-pref-ranking-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-pref-ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-pref-ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-pref-ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-pref-ranking-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-pref-ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-wide-1920.png) |
| other | mobile-390 | 19% | [other-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other-mobile-390.webp) |
| other | sm-640 | 11% | [other-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-sm-640.png) |
| other | tablet-768 | 14% | [other-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other-tablet-768.webp) |
| other | rail-992 | 12% | [other-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-rail-992.png) |
| other | laptop-1024 | 15% | [other-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-laptop-1024.png) |
| other | desktop-1440 | 12% | [other-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other-desktop-1440.webp) |
| other | wide-1920 | 12% | [other-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-wide-1920.png) |
| other | mobile-390 | 0% | [other--municipalities-pref-ranking-tokyo-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-pref-ranking-tokyo-mobile-390.webp) |
| other | sm-640 | 0% | [other--municipalities-pref-ranking-tokyo-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-sm-640.png) |
| other | tablet-768 | 0% | [other--municipalities-pref-ranking-tokyo-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-pref-ranking-tokyo-tablet-768.webp) |
| other | rail-992 | 0% | [other--municipalities-pref-ranking-tokyo-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-rail-992.png) |
| other | laptop-1024 | 0% | [other--municipalities-pref-ranking-tokyo-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--municipalities-pref-ranking-tokyo-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--municipalities-pref-ranking-tokyo-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--municipalities-pref-ranking-tokyo-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-wide-1920.png) |
| other | mobile-390 | 17% | [other--japan-theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--japan-theme-mobile-390.webp) |
| other | sm-640 | 19% | [other--japan-theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-sm-640.png) |
| other | tablet-768 | 10% | [other--japan-theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--japan-theme-tablet-768.webp) |
| other | rail-992 | 6% | [other--japan-theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-rail-992.png) |
| other | laptop-1024 | 4% | [other--japan-theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-laptop-1024.png) |
| other | desktop-1440 | 3% | [other--japan-theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--japan-theme-desktop-1440.webp) |
| other | wide-1920 | 2% | [other--japan-theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-wide-1920.png) |
| other | mobile-390 | 1% | [other--search-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--search-mobile-390.webp) |
| other | sm-640 | 0% | [other--search-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-sm-640.png) |
| other | tablet-768 | 2% | [other--search-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--search-tablet-768.webp) |
| other | rail-992 | 0% | [other--search-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-rail-992.png) |
| other | laptop-1024 | 0% | [other--search-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--search-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-12/other--search-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--search-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-wide-1920.png) |

## UI 指摘の場所

- `/`
  - a11y: aria-command-name (serious, 1 箇所)
- `/ranking`
  - a11y: aria-command-name (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/areas`
  - a11y: aria-command-name (serious, 1 箇所)
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/geo`
  - a11y: aria-valid-attr (critical, 1 箇所)
- `/geo/compare`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/geo/layers/population-mesh`
  - a11y: aria-command-name (serious, 1 箇所)
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - small_text: 10px「0人」
  - small_text: 10px「1〜99人」
  - small_text: 10px「100〜999人」
  - small_text: 10px「1,000〜4,999人」
  - small_text: 10px「5,000人以上」
- `/geo/population-land-price`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 2 箇所)
- `/geo/population-flood-risk/15/overlap`
  - a11y: button-name (critical, 1 箇所)
  - a11y: image-alt (critical, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/about`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/products`
  - a11y: frame-title (serious, 1 箇所)
  - a11y: link-name (serious, 4 箇所)
- `/themes/real-income`
  - a11y: color-contrast (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: link-name (serious, 5 箇所)
- `/themes/regional-transport`
  - title_changed: 「全国の自動車依存と移動手段｜自動車所有数量の推移と都道府県ランキング \| 統計で見る都道府県」→「全国の自動車依存と移動手段｜自家用車通勤・通学者数の推移と都道府県ランキング \| 統計で見る都道府県」
- `/areas/01000`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 北海道の特徴の解説 AI生成
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| よくある質問 Q. 北海道の総面積は全国で何位？ Q. 北海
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
- `/areas/04000`
  - title_changed: 「宮城県の統計データ｜海面漁業漁獲量 全国4位｜47都道府県比較 \| 統計で見る都道府県」→「宮城県の統計データ｜女性の食塩摂取量（年齢調整値） 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/07000`
  - degraded_image: https://storage.stats47.jp/app/areas/07000/specialty/nameko.webp (HTTP 404)
  - title_changed: 「福島県の統計データ｜清酒への支出 全国2位｜47都道府県比較 \| 統計で見る都道府県」→「福島県の統計データ｜男性の野菜摂取量（年齢調整値） 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/10000`
  - degraded_image: https://storage.stats47.jp/app/areas/10000/specialty/brix-nine.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/10000/specialty/aka-imo.webp (HTTP 404)
- `/areas/12000`
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/tomisato-suika.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/shiro-takenoko.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/mineoka-gyunyu.webp (HTTP 404)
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
- `/areas/38000`
  - title_changed: 「愛媛県の統計データ｜博物館数（人口100万人当たり） 全国8位｜47都道府県比較 \| 統計で見る都道府県」→「愛媛県の統計データ｜男性の食塩摂取量（年齢調整値） 全国4位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/39000`
  - degraded_image: https://storage.stats47.jp/app/areas/39000/specialty/monpa-ebi.webp (HTTP 404)
- `/areas/43000`
  - degraded_image: https://storage.stats47.jp/app/areas/43000/specialty/shichijo-melon.webp (HTTP 404)
- `/areas/45000`
  - degraded_image: https://storage.stats47.jp/app/areas/45000/specialty/miyazaki-jidokko.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/45000/specialty/miyazaki-boshiitake.webp (HTTP 404)
- `/areas/47000`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 沖縄県の特徴の解説 AI生成
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| よくある質問 Q. 沖縄県の年平均気温は全国で何位？ Q. 
  - a11y: aria-command-name (serious, 1 箇所)
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 1 箇所)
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
  - title_changed: 「沖縄県の統計データ｜粗出生率（人口千人当たり） 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「沖縄県の統計データ｜年平均気温 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/01000/regional-transport`
  - title_changed: 「北海道の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「北海道の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/02000/regional-transport`
  - title_changed: 「青森県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「青森県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/02000/landslide-exposure`
  - clipped_text: div.relative.flex.w-full "stats47Toggle Sidebar{"@context":"https:"
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 土砂災害を都道府県別に見る 北海道 岩手県 宮城県 秋田県 
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 青森県のほかのテーマ 人口動態 少子高齢化 暮らし・住まい 
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/areas/03000/regional-transport`
  - title_changed: 「岩手県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「岩手県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/04000/regional-transport`
  - title_changed: 「宮城県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「宮城県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/05000/regional-transport`
  - title_changed: 「秋田県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「秋田県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/06000/regional-transport`
  - title_changed: 「山形県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「山形県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/07000/regional-transport`
  - title_changed: 「福島県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「福島県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/08000/regional-transport`
  - title_changed: 「茨城県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「茨城県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/09000/regional-transport`
  - title_changed: 「栃木県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「栃木県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/10000/regional-transport`
  - title_changed: 「群馬県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「群馬県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/11000/regional-transport`
  - title_changed: 「埼玉県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「埼玉県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/12000/regional-transport`
  - title_changed: 「千葉県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「千葉県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/13000/population-dynamics`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 人口動態を都道府県別に見る 北海道 青森県 岩手県 宮城県 
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 東京都のほかのテーマ 少子高齢化 暮らし・住まい 地域経済 
  - a11y: frame-title (serious, 1 箇所)
  - a11y: image-alt (critical, 2 箇所)
  - a11y: link-name (serious, 1 箇所)
- `/areas/13000/regional-transport`
  - title_changed: 「東京都の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「東京都の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/14000/regional-transport`
  - title_changed: 「神奈川県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「神奈川県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/15000/regional-transport`
  - title_changed: 「新潟県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「新潟県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/16000/regional-transport`
  - title_changed: 「富山県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「富山県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/17000/regional-transport`
  - title_changed: 「石川県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「石川県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/18000/regional-transport`
  - title_changed: 「福井県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「福井県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/19000/regional-transport`
  - title_changed: 「山梨県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「山梨県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- `/areas/20000/regional-transport`
  - title_changed: 「長野県の自動車依存と移動手段｜自動車所有数量の全国順位 \| 統計で見る都道府県」→「長野県の自動車依存と移動手段｜自家用車通勤・通学者数・ガソリン消費量の全国順位 \| 統計で見る都道府県」
- ほか 116 URL (latest.json の ui_findings を参照)
