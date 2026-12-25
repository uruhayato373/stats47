# ページ品質監査 Latest — 2026-12-25

- モード: full / 対象 17982 URL / commit 0a201aedd1ddf61172b1cb8cdf1877412c3ad9b6
- 違反: **error 353 / warning 6707**

## テンプレート別集計

| テンプレート | URL数 | error | warning |
|---|---|---|---|
| home | 1 | 0 | 2 |
| ranking | 5263 | 0 | 330 |
| prefecture-list | 1 | 0 | 2 |
| theme | 57 | 5 | 14 |
| blog | 2 | 0 | 2 |
| geo-analysis | 240 | 3 | 64 |
| other | 4958 | 5 | 523 |
| prefecture-detail | 2538 | 271 | 833 |
| blog-article | 1057 | 14 | 1158 |
| category | 17 | 9 | 23 |
| survey | 175 | 30 | 110 |
| municipality | 3673 | 16 | 3646 |

## 違反の詳細

上位 100 件 (error を先に) / 全 7060 件。全件は R2 `state/page-quality/latest.json` (`npm run state:pull -- page-quality`)。

| URL | metric | 実測 | 前回 | 閾値 | 種別 |
|---|---|---|---|---|---|
| `/geo/layers` | html_bytes (delta_pct) | 327.9 | 364087 | <= 30 | 🚨 |
| `/geo/layers` | dom_nodes (delta_pct) | 153.5 | 1239 | <= 30 | 🚨 |
| `/geo/datasets/A31a` | html_bytes (delta_pct) | 38.2 | 557488 | <= 30 | 🚨 |
| `/themes/healthcare` | html_bytes (delta_pct) | 31 | 970133 | <= 30 | 🚨 |
| `/themes/agriculture-production` | html_bytes (delta_pct) | 30.8 | 489822 | <= 30 | 🚨 |
| `/themes/long-term-care` | html_bytes (delta_pct) | 34.2 | 473566 | <= 30 | 🚨 |
| `/themes/public-assistance` | html_bytes (delta_pct) | 36.5 | 451002 | <= 30 | 🚨 |
| `/themes/health-checkups` | html_bytes (delta_pct) | 38 | 624626 | <= 30 | 🚨 |
| `/areas/01000` | html_bytes (delta_pct) | 44 | 1383872 | <= 30 | 🚨 |
| `/areas/01000` | rsc_bytes (delta_pct) | 50.3 | 677461 | <= 30 | 🚨 |
| `/areas/01000` | dom_nodes (delta_pct) | 30.3 | 3618 | <= 30 | 🚨 |
| `/areas/02000` | html_bytes (delta_pct) | 46.7 | 1261519 | <= 30 | 🚨 |
| `/areas/02000` | dom_nodes (delta_pct) | 31.8 | 3338 | <= 30 | 🚨 |
| `/areas/03000` | html_bytes (delta_pct) | 47.8 | 1251703 | <= 30 | 🚨 |
| `/areas/03000` | dom_nodes (delta_pct) | 32.5 | 3315 | <= 30 | 🚨 |
| `/areas/04000` | html_bytes (delta_pct) | 47.9 | 1249773 | <= 30 | 🚨 |
| `/areas/04000` | dom_nodes (delta_pct) | 32.7 | 3308 | <= 30 | 🚨 |
| `/areas/05000` | html_bytes (delta_pct) | 47.7 | 1239296 | <= 30 | 🚨 |
| `/areas/05000` | dom_nodes (delta_pct) | 32.5 | 3281 | <= 30 | 🚨 |
| `/areas/06000` | html_bytes (delta_pct) | 47.4 | 1249651 | <= 30 | 🚨 |
| `/areas/06000` | dom_nodes (delta_pct) | 32.3 | 3306 | <= 30 | 🚨 |
| `/areas/07000` | html_bytes (delta_pct) | 47 | 1272104 | <= 30 | 🚨 |
| `/areas/07000` | dom_nodes (delta_pct) | 32.2 | 3356 | <= 30 | 🚨 |
| `/areas/08000` | html_bytes (delta_pct) | 47.9 | 1261675 | <= 30 | 🚨 |
| `/areas/08000` | dom_nodes (delta_pct) | 32.8 | 3334 | <= 30 | 🚨 |
| `/areas/09000` | html_bytes (delta_pct) | 48.1 | 1240283 | <= 30 | 🚨 |
| `/areas/09000` | dom_nodes (delta_pct) | 32.8 | 3281 | <= 30 | 🚨 |
| `/areas/10000` | html_bytes (delta_pct) | 47.9 | 1253091 | <= 30 | 🚨 |
| `/areas/10000` | dom_nodes (delta_pct) | 32.6 | 3320 | <= 30 | 🚨 |
| `/areas/11000` | html_bytes (delta_pct) | 46.9 | 1285144 | <= 30 | 🚨 |
| `/areas/11000` | dom_nodes (delta_pct) | 32.2 | 3385 | <= 30 | 🚨 |
| `/areas/12000` | html_bytes (delta_pct) | 47.1 | 1276306 | <= 30 | 🚨 |
| `/areas/12000` | dom_nodes (delta_pct) | 32.1 | 3370 | <= 30 | 🚨 |
| `/areas/13000` | html_bytes (delta_pct) | 47 | 1276834 | <= 30 | 🚨 |
| `/areas/13000` | rsc_bytes (delta_pct) | 54.3 | 619943 | <= 30 | 🚨 |
| `/areas/13000` | dom_nodes (delta_pct) | 32.2 | 3368 | <= 30 | 🚨 |
| `/areas/14000` | html_bytes (delta_pct) | 48.2 | 1255535 | <= 30 | 🚨 |
| `/areas/14000` | dom_nodes (delta_pct) | 32.9 | 3321 | <= 30 | 🚨 |
| `/areas/15000` | html_bytes (delta_pct) | 47.8 | 1251612 | <= 30 | 🚨 |
| `/areas/15000` | dom_nodes (delta_pct) | 32.5 | 3316 | <= 30 | 🚨 |
| `/areas/16000` | html_bytes (delta_pct) | 47.1 | 1238019 | <= 30 | 🚨 |
| `/areas/16000` | dom_nodes (delta_pct) | 32 | 3280 | <= 30 | 🚨 |
| `/areas/17000` | html_bytes (delta_pct) | 47.3 | 1245097 | <= 30 | 🚨 |
| `/areas/17000` | dom_nodes (delta_pct) | 32.2 | 3299 | <= 30 | 🚨 |
| `/areas/18000` | html_bytes (delta_pct) | 45.6 | 1245044 | <= 30 | 🚨 |
| `/areas/18000` | dom_nodes (delta_pct) | 31.2 | 3298 | <= 30 | 🚨 |
| `/areas/19000` | html_bytes (delta_pct) | 46.6 | 1251464 | <= 30 | 🚨 |
| `/areas/19000` | dom_nodes (delta_pct) | 31.7 | 3315 | <= 30 | 🚨 |
| `/areas/20000` | html_bytes (delta_pct) | 46.3 | 1297152 | <= 30 | 🚨 |
| `/areas/20000` | dom_nodes (delta_pct) | 31.8 | 3419 | <= 30 | 🚨 |
| `/areas/21000` | html_bytes (delta_pct) | 47.6 | 1265547 | <= 30 | 🚨 |
| `/areas/21000` | dom_nodes (delta_pct) | 32.4 | 3351 | <= 30 | 🚨 |
| `/areas/22000` | html_bytes (delta_pct) | 48 | 1258408 | <= 30 | 🚨 |
| `/areas/22000` | dom_nodes (delta_pct) | 32.8 | 3331 | <= 30 | 🚨 |
| `/areas/23000` | html_bytes (delta_pct) | 47.4 | 1277978 | <= 30 | 🚨 |
| `/areas/23000` | dom_nodes (delta_pct) | 32.3 | 3376 | <= 30 | 🚨 |
| `/areas/24000` | html_bytes (delta_pct) | 47.9 | 1252425 | <= 30 | 🚨 |
| `/areas/24000` | dom_nodes (delta_pct) | 32.7 | 3319 | <= 30 | 🚨 |
| `/areas/25000` | html_bytes (delta_pct) | 48 | 1234192 | <= 30 | 🚨 |
| `/areas/25000` | dom_nodes (delta_pct) | 32.7 | 3267 | <= 30 | 🚨 |
| `/areas/26000` | html_bytes (delta_pct) | 47.6 | 1243498 | <= 30 | 🚨 |
| `/areas/26000` | dom_nodes (delta_pct) | 32.4 | 3290 | <= 30 | 🚨 |
| `/areas/27000` | html_bytes (delta_pct) | 47.4 | 1261158 | <= 30 | 🚨 |
| `/areas/27000` | dom_nodes (delta_pct) | 32.3 | 3333 | <= 30 | 🚨 |
| `/areas/28000` | html_bytes (delta_pct) | 47.7 | 1263264 | <= 30 | 🚨 |
| `/areas/28000` | dom_nodes (delta_pct) | 32.6 | 3339 | <= 30 | 🚨 |
| `/areas/29000` | html_bytes (delta_pct) | 47.4 | 1254245 | <= 30 | 🚨 |
| `/areas/29000` | dom_nodes (delta_pct) | 32.2 | 3316 | <= 30 | 🚨 |
| `/areas/30000` | html_bytes (delta_pct) | 45.4 | 1246403 | <= 30 | 🚨 |
| `/areas/30000` | dom_nodes (delta_pct) | 30.9 | 3297 | <= 30 | 🚨 |
| `/areas/31000` | html_bytes (delta_pct) | 35.9 | 1240547 | <= 30 | 🚨 |
| `/areas/32000` | html_bytes (delta_pct) | 36.2 | 1236565 | <= 30 | 🚨 |
| `/areas/33000` | html_bytes (delta_pct) | 48 | 1242069 | <= 30 | 🚨 |
| `/areas/33000` | dom_nodes (delta_pct) | 32.8 | 3285 | <= 30 | 🚨 |
| `/areas/34000` | html_bytes (delta_pct) | 48.4 | 1238134 | <= 30 | 🚨 |
| `/areas/34000` | dom_nodes (delta_pct) | 32.9 | 3278 | <= 30 | 🚨 |
| `/areas/35000` | html_bytes (delta_pct) | 48.1 | 1237170 | <= 30 | 🚨 |
| `/areas/35000` | dom_nodes (delta_pct) | 32.8 | 3277 | <= 30 | 🚨 |
| `/areas/36000` | html_bytes (delta_pct) | 45.5 | 1243946 | <= 30 | 🚨 |
| `/areas/36000` | dom_nodes (delta_pct) | 31 | 3294 | <= 30 | 🚨 |
| `/areas/37000` | html_bytes (delta_pct) | 45 | 1235602 | <= 30 | 🚨 |
| `/areas/37000` | dom_nodes (delta_pct) | 30.6 | 3274 | <= 30 | 🚨 |
| `/areas/38000` | html_bytes (delta_pct) | 47.7 | 1233301 | <= 30 | 🚨 |
| `/areas/38000` | dom_nodes (delta_pct) | 32.6 | 3262 | <= 30 | 🚨 |
| `/areas/39000` | html_bytes (delta_pct) | 47.1 | 1242940 | <= 30 | 🚨 |
| `/areas/39000` | dom_nodes (delta_pct) | 32.1 | 3290 | <= 30 | 🚨 |
| `/areas/40000` | html_bytes (delta_pct) | 47 | 1279981 | <= 30 | 🚨 |
| `/areas/40000` | dom_nodes (delta_pct) | 32.1 | 3380 | <= 30 | 🚨 |
| `/areas/41000` | html_bytes (delta_pct) | 46.7 | 1237580 | <= 30 | 🚨 |
| `/areas/41000` | dom_nodes (delta_pct) | 31.8 | 3280 | <= 30 | 🚨 |
| `/areas/42000` | html_bytes (delta_pct) | 47.3 | 1246294 | <= 30 | 🚨 |
| `/areas/42000` | dom_nodes (delta_pct) | 32.2 | 3303 | <= 30 | 🚨 |
| `/areas/43000` | html_bytes (delta_pct) | 47.1 | 1261890 | <= 30 | 🚨 |
| `/areas/43000` | dom_nodes (delta_pct) | 32.2 | 3335 | <= 30 | 🚨 |
| `/areas/44000` | html_bytes (delta_pct) | 47.6 | 1234683 | <= 30 | 🚨 |
| `/areas/44000` | dom_nodes (delta_pct) | 32.4 | 3267 | <= 30 | 🚨 |
| `/areas/45000` | html_bytes (delta_pct) | 45.4 | 1249665 | <= 30 | 🚨 |
| `/areas/45000` | dom_nodes (delta_pct) | 30.9 | 3310 | <= 30 | 🚨 |
| `/areas/46000` | html_bytes (delta_pct) | 47.2 | 1264909 | <= 30 | 🚨 |
| `/areas/46000` | dom_nodes (delta_pct) | 32.1 | 3347 | <= 30 | 🚨 |

