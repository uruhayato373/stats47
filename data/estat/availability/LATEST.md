# e-Stat の実在年と metric config の years の差分 (LATEST)

- 生成: 2026-12-11T23:07:35.762Z
- 対象: 県の値を e-Stat (estat / kakei-chousa) から取り込む有効な metric 2402 件 (表 148・取り出し条件 2399)。市区町村の値は対象外
- 台帳: `data/estat/availability/tables/<statsDataId>.json`。取り込みと同じ取得と県の判定で、`years` で絞らずに年ごとの値のある県を数えたもの
- 全県: その条件で最も多く値が出た年の県の数 (港湾・漁業のように 47 県がそろわない統計があるため 47 に固定しない)。一部の県だけの年は分類に入れない (diff.json の `partial`)
- 作り直し: `npx tsx packages/data-configs/scripts/build-estat-availability.ts` (`--offline` で報告だけ)。差分は `npx tsx packages/data-configs/scripts/sync-estat-years.ts` が years に反映する
- `yearExclusions` に書いた年は判断済みとして差分に数えない

## 件数

| 分類 | 指標数 | 意味 |
|---|---|---|
| 取り込み忘れ | 0 | 設定の最初と最後の年のあいだに、全県の値があるのに設定にない年がある |
| 新しい年が出ている | 0 | 設定の最後の年より後に、全県の値がある年がある |
| e-Stat に無い年がある | 0 | 設定にあるのに e-Stat に 1 県も値が無い年がある (補完元の年は除く) |
| 範囲より前にも年がある | 0 | 設定の最初の年より前に、全県の値がある年がある (基準の切り替えで外した年もここに出る) |
| 差分なし | 2284 | 設定の年が全県の値のある年と一致する |
| years: "all" | 52 | 許可リストが無く、取り込みは e-Stat の全年を使う |
| 台帳なし・取得失敗・打ち切り・重複行 | 66 | 差分を比べていない (下の表。取得失敗は次の実行で取り直し、打ち切りと重複行は metric config の軸を直す) |
| 未判断の除外 | 0 | 移行時に当時の years から引き継いだ除外。根拠を書くか、外して年を戻す (下の表) |
| 理由付きの除外 | 2 | 判断して書いた除外 |

1 つの指標が複数の分類に入ることがある。

## 取り込み忘れ

なし

## 新しい年が出ている

なし

## e-Stat に無い年がある

なし

## 範囲より前にも年がある

なし

## 未判断の除外 (0 件)

なし

## 市区町村 (cities.json)

- 対象: 市区町村の値を e-Stat から取り込む有効な metric 737 件 (市区町村の表 35)。数えるのは取り込みと同じく現行の市区町村マスタにあるコードだけ
- **報告だけで years は変えない** (years は県の値で決める。市区町村は合併でコードが変わり、古い年ほど数が減るため「全市区町村の年」が定まらない)
- 設定の年に市区町村の値が無い: 483 件 / 設定に無い年に市区町村の 90% 以上の値がある: 8 件 / 差分なし: 229 件 / years: "all": 17 件 / 台帳なし・失敗等: 3 件

該当する年の多い順。上位 40 件 (全件は diff.json の cities)。

| 指標 | 市区町村の表 | 設定の年 | 値が無い年 | 設定に無いが値がある年 | 値がある年 (最多の数) |
|---|---|---|---|---|---|
| `japanese-population` | 0000020201 | 1975–2024 | 1975–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2024 |  | 2000, 2005, 2010, 2015, 2020 (1911) |
| `moving-in-excess-rate-japanese` | 0000020301 | 1975–2024 | 1975–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2024 |  | 2000, 2005, 2010, 2015, 2020 (1910) |
| `moving-in-rate-japanese` | 0000020301 | 1975–2024 | 1975–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2024 |  | 2000, 2005, 2010, 2015, 2020 (1910) |
| `moving-out-rate-japanese` | 0000020301 | 1975–2024 | 1975–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2024 |  | 2000, 2005, 2010, 2015, 2020 (1910) |
| `traffic-accident-count-per-population` | 0000020311 | 1975–2024 | 1975–1979, 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2024 |  | 1980, 1985, 1990, 1995, 2000, 2005 (1874) |
| `penal-code-offenses-recognized-per-1000` | 0000020311 | 1975–2023 | 1975–1979, 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2023 |  | 1980, 1985, 1990, 1995, 2000, 2005 (1853) |
| `population-density-per-km2-inhabitable-area` | 0000020301 | 1975–2024 | 1975–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2024 |  | 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `total-area-prefecture-ratio` | 0000020302 | 2023–2024 |  | 1981–2022 | 1981–2024 (1913) |
| `total-population` | 0000020201 | 1975–2025 | 1975–1979, 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2024 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `general-clinic-count-per-100k` | 0000020309 | 1975–2023 | 1975–1979, 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2023 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1910) |
| `general-hospital-count-per-100k` | 0000020309 | 1975–2023 | 1975–1979, 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019, 2021–2023 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1910) |
| `grassland-area-non-forest` | 0000020202 | 1980–2019 | 1981–1983, 1985–1989, 1991–1999, 2001–2008, 2010–2013, 2015–2018 |  | 1980, 1984, 1990, 2000, 2009, 2014, 2019 (1911) |
| `commuters-from-other-municipalities` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `commuters-to-other-municipalities` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `company-executives` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `elderly-single-households` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `employed-persons` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `employees-census` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `employers-with-employees` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `family-workers` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `inflow-population-from-other-prefectures` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `inflow-population-within-prefecture` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `labor-force-population-city` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `nuclear-family-households-with-65plus` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `occupied-dwellings` | 0000020208 | 1983–2023 | 1984–1987, 1989–1992, 1994–1997, 1999–2002, 2004–2007, 2009–2012, 2014–2017, 2019–2022 |  | 1983, 1988, 1993, 1998, 2003, 2008, 2013, 2018, 2023 (1285) |
| `outflow-population-within-prefecture` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `owner-occupied-dwellings` | 0000020208 | 1983–2023 | 1984–1987, 1989–1992, 1994–1997, 1999–2002, 2004–2007, 2009–2012, 2014–2017, 2019–2022 |  | 1983, 1988, 1993, 1998, 2003, 2008, 2013, 2018, 2023 (1285) |
| `population-aged-15-64` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `population-aged-65-plus` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `population-aged-under-15` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `population-not-working-or-studying` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `population-working-studying-in-own-municipality` | 0000020201 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `primary-industry-workers` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `rented-dwellings` | 0000020208 | 1983–2023 | 1984–1987, 1989–1992, 1994–1997, 1999–2002, 2004–2007, 2009–2012, 2014–2017, 2019–2022 |  | 1983, 1988, 1993, 1998, 2003, 2008, 2013, 2018, 2023 (1285) |
| `secondary-industry-workers` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `self-employed-without-employees` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `tertiary-industry-workers` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `unemployed-persons` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `workers-by-place-of-work` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |
| `workers-in-own-municipality` | 0000020206 | 1980–2020 | 1981–1984, 1986–1989, 1991–1994, 1996–1999, 2001–2004, 2006–2009, 2011–2014, 2016–2019 |  | 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020 (1911) |