## 代表URLのスクショ (先週比の変化)

| テンプレート | 端末 | 先週比 | スクショ |
|---|---|---|---|
| home | mobile-390 | 9% | [home-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/home-mobile-390.webp) |
| home | sm-640 | 4% | [home-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-sm-640.png) |
| home | tablet-768 | 9% | [home-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/home-tablet-768.webp) |
| home | rail-992 | 4% | [home-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-rail-992.png) |
| home | laptop-1024 | 8% | [home-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-laptop-1024.png) |
| home | desktop-1440 | 3% | [home-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/home-desktop-1440.webp) |
| home | wide-1920 | 3% | [home-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-wide-1920.png) |
| ranking | mobile-390 | 1% | [ranking--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--index-mobile-390.webp) |
| ranking | sm-640 | 0% | [ranking--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-sm-640.png) |
| ranking | tablet-768 | 0% | [ranking--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--index-tablet-768.webp) |
| ranking | rail-992 | 0% | [ranking--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-rail-992.png) |
| ranking | laptop-1024 | 0% | [ranking--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-laptop-1024.png) |
| ranking | desktop-1440 | 1% | [ranking--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--index-desktop-1440.webp) |
| ranking | wide-1920 | 0% | [ranking--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--index-wide-1920.png) |
| prefecture-list | mobile-390 | 1% | [prefecture-list-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-list-mobile-390.webp) |
| prefecture-list | sm-640 | 0% | [prefecture-list-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-sm-640.png) |
| prefecture-list | tablet-768 | 0% | [prefecture-list-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-list-tablet-768.webp) |
| prefecture-list | rail-992 | 0% | [prefecture-list-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-rail-992.png) |
| prefecture-list | laptop-1024 | 0% | [prefecture-list-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-laptop-1024.png) |
| prefecture-list | desktop-1440 | 0% | [prefecture-list-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-list-desktop-1440.webp) |
| prefecture-list | wide-1920 | 0% | [prefecture-list-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-wide-1920.png) |
| theme | mobile-390 | 0% | [theme--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme--index-mobile-390.webp) |
| theme | sm-640 | 0% | [theme--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-sm-640.png) |
| theme | tablet-768 | 0% | [theme--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme--index-tablet-768.webp) |
| theme | rail-992 | 0% | [theme--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-rail-992.png) |
| theme | laptop-1024 | 0% | [theme--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-laptop-1024.png) |
| theme | desktop-1440 | 0% | [theme--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme--index-desktop-1440.webp) |
| theme | wide-1920 | 0% | [theme--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--index-wide-1920.png) |
| geo-analysis | mobile-390 | 15% | [geo-analysis-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis-mobile-390.webp) |
| geo-analysis | sm-640 | 14% | [geo-analysis-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-sm-640.png) |
| geo-analysis | tablet-768 | 20% | [geo-analysis-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis-tablet-768.webp) |
| geo-analysis | rail-992 | 21% | [geo-analysis-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-rail-992.png) |
| geo-analysis | laptop-1024 | 20% | [geo-analysis-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-laptop-1024.png) |
| geo-analysis | desktop-1440 | 19% | [geo-analysis-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis-desktop-1440.webp) |
| geo-analysis | wide-1920 | 19% | [geo-analysis-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-wide-1920.png) |
| geo-analysis | mobile-390 | 0% | [geo-analysis--compare-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--compare-mobile-390.webp) |
| geo-analysis | sm-640 | 0% | [geo-analysis--compare-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-sm-640.png) |
| geo-analysis | tablet-768 | 0% | [geo-analysis--compare-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--compare-tablet-768.webp) |
| geo-analysis | rail-992 | 0% | [geo-analysis--compare-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-rail-992.png) |
| geo-analysis | laptop-1024 | 1% | [geo-analysis--compare-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-laptop-1024.png) |
| geo-analysis | desktop-1440 | 1% | [geo-analysis--compare-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--compare-desktop-1440.webp) |
| geo-analysis | wide-1920 | 1% | [geo-analysis--compare-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--compare-wide-1920.png) |
| geo-analysis | mobile-390 | 12% | [geo-analysis--layer-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--layer-mobile-390.webp) |
| geo-analysis | sm-640 | 12% | [geo-analysis--layer-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-sm-640.png) |
| geo-analysis | tablet-768 | 12% | [geo-analysis--layer-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--layer-tablet-768.webp) |
| geo-analysis | rail-992 | 12% | [geo-analysis--layer-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-rail-992.png) |
| geo-analysis | laptop-1024 | 11% | [geo-analysis--layer-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-laptop-1024.png) |
| geo-analysis | desktop-1440 | 1% | [geo-analysis--layer-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--layer-desktop-1440.webp) |
| geo-analysis | wide-1920 | 1% | [geo-analysis--layer-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--layer-wide-1920.png) |
| geo-analysis | mobile-390 | 9% | [geo-analysis--analysis-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--analysis-mobile-390.webp) |
| geo-analysis | sm-640 | 7% | [geo-analysis--analysis-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-sm-640.png) |
| geo-analysis | tablet-768 | 6% | [geo-analysis--analysis-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--analysis-tablet-768.webp) |
| geo-analysis | rail-992 | 5% | [geo-analysis--analysis-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-rail-992.png) |
| geo-analysis | laptop-1024 | 5% | [geo-analysis--analysis-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-laptop-1024.png) |
| geo-analysis | desktop-1440 | 5% | [geo-analysis--analysis-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--analysis-desktop-1440.webp) |
| geo-analysis | wide-1920 | 3% | [geo-analysis--analysis-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-wide-1920.png) |
| geo-analysis | mobile-390 | 8% | [geo-analysis--analysis-pref-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--analysis-pref-mobile-390.webp) |
| geo-analysis | sm-640 | 6% | [geo-analysis--analysis-pref-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-sm-640.png) |
| geo-analysis | tablet-768 | 5% | [geo-analysis--analysis-pref-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--analysis-pref-tablet-768.webp) |
| geo-analysis | rail-992 | 5% | [geo-analysis--analysis-pref-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-rail-992.png) |
| geo-analysis | laptop-1024 | 4% | [geo-analysis--analysis-pref-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-laptop-1024.png) |
| geo-analysis | desktop-1440 | 3% | [geo-analysis--analysis-pref-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--analysis-pref-desktop-1440.webp) |
| geo-analysis | wide-1920 | 3% | [geo-analysis--analysis-pref-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--analysis-pref-wide-1920.png) |
| geo-analysis | mobile-390 | 10% | [geo-analysis--dataset-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--dataset-mobile-390.webp) |
| geo-analysis | sm-640 | 8% | [geo-analysis--dataset-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-sm-640.png) |
| geo-analysis | tablet-768 | 8% | [geo-analysis--dataset-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--dataset-tablet-768.webp) |
| geo-analysis | rail-992 | 7% | [geo-analysis--dataset-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-rail-992.png) |
| geo-analysis | laptop-1024 | 6% | [geo-analysis--dataset-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-laptop-1024.png) |
| geo-analysis | desktop-1440 | 7% | [geo-analysis--dataset-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/geo-analysis--dataset-desktop-1440.webp) |
| geo-analysis | wide-1920 | 5% | [geo-analysis--dataset-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis--dataset-wide-1920.png) |
| other | mobile-390 | 0% | [other--about-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--about-mobile-390.webp) |
| other | sm-640 | 0% | [other--about-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-sm-640.png) |
| other | tablet-768 | 0% | [other--about-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--about-tablet-768.webp) |
| other | rail-992 | 0% | [other--about-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-rail-992.png) |
| other | laptop-1024 | 0% | [other--about-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--about-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--about-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--about-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--about-wide-1920.png) |
| other | mobile-390 | 0% | [other--products-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--products-mobile-390.webp) |
| other | sm-640 | 0% | [other--products-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-sm-640.png) |
| other | tablet-768 | 0% | [other--products-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--products-tablet-768.webp) |
| other | rail-992 | 0% | [other--products-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-rail-992.png) |
| other | laptop-1024 | 0% | [other--products-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--products-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--products-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--products-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--products-wide-1920.png) |
| other | mobile-390 | 0% | [other--product-item-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--product-item-mobile-390.webp) |
| other | sm-640 | 0% | [other--product-item-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-sm-640.png) |
| other | tablet-768 | 0% | [other--product-item-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--product-item-tablet-768.webp) |
| other | rail-992 | 0% | [other--product-item-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-rail-992.png) |
| other | laptop-1024 | 0% | [other--product-item-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--product-item-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--product-item-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--product-item-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--product-item-wide-1920.png) |
| other | mobile-390 | 9% | [other--privacy-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--privacy-mobile-390.webp) |
| other | sm-640 | 7% | [other--privacy-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-sm-640.png) |
| other | tablet-768 | 6% | [other--privacy-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--privacy-tablet-768.webp) |
| other | rail-992 | 5% | [other--privacy-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-rail-992.png) |
| other | laptop-1024 | 4% | [other--privacy-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-laptop-1024.png) |
| other | desktop-1440 | 3% | [other--privacy-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--privacy-desktop-1440.webp) |
| other | wide-1920 | 2% | [other--privacy-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--privacy-wide-1920.png) |
| other | mobile-390 | 0% | [other--terms-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--terms-mobile-390.webp) |
| other | sm-640 | 0% | [other--terms-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-sm-640.png) |
| other | tablet-768 | 0% | [other--terms-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--terms-tablet-768.webp) |
| other | rail-992 | 0% | [other--terms-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-rail-992.png) |
| other | laptop-1024 | 0% | [other--terms-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-laptop-1024.png) |
| other | desktop-1440 | 0% | [other--terms-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--terms-desktop-1440.webp) |
| other | wide-1920 | 0% | [other--terms-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--terms-wide-1920.png) |
| theme | mobile-390 | 16% | [theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme-mobile-390.webp) |
| theme | sm-640 | 12% | [theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-sm-640.png) |
| theme | tablet-768 | 12% | [theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme-tablet-768.webp) |
| theme | rail-992 | 8% | [theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-rail-992.png) |
| theme | laptop-1024 | 9% | [theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-laptop-1024.png) |
| theme | desktop-1440 | 6% | [theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme-desktop-1440.webp) |
| theme | wide-1920 | 4% | [theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-wide-1920.png) |
| theme | mobile-390 | 16% | [theme--real-income-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme--real-income-mobile-390.webp) |
| theme | sm-640 | 12% | [theme--real-income-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-sm-640.png) |
| theme | tablet-768 | 12% | [theme--real-income-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme--real-income-tablet-768.webp) |
| theme | rail-992 | 9% | [theme--real-income-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-rail-992.png) |
| theme | laptop-1024 | 9% | [theme--real-income-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-laptop-1024.png) |
| theme | desktop-1440 | 7% | [theme--real-income-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/theme--real-income-desktop-1440.webp) |
| theme | wide-1920 | 6% | [theme--real-income-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme--real-income-wide-1920.png) |
| prefecture-detail | mobile-390 | 27% | [prefecture-detail--hokkaido-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--hokkaido-mobile-390.webp) |
| prefecture-detail | sm-640 | 13% | [prefecture-detail--hokkaido-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-sm-640.png) |
| prefecture-detail | tablet-768 | 18% | [prefecture-detail--hokkaido-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--hokkaido-tablet-768.webp) |
| prefecture-detail | rail-992 | 12% | [prefecture-detail--hokkaido-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-rail-992.png) |
| prefecture-detail | laptop-1024 | 17% | [prefecture-detail--hokkaido-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 8% | [prefecture-detail--hokkaido-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--hokkaido-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 6% | [prefecture-detail--hokkaido-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--hokkaido-wide-1920.png) |
| prefecture-detail | mobile-390 | 28% | [prefecture-detail-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail-mobile-390.webp) |
| prefecture-detail | sm-640 | 14% | [prefecture-detail-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-sm-640.png) |
| prefecture-detail | tablet-768 | 18% | [prefecture-detail-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail-tablet-768.webp) |
| prefecture-detail | rail-992 | 12% | [prefecture-detail-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-rail-992.png) |
| prefecture-detail | laptop-1024 | 18% | [prefecture-detail-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 10% | [prefecture-detail-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 8% | [prefecture-detail-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-wide-1920.png) |
| prefecture-detail | mobile-390 | 22% | [prefecture-detail--okinawa-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--okinawa-mobile-390.webp) |
| prefecture-detail | sm-640 | 8% | [prefecture-detail--okinawa-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-sm-640.png) |
| prefecture-detail | tablet-768 | 9% | [prefecture-detail--okinawa-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--okinawa-tablet-768.webp) |
| prefecture-detail | rail-992 | 9% | [prefecture-detail--okinawa-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-rail-992.png) |
| prefecture-detail | laptop-1024 | 8% | [prefecture-detail--okinawa-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 5% | [prefecture-detail--okinawa-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--okinawa-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 4% | [prefecture-detail--okinawa-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--okinawa-wide-1920.png) |
| prefecture-detail | mobile-390 | 13% | [prefecture-detail--theme-geo-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-geo-mobile-390.webp) |
| prefecture-detail | sm-640 | 16% | [prefecture-detail--theme-geo-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-sm-640.png) |
| prefecture-detail | tablet-768 | 13% | [prefecture-detail--theme-geo-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-geo-tablet-768.webp) |
| prefecture-detail | rail-992 | 6% | [prefecture-detail--theme-geo-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-rail-992.png) |
| prefecture-detail | laptop-1024 | 7% | [prefecture-detail--theme-geo-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 4% | [prefecture-detail--theme-geo-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-geo-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 3% | [prefecture-detail--theme-geo-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-geo-wide-1920.png) |
| prefecture-detail | mobile-390 | 10% | [prefecture-detail--theme-population-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-population-mobile-390.webp) |
| prefecture-detail | sm-640 | 13% | [prefecture-detail--theme-population-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-sm-640.png) |
| prefecture-detail | tablet-768 | 7% | [prefecture-detail--theme-population-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-population-tablet-768.webp) |
| prefecture-detail | rail-992 | 7% | [prefecture-detail--theme-population-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-rail-992.png) |
| prefecture-detail | laptop-1024 | 5% | [prefecture-detail--theme-population-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 5% | [prefecture-detail--theme-population-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-population-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 3% | [prefecture-detail--theme-population-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-population-wide-1920.png) |
| prefecture-detail | mobile-390 | 21% | [prefecture-detail--theme-care-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-care-mobile-390.webp) |
| prefecture-detail | sm-640 | 13% | [prefecture-detail--theme-care-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-sm-640.png) |
| prefecture-detail | tablet-768 | 13% | [prefecture-detail--theme-care-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-care-tablet-768.webp) |
| prefecture-detail | rail-992 | 10% | [prefecture-detail--theme-care-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-rail-992.png) |
| prefecture-detail | laptop-1024 | 7% | [prefecture-detail--theme-care-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-laptop-1024.png) |
| prefecture-detail | desktop-1440 | 6% | [prefecture-detail--theme-care-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/prefecture-detail--theme-care-desktop-1440.webp) |
| prefecture-detail | wide-1920 | 4% | [prefecture-detail--theme-care-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail--theme-care-wide-1920.png) |
| ranking | mobile-390 | 12% | [ranking--single-year-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--single-year-mobile-390.webp) |
| ranking | sm-640 | 7% | [ranking--single-year-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-sm-640.png) |
| ranking | tablet-768 | 8% | [ranking--single-year-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--single-year-tablet-768.webp) |
| ranking | rail-992 | 7% | [ranking--single-year-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-rail-992.png) |
| ranking | laptop-1024 | 5% | [ranking--single-year-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-laptop-1024.png) |
| ranking | desktop-1440 | 5% | [ranking--single-year-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--single-year-desktop-1440.webp) |
| ranking | wide-1920 | 4% | [ranking--single-year-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--single-year-wide-1920.png) |
| ranking | mobile-390 | 14% | [ranking--old-2years-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--old-2years-mobile-390.webp) |
| ranking | sm-640 | 12% | [ranking--old-2years-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-sm-640.png) |
| ranking | tablet-768 | 13% | [ranking--old-2years-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--old-2years-tablet-768.webp) |
| ranking | rail-992 | 17% | [ranking--old-2years-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-rail-992.png) |
| ranking | laptop-1024 | 9% | [ranking--old-2years-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-laptop-1024.png) |
| ranking | desktop-1440 | 5% | [ranking--old-2years-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--old-2years-desktop-1440.webp) |
| ranking | wide-1920 | 4% | [ranking--old-2years-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--old-2years-wide-1920.png) |
| ranking | mobile-390 | 20% | [ranking--kakei-city-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--kakei-city-mobile-390.webp) |
| ranking | sm-640 | 11% | [ranking--kakei-city-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-sm-640.png) |
| ranking | tablet-768 | 12% | [ranking--kakei-city-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--kakei-city-tablet-768.webp) |
| ranking | rail-992 | 13% | [ranking--kakei-city-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-rail-992.png) |
| ranking | laptop-1024 | 9% | [ranking--kakei-city-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-laptop-1024.png) |
| ranking | desktop-1440 | 4% | [ranking--kakei-city-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--kakei-city-desktop-1440.webp) |
| ranking | wide-1920 | 4% | [ranking--kakei-city-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-wide-1920.png) |
| ranking | mobile-390 | 21% | [ranking--negative-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--negative-mobile-390.webp) |
| ranking | sm-640 | 12% | [ranking--negative-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-sm-640.png) |
| ranking | tablet-768 | 12% | [ranking--negative-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--negative-tablet-768.webp) |
| ranking | rail-992 | 13% | [ranking--negative-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-rail-992.png) |
| ranking | laptop-1024 | 9% | [ranking--negative-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-laptop-1024.png) |
| ranking | desktop-1440 | 5% | [ranking--negative-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--negative-desktop-1440.webp) |
| ranking | wide-1920 | 4% | [ranking--negative-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--negative-wide-1920.png) |
| ranking | mobile-390 | 9% | [ranking--long-title-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--long-title-mobile-390.webp) |
| ranking | sm-640 | 9% | [ranking--long-title-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-sm-640.png) |
| ranking | tablet-768 | 7% | [ranking--long-title-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--long-title-tablet-768.webp) |
| ranking | rail-992 | 7% | [ranking--long-title-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-rail-992.png) |
| ranking | laptop-1024 | 6% | [ranking--long-title-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-laptop-1024.png) |
| ranking | desktop-1440 | 5% | [ranking--long-title-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking--long-title-desktop-1440.webp) |
| ranking | wide-1920 | 5% | [ranking--long-title-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--long-title-wide-1920.png) |
| ranking | mobile-390 | 23% | [ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking-mobile-390.webp) |
| ranking | sm-640 | 13% | [ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-sm-640.png) |
| ranking | tablet-768 | 12% | [ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking-tablet-768.webp) |
| ranking | rail-992 | 13% | [ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-rail-992.png) |
| ranking | laptop-1024 | 11% | [ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-laptop-1024.png) |
| ranking | desktop-1440 | 6% | [ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/ranking-desktop-1440.webp) |
| ranking | wide-1920 | 5% | [ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-wide-1920.png) |
| blog | mobile-390 | 66% | [blog-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-mobile-390.webp) |
| blog | sm-640 | 34% | [blog-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-sm-640.png) |
| blog | tablet-768 | 49% | [blog-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-tablet-768.webp) |
| blog | rail-992 | 35% | [blog-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-rail-992.png) |
| blog | laptop-1024 | 41% | [blog-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-laptop-1024.png) |
| blog | desktop-1440 | 20% | [blog-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-desktop-1440.webp) |
| blog | wide-1920 | 20% | [blog-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-wide-1920.png) |
| blog-article | mobile-390 | 8% | [blog-article-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-article-mobile-390.webp) |
| blog-article | sm-640 | 6% | [blog-article-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-sm-640.png) |
| blog-article | tablet-768 | 5% | [blog-article-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-article-tablet-768.webp) |
| blog-article | rail-992 | 3% | [blog-article-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-rail-992.png) |
| blog-article | laptop-1024 | 3% | [blog-article-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-laptop-1024.png) |
| blog-article | desktop-1440 | 3% | [blog-article-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-article-desktop-1440.webp) |
| blog-article | wide-1920 | 2% | [blog-article-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-wide-1920.png) |
| blog-article | mobile-390 | 16% | [blog-article--charts-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-article--charts-mobile-390.webp) |
| blog-article | sm-640 | 5% | [blog-article--charts-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-sm-640.png) |
| blog-article | tablet-768 | 2% | [blog-article--charts-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-article--charts-tablet-768.webp) |
| blog-article | rail-992 | 1% | [blog-article--charts-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-rail-992.png) |
| blog-article | laptop-1024 | 1% | [blog-article--charts-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-laptop-1024.png) |
| blog-article | desktop-1440 | 1% | [blog-article--charts-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/blog-article--charts-desktop-1440.webp) |
| blog-article | wide-1920 | 1% | [blog-article--charts-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article--charts-wide-1920.png) |
| category | mobile-390 | 6% | [category--landweather-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/category--landweather-mobile-390.webp) |
| category | sm-640 | 4% | [category--landweather-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-sm-640.png) |
| category | tablet-768 | 4% | [category--landweather-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/category--landweather-tablet-768.webp) |
| category | rail-992 | 4% | [category--landweather-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-rail-992.png) |
| category | laptop-1024 | 3% | [category--landweather-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-laptop-1024.png) |
| category | desktop-1440 | 6% | [category--landweather-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/category--landweather-desktop-1440.webp) |
| category | wide-1920 | 6% | [category--landweather-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-wide-1920.png) |
| category | mobile-390 | 6% | [category-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/category-mobile-390.webp) |
| category | sm-640 | 4% | [category-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-sm-640.png) |
| category | tablet-768 | 3% | [category-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/category-tablet-768.webp) |
| category | rail-992 | 3% | [category-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-rail-992.png) |
| category | laptop-1024 | 2% | [category-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-laptop-1024.png) |
| category | desktop-1440 | 3% | [category-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/category-desktop-1440.webp) |
| category | wide-1920 | 2% | [category-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-wide-1920.png) |
| survey | mobile-390 | 9% | [survey--index-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey--index-mobile-390.webp) |
| survey | sm-640 | 4% | [survey--index-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-sm-640.png) |
| survey | tablet-768 | 3% | [survey--index-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey--index-tablet-768.webp) |
| survey | rail-992 | 5% | [survey--index-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-rail-992.png) |
| survey | laptop-1024 | 3% | [survey--index-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-laptop-1024.png) |
| survey | desktop-1440 | 5% | [survey--index-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey--index-desktop-1440.webp) |
| survey | wide-1920 | 4% | [survey--index-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-wide-1920.png) |
| survey | mobile-390 | 26% | [survey-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey-mobile-390.webp) |
| survey | sm-640 | 11% | [survey-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-sm-640.png) |
| survey | tablet-768 | 17% | [survey-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey-tablet-768.webp) |
| survey | rail-992 | 9% | [survey-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-rail-992.png) |
| survey | laptop-1024 | 15% | [survey-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-laptop-1024.png) |
| survey | desktop-1440 | 9% | [survey-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey-desktop-1440.webp) |
| survey | wide-1920 | 8% | [survey-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-wide-1920.png) |
| survey | mobile-390 | 32% | [survey--police-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey--police-mobile-390.webp) |
| survey | sm-640 | 20% | [survey--police-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-sm-640.png) |
| survey | tablet-768 | 22% | [survey--police-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey--police-tablet-768.webp) |
| survey | rail-992 | 17% | [survey--police-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-rail-992.png) |
| survey | laptop-1024 | 18% | [survey--police-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-laptop-1024.png) |
| survey | desktop-1440 | 15% | [survey--police-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/survey--police-desktop-1440.webp) |
| survey | wide-1920 | 13% | [survey--police-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--police-wide-1920.png) |
| municipality | mobile-390 | 10% | [municipality--designated-city-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality--designated-city-mobile-390.webp) |
| municipality | sm-640 | 9% | [municipality--designated-city-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-sm-640.png) |
| municipality | tablet-768 | 9% | [municipality--designated-city-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality--designated-city-tablet-768.webp) |
| municipality | rail-992 | 12% | [municipality--designated-city-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-rail-992.png) |
| municipality | laptop-1024 | 5% | [municipality--designated-city-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-laptop-1024.png) |
| municipality | desktop-1440 | 5% | [municipality--designated-city-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality--designated-city-desktop-1440.webp) |
| municipality | wide-1920 | 4% | [municipality--designated-city-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--designated-city-wide-1920.png) |
| municipality | mobile-390 | 8% | [municipality-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality-mobile-390.webp) |
| municipality | sm-640 | 8% | [municipality-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-sm-640.png) |
| municipality | tablet-768 | 9% | [municipality-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality-tablet-768.webp) |
| municipality | rail-992 | 10% | [municipality-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-rail-992.png) |
| municipality | laptop-1024 | 4% | [municipality-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-laptop-1024.png) |
| municipality | desktop-1440 | 5% | [municipality-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality-desktop-1440.webp) |
| municipality | wide-1920 | 4% | [municipality-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-wide-1920.png) |
| municipality | mobile-390 | 9% | [municipality--village-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality--village-mobile-390.webp) |
| municipality | sm-640 | 9% | [municipality--village-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-sm-640.png) |
| municipality | tablet-768 | 10% | [municipality--village-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality--village-tablet-768.webp) |
| municipality | rail-992 | 12% | [municipality--village-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-rail-992.png) |
| municipality | laptop-1024 | 5% | [municipality--village-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-laptop-1024.png) |
| municipality | desktop-1440 | 5% | [municipality--village-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/municipality--village-desktop-1440.webp) |
| municipality | wide-1920 | 4% | [municipality--village-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality--village-wide-1920.png) |
| other | mobile-390 | 10% | [other--japan-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--japan-mobile-390.webp) |
| other | sm-640 | 32% | [other--japan-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-sm-640.png) |
| other | tablet-768 | 26% | [other--japan-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--japan-tablet-768.webp) |
| other | rail-992 | 14% | [other--japan-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-rail-992.png) |
| other | laptop-1024 | 38% | [other--japan-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-laptop-1024.png) |
| other | desktop-1440 | 25% | [other--japan-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--japan-desktop-1440.webp) |
| other | wide-1920 | 22% | [other--japan-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-wide-1920.png) |
| other | mobile-390 | 5% | [other--municipalities-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-mobile-390.webp) |
| other | sm-640 | 6% | [other--municipalities-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-sm-640.png) |
| other | tablet-768 | 4% | [other--municipalities-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-tablet-768.webp) |
| other | rail-992 | 3% | [other--municipalities-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-rail-992.png) |
| other | laptop-1024 | 3% | [other--municipalities-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-laptop-1024.png) |
| other | desktop-1440 | 2% | [other--municipalities-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-desktop-1440.webp) |
| other | wide-1920 | 2% | [other--municipalities-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-wide-1920.png) |
| other | mobile-390 | 3% | [other--municipalities-theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-theme-mobile-390.webp) |
| other | sm-640 | 1% | [other--municipalities-theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-sm-640.png) |
| other | tablet-768 | 1% | [other--municipalities-theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-theme-tablet-768.webp) |
| other | rail-992 | 1% | [other--municipalities-theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-rail-992.png) |
| other | laptop-1024 | 1% | [other--municipalities-theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-laptop-1024.png) |
| other | desktop-1440 | 1% | [other--municipalities-theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-theme-desktop-1440.webp) |
| other | wide-1920 | 1% | [other--municipalities-theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-wide-1920.png) |
| other | mobile-390 | 13% | [other--municipalities-ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-ranking-mobile-390.webp) |
| other | sm-640 | 24% | [other--municipalities-ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-sm-640.png) |
| other | tablet-768 | 9% | [other--municipalities-ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-ranking-tablet-768.webp) |
| other | rail-992 | 4% | [other--municipalities-ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-rail-992.png) |
| other | laptop-1024 | 4% | [other--municipalities-ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-laptop-1024.png) |
| other | desktop-1440 | 3% | [other--municipalities-ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-ranking-desktop-1440.webp) |
| other | wide-1920 | 2% | [other--municipalities-ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-wide-1920.png) |
| other | mobile-390 | 11% | [other--municipalities-ranking-product-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-ranking-product-mobile-390.webp) |
| other | sm-640 | 10% | [other--municipalities-ranking-product-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-sm-640.png) |
| other | tablet-768 | 11% | [other--municipalities-ranking-product-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-ranking-product-tablet-768.webp) |
| other | rail-992 | 5% | [other--municipalities-ranking-product-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-rail-992.png) |
| other | laptop-1024 | 5% | [other--municipalities-ranking-product-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-laptop-1024.png) |
| other | desktop-1440 | 4% | [other--municipalities-ranking-product-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-ranking-product-desktop-1440.webp) |
| other | wide-1920 | 4% | [other--municipalities-ranking-product-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-ranking-product-wide-1920.png) |
| other | mobile-390 | 6% | [other-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other-mobile-390.webp) |
| other | sm-640 | 5% | [other-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-sm-640.png) |
| other | tablet-768 | 5% | [other-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other-tablet-768.webp) |
| other | rail-992 | 4% | [other-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-rail-992.png) |
| other | laptop-1024 | 4% | [other-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-laptop-1024.png) |
| other | desktop-1440 | 3% | [other-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other-desktop-1440.webp) |
| other | wide-1920 | 3% | [other-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-wide-1920.png) |
| other | mobile-390 | 16% | [other--municipalities-pref-ranking-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-pref-ranking-mobile-390.webp) |
| other | sm-640 | 16% | [other--municipalities-pref-ranking-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-sm-640.png) |
| other | tablet-768 | 16% | [other--municipalities-pref-ranking-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-pref-ranking-tablet-768.webp) |
| other | rail-992 | 16% | [other--municipalities-pref-ranking-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-rail-992.png) |
| other | laptop-1024 | 16% | [other--municipalities-pref-ranking-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-laptop-1024.png) |
| other | desktop-1440 | 16% | [other--municipalities-pref-ranking-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-pref-ranking-desktop-1440.webp) |
| other | wide-1920 | 16% | [other--municipalities-pref-ranking-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-wide-1920.png) |
| other | mobile-390 | 14% | [other--municipalities-pref-ranking-tokyo-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-pref-ranking-tokyo-mobile-390.webp) |
| other | sm-640 | 15% | [other--municipalities-pref-ranking-tokyo-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-sm-640.png) |
| other | tablet-768 | 15% | [other--municipalities-pref-ranking-tokyo-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-pref-ranking-tokyo-tablet-768.webp) |
| other | rail-992 | 15% | [other--municipalities-pref-ranking-tokyo-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-rail-992.png) |
| other | laptop-1024 | 15% | [other--municipalities-pref-ranking-tokyo-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-laptop-1024.png) |
| other | desktop-1440 | 15% | [other--municipalities-pref-ranking-tokyo-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--municipalities-pref-ranking-tokyo-desktop-1440.webp) |
| other | wide-1920 | 15% | [other--municipalities-pref-ranking-tokyo-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-wide-1920.png) |
| other | mobile-390 | 19% | [other--japan-theme-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--japan-theme-mobile-390.webp) |
| other | sm-640 | 11% | [other--japan-theme-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-sm-640.png) |
| other | tablet-768 | 11% | [other--japan-theme-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--japan-theme-tablet-768.webp) |
| other | rail-992 | 5% | [other--japan-theme-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-rail-992.png) |
| other | laptop-1024 | 3% | [other--japan-theme-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-laptop-1024.png) |
| other | desktop-1440 | 3% | [other--japan-theme-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--japan-theme-desktop-1440.webp) |
| other | wide-1920 | 2% | [other--japan-theme-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-theme-wide-1920.png) |
| other | mobile-390 | 5% | [other--search-mobile-390.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--search-mobile-390.webp) |
| other | sm-640 | 3% | [other--search-sm-640.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-sm-640.png) |
| other | tablet-768 | 3% | [other--search-tablet-768.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--search-tablet-768.webp) |
| other | rail-992 | 2% | [other--search-rail-992.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-rail-992.png) |
| other | laptop-1024 | 2% | [other--search-laptop-1024.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-laptop-1024.png) |
| other | desktop-1440 | 2% | [other--search-desktop-1440.webp](https://storage.stats47.jp/state/page-quality/screenshots/2026-12-25/other--search-desktop-1440.webp) |
| other | wide-1920 | 1% | [other--search-wide-1920.png](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-wide-1920.png) |

## UI 指摘の場所

- `/geo/method`
  - title_changed: 「GeoAI地域分析の方法・限界 \| 統計で見る都道府県」→「地域分析の方法・限界 \| 統計で見る都道府県」
- `/geo/layers/population-mesh`
  - small_text: 10px「0人」
  - small_text: 10px「1〜99人」
  - small_text: 10px「100〜999人」
  - small_text: 10px「1,000〜4,999人」
  - small_text: 10px「5,000人以上」
- `/areas/01000`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 北海道の特徴の解説 AI生成
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| よくある質問 Q. 北海道の総面積は全国で何位？ Q. 北海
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
- `/areas/07000`
  - degraded_image: https://storage.stats47.jp/app/areas/07000/specialty/nameko.webp (HTTP 404)
- `/areas/08000`
  - title_changed: 「茨城県の統計データ｜耕地面積比率 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「茨城県の統計データ｜人口性比（総人口） 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/10000`
  - degraded_image: https://storage.stats47.jp/app/areas/10000/specialty/brix-nine.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/10000/specialty/aka-imo.webp (HTTP 404)
  - title_changed: 「群馬県の統計データ｜交通・通信費割合 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「群馬県の統計データ｜日照時間 全国2位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/11000`
  - title_changed: 「埼玉県の統計データ｜二人以上世帯の1か月の消費支出（1世帯当たり・1か月間・二人以上の世帯・1か月平…） 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「埼玉県の統計データ｜教養娯楽費割合（二人以上の世帯の消費支出に占める割合） 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/12000`
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/tomisato-suika.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/shiro-takenoko.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/12000/specialty/mineoka-gyunyu.webp (HTTP 404)
- `/areas/13000`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 東京都の特徴の解説 AI生成
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| よくある質問 Q. 東京都の人口は全国で何位？ Q. 東京都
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
- `/areas/14000`
  - title_changed: 「神奈川県の統計データ｜金融負債残高（二人以上の世帯・1世帯当たり） 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「神奈川県の統計データ｜年間収入（1世帯当たり） 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/15000`
  - title_changed: 「新潟県の統計データ｜年平均相対湿度 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「新潟県の統計データ｜水稲収穫量（水稲・子実用の収穫量） 全国1位｜47都道府県比較 \| 統計で見る都道府県」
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
  - title_changed: 「兵庫県の統計データ｜食料費割合（二人以上の世帯・社会・人口統計体系の指標） 全国1位｜47都道府県比較 \| 統計で見る都道府県」→「兵庫県の統計データ｜教養娯楽費割合（二人以上の世帯の消費支出に占める割合） 全国3位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/31000`
  - title_changed: 「鳥取県の統計データ｜刑法犯検挙率 全国3位｜47都道府県比較 \| 統計で見る都道府県」→「鳥取県の統計データ｜交通・通信費割合 全国1位｜47都道府県比較 \| 統計で見る都道府県」
- `/areas/32000`
  - degraded_image: https://storage.stats47.jp/app/areas/32000/specialty/ita-wakame.webp (HTTP 404)
  - degraded_image: https://storage.stats47.jp/app/areas/32000/specialty/shussai-shoga.webp (HTTP 404)
- `/areas/33000`
  - degraded_image: https://storage.stats47.jp/app/areas/33000/specialty/satosho-makomotake.webp (HTTP 404)
- `/areas/34000`
  - title_changed: 「広島県の統計データ｜鶏肉への支出 全国7位｜47都道府県比較 \| 統計で見る都道府県」→「広島県の統計データ｜二人以上世帯の1か月の消費支出（1世帯当たり・1か月間・二人以上の世帯・1か月平…） 全国4位｜47都道府県比較 \| 統計で見る都道府県」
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
- `/areas/02000/landslide-exposure`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 土砂災害を都道府県別に見る 北海道 岩手県 宮城県 秋田県 
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 青森県のほかのテーマ 人口動態 少子高齢化 暮らし・住まい 
- `/areas/13000/population-dynamics`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 人口動態を都道府県別に見る 北海道 青森県 岩手県 宮城県 
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 東京都のほかのテーマ 少子高齢化 暮らし・住まい 地域経済 
- `/areas/47000/long-term-care`
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 介護認定とサービスの需給を都道府県別に見る 北海道 青森県 
  - line_grid: outside-grid  section.rounded-card border border-card-outline bg-background text-c \| 沖縄県のほかのテーマ 人口動態 少子高齢化 暮らし・住まい 
- `/ranking/accountant-annual-income`
  - title_changed: 「公認会計士・税理士の平均年収ランキング都道府県【2023年】｜1位山梨県（1,533万円） \| 統計で見る都道府県」→「公認会計士・税理士の平均年収ランキング都道府県【2023年・34都道府県】｜1位山梨県（1,533万円） \| 統計で見る都道府県」
- `/ranking/actual-overnight-guests`
  - title_changed: 「実宿泊者数ランキング都道府県【2024年】｜1位東京都（5,062万人） \| 統計で見る都道府県」→「実宿泊者数（総数）ランキング都道府県【2024年】｜1位東京都（5,062万人） \| 統計で見る都道府県」
- `/ranking/adult-class-lecture-count-per-million`
  - title_changed: 「成人一般学級・講座数ランキング都道府県【2020年度】｜1位鳥取県（23,259.6学級） \| 統計で見る都道府県」→「成人一般学級・講座数（人口100万人当たり）ランキング都道府県【2020年度】｜1位鳥取県（23,259.6学級） \| 統計で見る都道府県」
- `/ranking/age-specific-death-rate-0-4-per-1000`
  - title_changed: 「年齢別死亡率ランキング都道府県【2023年】｜1位長崎県（0.66人口千対） \| 統計で見る都道府県」→「年齢別死亡率ランキング都道府県【2023年】｜1位長崎県（0.66/千人） \| 統計で見る都道府県」
- `/ranking/alcohol-sales-per-adult-beer`
  - title_changed: 「成人1人あたり酒類販売(消費)数量（ビール）ランキング都道府県【2023年度】｜1位東京都（35.88l） \| 統計で見る都道府県」→「成人1人あたり酒類販売(消費)数量（ビール）ランキング都道府県【2023年度・46都道府県】｜1位東京都（35.88l） \| 統計で見る都道府県」
- `/ranking/alcohol-sales-per-adult-sake`
  - title_changed: 「成人1人あたり酒類販売(消費)数量（清酒）ランキング都道府県【2023年度】｜1位新潟県（8.05l） \| 統計で見る都道府県」→「成人1人あたり酒類販売(消費)数量（清酒）ランキング都道府県【2023年度・46都道府県】｜1位新潟県（8.05l） \| 統計で見る都道府県」
- `/ranking/alcohol-sales-per-adult-shochu`
  - title_changed: 「成人1人あたり酒類販売(消費)数量（焼酎(連続式+単式)）ランキング都道府県【2023年度】｜1位鹿児島県（21.65l） \| 統計で見る都道府県」→「成人1人あたり酒類販売(消費)数量（焼酎(連続式+単式)）ランキング都道府県【2023年度・46都道府県】｜1位鹿児島県（21.65l） \| 統計で見る都道府県」
- `/ranking/alcohol-sales-per-adult-total`
  - title_changed: 「成人1人あたり酒類販売(消費)数量（酒類計(14区分の合計)）ランキング都道府県【2023年度】｜1位東京都（100.84l） \| 統計で見る都道府県」→「成人1人あたり酒類販売(消費)数量（酒類計(14区分の合計)）ランキング都道府県【2023年度・46都道府県】｜1位東京都（100.84l） \| 統計で見る都道府県」
- `/ranking/alcohol-sales-per-adult-whisky`
  - title_changed: 「成人1人あたり酒類販売(消費)数量（ウイスキー）ランキング都道府県【2023年度】｜1位東京都（3.00l） \| 統計で見る都道府県」→「成人1人あたり酒類販売(消費)数量（ウイスキー）ランキング都道府県【2023年度・46都道府県】｜1位東京都（3.00l） \| 統計で見る都道府県」
- `/ranking/alcohol-sales-per-adult-wine`
  - title_changed: 「成人1人あたり酒類販売(消費)数量（果実酒(ワイン等)）ランキング都道府県【2023年度】｜1位東京都（7.94l） \| 統計で見る都道府県」→「成人1人あたり酒類販売(消費)数量（果実酒(ワイン等)）ランキング都道府県【2023年度・46都道府県】｜1位東京都（7.94l） \| 統計で見る都道府県」
- `/ranking/annual-clear-days`
  - title_changed: 「年間快晴日数ランキング都道府県【2020年】｜1位鹿児島県（42日） \| 統計で見る都道府県」→「年間快晴日数ランキング都道府県【2020年・11都道府県】｜1位鹿児島県（42日） \| 統計で見る都道府県」
- `/ranking/annual-income-per-household`
  - title_changed: 「年間収入ランキング都道府県【2019年】｜1位神奈川県（622.0万円） \| 統計で見る都道府県」→「年間収入（1世帯当たり）ランキング都道府県【2019年】｜1位神奈川県（622.0万円） \| 統計で見る都道府県」
- `/ranking/annual-snow-days`
  - title_changed: 「年間雪日数ランキング都道府県【2020年】｜1位北海道（118日） \| 統計で見る都道府県」→「年間雪日数ランキング都道府県【2020年・20都道府県】｜1位北海道（118日） \| 統計で見る都道府県」
- `/ranking/aquaculture-harvest`
  - title_changed: 「養殖収獲量ランキング都道府県【2023年】｜1位北海道（114,480トン） \| 統計で見る都道府県」→「養殖収獲量ランキング都道府県【2023年・42都道府県】｜1位北海道（114,480トン） \| 統計で見る都道府県」
- `/ranking/aquarium-count`
  - title_changed: 「登録・相当水族館数ランキング都道府県【2015年度】｜1位北海道（3館） \| 統計で見る都道府県」→「登録・相当水族館数ランキング都道府県【2015年度】｜1位北海道など4都道府県（3館） \| 統計で見る都道府県」
- `/ranking/athletics-stadium-count-public`
  - title_changed: 「陸上競技場数ランキング都道府県【2024年度】｜1位北海道（90施設） \| 統計で見る都道府県」→「陸上競技場数（公共スポーツ施設）ランキング都道府県【2024年度】｜1位北海道（90施設） \| 統計で見る都道府県」
- `/ranking/average-height-middle-school-second-grade-female`
  - title_changed: 「平均身長（中学2年・女子）ランキング都道府県【2023年度】｜1位青森県（155.7cm） \| 統計で見る都道府県」→「平均身長（中学2年・女子）ランキング都道府県【2023年度】｜1位青森県・富山県（155.7cm） \| 統計で見る都道府県」
- `/ranking/average-height-primary-school-fifth-grade-male`
  - title_changed: 「平均身長（小学5年・男子）ランキング都道府県【2023年度】｜1位青森県（141.4cm） \| 統計で見る都道府県」→「平均身長（小学5年・男子）ランキング都道府県【2023年度】｜1位青森県・秋田県（141.4cm） \| 統計で見る都道府県」
- `/ranking/average-life-expectancy-male`
  - title_changed: 「平均余命（男性 20歳時点）ランキング都道府県【2020年】｜1位長野県（63.07年） \| 統計で見る都道府県」→「平均余命（男性 20歳時点）ランキング都道府県【2020年】｜1位長野県・滋賀県（63.07年） \| 統計で見る都道府県」
- `/ranking/average-persons-per-general-household`
  - title_changed: 「一般世帯の平均人員ランキング都道府県【2020年】｜1位山形県（2.61人） \| 統計で見る都道府県」→「一般世帯の平均人員ランキング都道府県【2025年】｜1位山形県（2.41人） \| 統計で見る都道府県」
- `/ranking/average-relative-humidity`
  - title_changed: 「年平均相対湿度ランキング都道府県【2024年】｜1位青森県（77%） \| 統計で見る都道府県」→「年平均相対湿度ランキング都道府県【2024年】｜1位青森県など7都道府県（77%） \| 統計で見る都道府県」
- `/ranking/average-weight-middle-school-second-grade-female`
  - title_changed: 「平均体重（中学2年・女子）ランキング都道府県【2023年度】｜1位青森県（48.9kg） \| 統計で見る都道府県」→「平均体重（中学2年・女子）ランキング都道府県【2023年度】｜1位青森県・岩手県（48.9kg） \| 統計で見る都道府県」
- `/ranking/avg-height-high-school-2nd-male`
  - title_changed: 「平均身長（高校2年・男子）ランキング都道府県【2023年度】｜1位新潟県（171.0cm） \| 統計で見る都道府県」→「平均身長（高校2年・男子）ランキング都道府県【2023年度】｜1位新潟県・福井県（171.0cm） \| 統計で見る都道府県」
- `/ranking/avg-savings-rate-worker-households`
  - title_changed: 「平均貯蓄率ランキング県庁所在市【2024年】｜1位さいたま市（44.6%） \| 統計で見る都道府県」→「平均貯蓄率ランキング県庁所在市【2025年】｜1位福井市（48.0%） \| 統計で見る都道府県」
- ほか 639 URL (latest.json の ui_findings を参照)