| 指標 (市区町村) | 表 | 状態 | 理由 |
|---|---|---|---|
| `census-household-change-rate-5y` | 0004065882 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `census-population-change-5y` | 0004065882 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `census-population-change-rate-5y` | 0004065882 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |

## 台帳なし・取得失敗・打ち切り・重複行

| 指標 | 表 | 状態 | 理由 |
|---|---|---|---|
| `births-first-child` | 0003411918 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-mother-age25to29` | 0003411631 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-mother-age30to34` | 0003411631 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-mother-age35to39` | 0003411631 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-mother-age40plus` | 0003411631 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-mother-under25` | 0003411631 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-second-child` | 0003411918 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `births-third-child-plus` | 0003411918 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `census-household-change-rate-5y` | 0004065882 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `census-population-change-5y` | 0004065882 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `census-population-change-rate-5y` | 0004065882 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `commercial-district-area` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `commuters-to-other-prefecture` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `construction-employed-age30to54` | 0003450610 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `construction-employed-age55plus` | 0003450610 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `construction-employed-female` | 0003450610 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `construction-employed-residents` | 0003450610 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `construction-employed-under30` | 0003450610 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `deaths-cerebral-infarction-per-100k` | 0003411663 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `dementia-death-rate` | 0003411663 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `disability-support-facility-count` | 0000010110 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `education-attainment-university` | 0000010105 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `finance-insurance-private-sales` | 0000010103 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `five-year-residence-other-prefecture` | 0003447398 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `five-year-residence-same-address` | 0003447398 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `fixed-asset-tax-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `general-merchandise-store-count` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `high-school-students` | 0000010105 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `information-communication-private-sales` | 0000010103 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `kidney-failure-death-count` | 0003412078 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `kidney-failure-death-rate` | 0003411663 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `labor-force-population-city` | 0000010106 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `library-count-city` | 0000010107 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `liver-disease-death-count` | 0003412078 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `liver-disease-death-rate` | 0003411663 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `local-allocation-tax-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `local-bond-balance-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `local-tax-revenue-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `mothers-age-at-first-birth` | 0003411610 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `own-source-revenue-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `pharmacy-count-by-prefecture` | 0004026870 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `pneumonia-death-count` | 0003412078 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `pneumonia-death-rate` | 0003411663 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `public-assistance-purpose-expense-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `resident-registry-population-japanese` | 0000010101 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `restaurant-count` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `retail-annual-sales` | 0000010103 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `senility-death-count` | 0003412078 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `senility-death-rate` | 0003411663 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `single-father-employment-rate` | 0003450643 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `single-households-age65plus-female` | 0003445081 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `single-households-age65plus-male` | 0003445081 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `single-mother-employment-rate` | 0003450603 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `single-mother-households-1-child` | 0000010101 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `special-nursing-home-count` | 0000010110 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `taxable-income-total` | 0000010103 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `tertiary-industry-workers` | 0000010106 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `three-generation-household-members` | 0003445285 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `total-expenditure-municipal` | 0000010104 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `traffic-accident-death-by-age` | 0003411708 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `vacant-houses-city` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `waste-per-capita-per-day` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `wholesale-retail-private-sales` | 0000010103 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `wooden-dwellings` | 0000010108 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `workers-by-place-of-work` | 0000010106 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
| `workers-in-own-municipality` | 0000010106 | fetch-error | R2 authentication unavailable (S3 or wrangler login required) |
