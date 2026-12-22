---
type: theme-catalog-review
date: 2026-11-14
status: implemented-pending-release
theme: living-housing
supersedes: null
tags: [theme-catalog, proposal, theme-page-review]
---

# テーマ改善の提案: 暮らし・住まい (living-housing)

## 結論

借家比率・民営家賃・高齢単身世帯を足し、検索語の無い指標 2 つをカードから外して、5 章すべてをページ契約 (`data/themes/viewpoints/page-contract.json`・2026-12-12 オーナー承認。章 5 まで・1 章にカード 2 枚・図 1 枚・数値タイル 4 個まで) の範囲に収める。章の数は今と同じ 5 で、章の問いを、検索語の多い順に近づける。

この文書は 2026-12-17 に書き直した。2026-11-14 の最初の案は 6 章でカードが 4 枚の章を含み、契約の前に書かれていた。測定中だった実験 `THEME-STRUCTURE-20261007-living-housing` は 2026-12-16 に判定不能 (insufficient-data) で閉じており、待つ理由は無い。いまのカタログは 2026-12-12 の作り直し (#1343・契約の範囲への作り直しで、検索需要での選び直しではない) で 5 章に収まっている。この案は残す指標を最新週の検索語 (`data/gsc/snapshots/2026-W49/queries.csv`・2026-11-06〜12-03 の 28 日) で選び直す。

変更は 3 つ。1 つ目は、持ち家と並べる借家比率 (`rented-housing-ratio`) を章 1 に足し、空き家・持ち家・借家を 1 枚で読めるようにする。2 つ目は、「一人暮らし」「核家族」を含む 55 語・表示 442 回に答えるため、章 2 の世帯の章の 3 つ目に、いまは context の 65 歳以上の単独世帯割合を上げ、検索語が 1 回の 1 世帯の平均人員を外す。3 つ目は、家賃の章で、2019 年の 1 年だけで住宅ローンの語が 28 日で 0 件の「住宅・土地のための負債」を外し、小売物価統計の民営家賃 (3.3m² 当たり・1975〜2024) を足して家賃の推移を 2 本にする。

機械の一括適用 (`apply-design.ts --approved`) は使わず、カタログ `data/themes/catalogs/living-housing.json` を手で直す。この文書の編集では、カタログ・指標の定義には触れていない。

## Theme brief

| 項目 | 内容 |
|---|---|
| 主問 | 自分の県は空き家・持ち家・借家・世帯がどう違い、家賃はどれくらいか |
| baseline (全ルート込み・GSC 2026-11-06〜2026-12-03) | 表示 547・クリック 6・クリック率 1.1%・平均順位 13.2、GA4 の閲覧 92 (`data/themes/portfolio.json#living-housing/metricsAllRoutes28d`) |
| 進行中の実験 | なし (`THEME-STRUCTURE-20261007-living-housing` は 2026-12-16 に判定不能で閉じた)。この案の公開日に新しい実験を `metricScope: all-routes` で登録する |

### 読者の問い (最新週 2026-W49 の検索語・28 日・サイト全体)

| 問い | 根拠 (表示回数・クリック) |
|---|---|
| 一人暮らし・核家族の割合はどうか | 「一人暮らし」「単身」「独居」を含む 42 語で表示 341・クリック 4 (「高齢者 一人暮らし 割合」71・「同 最新」38)。「核家族」を含む 13 語で表示 101 (「核家族世帯 割合」58) |
| 空き家が多い県はどこか | 空き家を含む 20 語で表示 221・クリック 0。「空き家率 都道府県」21 は平均順位 11.5、「空き家 ランキング」61 は平均順位 53.6 で読まれにくい |
| 新築・住宅着工はどうか | 着工・新築・住宅の数を含む 16 語で表示 69 (「都 道府県 別住宅着工数ランキング」37・平均順位 4.9) |
| 持ち家率・借家はどうか | 持ち家・賃貸・借家を含む 20 語で表示 55・クリック 0 (「沖縄 持ち家率 なぜ」9) |
| 家賃が安い県はどこか | 家賃を含む 14 語で表示 32 (「日本 家 家賃」9・「家賃が安くて住みやすい県 ランキング」6) |
| 住まいの広さ・住宅ローン | 広さ (延べ面積・居住面積など) は 1 語・表示 1、住宅ローン・負債・購入は 0 語 |
| 下水道・公園など生活インフラ | 下水道を含む 45 語で表示 437・クリック 5 (「下水道普及率 都 道府県 ランキング」130)。下水道は `water-services` の章「下水道はどれくらい普及しているか」が既に受けているので、このテーマには足さない |
| 住みやすい県はどこか | 「住みやすい」を含む 63 語で表示 1,956・クリック 36 (「住みやすい県ランキング」876)。サイト全体の語で、住まいの 1 テーマでは答えきれない。採用決定の 4 |

## 今の構成 (カタログの実物・2026-12-17)

| 順 | 章 (key) | カード | 図 |
|---|---|---|---|
| 1 | 空き家はどれくらいあり、持ち家はどれくらいか (`housing-stock`) | 空き家率と持ち家率 (1 枚・2 指標) | 空き家の種類の構成比 (`living-housing-vacant-housing-and-safety-composition-1`) |
| 2 | どれくらいの広さに住んでいるか (`dwelling-space`) | 住まいの広さ (1 枚・3 指標) | — |
| 3 | 家賃や住宅ローンの負担はどれくらいか (`housing-cost-and-space`) | 家賃支出 (1 指標)・住宅・土地のための負債 (1 指標) の 2 枚 | — |
| 4 | どんな世帯が暮らしているか (`households`) | 一人暮らしと核家族、1 世帯の人数 (1 枚・3 指標) | — |
| 5 | 新しい住宅はどれくらい建っているか (`housing-construction-trends`) | 新しく建てた住宅の戸数 (1 枚・4 指標) | — |

指標は 39 件 (primary 1・secondary 13・context 25。カタログの `metrics[]` から数えた)。

## 提案する構成 (5 章)

| 順 | 章 (key) | 見出し (読者の問い 1 つ) | カード (見せ方) |
|---|---|---|---|
| 1 | `housing-stock` | 持ち家・借家・空き家はどれくらいか | 空き家比率・持ち家比率・借家比率 (推移 1 枚)、図は今の空き家の種類の構成比のまま |
| 2 | `households` | 一人暮らしや核家族の世帯はどれくらいいるか | 単独世帯割合・核家族世帯割合 (推移 1 枚)、65 歳以上の単独世帯割合 (推移 1 枚) |
| 3 | `housing-construction-trends` | 新しい住宅はどれくらい建っているか | 着工新設住宅戸数・持家・貸家・分譲住宅の着工戸数 (推移 1 枚・いまのまま) |
| 4 | `housing-cost-and-space` | 家賃はどれくらいか | 民営家賃消費支出額・民営家賃 (3.3m² 当たり月額) (推移 1 枚) |
| 5 | `dwelling-space` | どれくらいの広さの住まいに住んでいるか | 持ち家・借家の延べ面積 (1 住宅当たり)・最低居住面積水準以上の世帯割合 (推移 1 枚・いまのまま) |

章の並びは、検索語の回数 (世帯 442・空き家と持ち家 276・着工 69・家賃 32・広さ 1) を目安にし、章 1 は空き家比率がこのテーマの primary なので動かさない。章 4 は「家賃や住宅ローンの負担」から「家賃」へ見出しを絞る。

## 上限の数え (契約の 4 つ)

数え方は `packages/data-configs/src/theme-catalog/page-contract.ts` の `checkThemePageContract` による (数値タイルは `view: table` 以外のグループの指標数。図は `chartKeys` と埋め込みの章)。

| 章 | カード (上限 2) | 図 (上限 1) | 数値タイル (上限 4) |
|---|---|---|---|
| 1 `housing-stock` | 1 | 1 (空き家の構成比) | 3 |
| 2 `households` | 2 (2 指標 + 1 指標) | 0 | 3 |
| 3 `housing-construction-trends` | 1 | 0 | 4 |
| 4 `housing-cost-and-space` | 1 | 0 | 2 |
| 5 `dwelling-space` | 1 | 0 | 3 |

章は 5 (上限 5)。最大の章でカード 2・図 1・数値タイル 4 で、全章が収まる。

## 表 1: 指標の変更

年は、指標の定義 (`data/metrics/<key>.ts`) の登録年、e-Stat の実在年 (`data/estat/availability/tables/<statsDataId>.json`・台帳の取得日 2026-10-07)、R2 の最新年と、その年に値のある県の数を並べる。R2 は 2026-12-17 に `https://storage.stats47.jp/app/stats/<key>/values.json` を読んだ。

| rankingKey | 現行 → 提案 | 登録年 / e-Stat の年 / R2 の最新年 (県数) | 理由 |
|---|---|---|---|
| `rented-housing-ratio` | 未掲載 → 追加 (secondary・章 1) | 1978〜2023 の 5 年おき 10 時点 / 同左 / 2023 (47) | 持ち家の裏側を並べ、「持ち家率」「借家」の語 (55 回) に答える (視点 `complementarity`) |
| `vacant-housing-ratio`・`owner-occupied-housing-ratio` | 変更なし (章 1) | 1978〜2023 の 5 年おき 10 時点 / 同左 / 2023 (47) | 空き家は primary。空き家率 (`vacant-housing-rate`・2023 の 1 年) は context のまま |
| `single-person-household-old-population-ratio` | context → secondary (章 2) | 1980〜2020 の 5 年おき 9 時点 / 同左 / 2020 (47) | 「高齢者 一人暮らし 割合」系 109 回に答える。高齢化のテーマにも context で載る (primary ではない)。既存の `selection` がある |
| `single-person-household-ratio`・`nuclear-family-households-ratio` | 変更なし (章 2) | 1980〜2020 の 5 年おき 9 時点 / 同左 / 2020 (47) | 「一人暮らし」「核家族世帯 割合」の語に答える |
| `average-persons-per-general-household` | secondary → context (カードから外す) | 1980〜2020 の 5 年おき 9 時点 / 同左 / 2020 (47) | 検索語が 28 日で表示 1 回 |
| `private-rental-housing-rent-per-3-3m2` | 未掲載 → 追加 (secondary・章 4) | 1975〜2024 / 同左 / 2024 (47) | 家賃を面積当たりで読む。値は県庁所在市等の小売物価統計で、県全体ではない (定義の `description`) ので章の説明に書く。土地・不動産のテーマに secondary で載る (primary ではない) |
| `private-rent-consumption-expenditure` | 変更なし (章 4) | 2000〜2025 / 2000〜2025 / 2025 (47) | 家計調査で、県庁所在市の二人以上世帯の値 (定義の `note`)。家賃の実際の支出を見る |
| `housing-land-debt-per-household` | secondary → context (カードから外す) | 2019 の 1 年 / — / 2019 (47) | 2019 年の 1 年だけで最新が 7 年前。住宅ローン・負債・購入の語は 28 日で 0 件 |
| `new-housing-starts`・`new-owner-occupied-starts`・`new-rental-starts`・`new-condo-starts` | 変更なし (章 3) | 1975〜2024 / 同左 / 2024 (47) | 戸数の総数で人口の多い県ほど大きい (`scale-vs-rate`)。章の説明に既に書いてある給与住宅を含む注記に、総数である注記を足す |
| `floor-area-per-dwelling-owner`・`floor-area-per-dwelling-rented`・`household-ratio-above-minimum-housing-area` | 変更なし (章 5) | 1978〜2023 の 5 年おき (最低居住面積水準は 2008〜2023 の 4 時点) / 同左 / 2023 (47) | 検索語は無いが、住まいの質の問いで他の章が答えない (採用決定の 3) |

## 表 2: 外す指標と行き先

外すのはカードからだけで、`metrics[]` には context として残す (`evidenceTopics` の参照は切れない)。どちらもランキングのページ `/ranking/<key>` が 2026-12-17 に HTTP 200 を返すことを確かめた。

| rankingKey | 理由 | 行き先 |
|---|---|---|
| `average-persons-per-general-household` | 検索語が表示 1 回。単独世帯割合・核家族世帯割合が同じ問いに答える | secondary → context。ランキングのページ |
| `housing-land-debt-per-household` | 2019 年の 1 年だけで古く、検索語が無い | secondary → context。ランキングのページ。住宅ローンの問いは `household-assets-debt` テーマ |

## 表 3: 不採用候補

| rankingKey / 候補 | reason | reconsider condition |
|---|---|---|
| `private-rented-housing-ratio` | 借家比率と同じ向きで、検索語が 28 日で見つからない。借家比率で足りる | 民営借家の語が 28 日で表示 100 回を超えたとき |
| `sewerage-coverage-rate` | `water-services` の章が既に受けている (「下水道普及率 都 道府県 ランキング」130 回) | — |
| `residential-land-price-change-rate` | 土地・不動産のテーマが primary で主担当 (`owned-elsewhere`) | — |
| `earthquake-renovation-rate` | 地震のテーマが primary で主担当。耐震・リフォームの語は 28 日で表示 11 回 | — |
| `urban-parks`・`urban-parks-area`・`densely-inhabited-district-population-density` など生活環境 | 公園・都市計画・DID の語は 22 語で表示 159 回だが、調査名 (「都市計画現況調査」69) が中心で、県の比較の問いではない。すでに context | 検索語が県の比較の問いに変わったとき |
| `vacant-housing-for-rent` など空き家の種類 4 指標 | 構成比の図に使っている。カードにはしない | — |

## 確かめたこと・確かめていないこと

- 確かめた (2026-12-17): 案に出る指標 19 件はすべて `data/metrics/<key>.ts` に実在し `isActive: true`。R2 の `values.json` で最新年に 47 県そろうことを、上の表の指標のすべてで確かめた。e-Stat の実在年は台帳 (取得日 2026-10-07) で、定義の年と一致した。
- 確かめた: 検索語は 2026-W49 の `queries.csv` (28 日) を正規表現で数えた。語の数と表示回数はサイト全体の値で、テーマのページ単独ではない。
- 確かめた: 5 章の契約の数えは、カタログの実物と同じ式 (`checkThemePageContract`) の定義を読んで手で数えた。
- 確かめていない: ページの高さ (390px 幅 8,000px・1280px 幅 6,500px 以内) は、実装していないので測っていない。カードは今も案も 6 枚、数値タイルは今の 14 個から 15 個で、章 1 の図は残るため、`measure-theme-weight.mjs` の実測を実装後に行う。
- 確かめていない: 追加する 2 指標 (`rented-housing-ratio`・`private-rental-housing-rent-per-3-3m2`) は、このテーマの `selection` が無い。一次資料の出典を確かめたうえで `/backfill-theme-selection` の gate を通して書く。
- 確かめていない: 空き家の構成比の図と、章 1 の 3 指標のカードが、同じ指標を二度見せない (`card-chart-duplicate`) ことは、図の指標が空き家の種類 4 つでカードと別なので問題にならない見込みだが、検査は実行していない。

## 実装の記録 (2026-12-22)

- 5 章の案のとおりカタログを手で直した。
- 追加した借家比率・民営家賃と、カードへ上げた 65 歳以上の単独世帯の割合の選定根拠を、`selection-backfill.mjs apply` の引用照合を通して書いた。案の表は 65 歳以上の単独世帯に「既存の `selection` がある」としていたが、定型文だったので書き直した。
- R2 の世帯の 3 指標 (単独世帯・核家族世帯・65 歳以上の単独世帯) は 2025 年の値まで入っている (2026-12-22 に `values.json` で 47 県を確認)。案の表の「最新は 2020 年」は古いので、章の説明には年を書いていない。
- 検証 (2026-12-22): `validate:catalog` error 0 (警告は 238 から 237。3 テーマの新しい警告は無し)、`generate:catalog --check`・件数の基準・依存ミラー・調査の分類・内訳の台帳・`metrics:check`・`content:check`、`packages/data-configs` の vitest 1593 件、`apps/web` の theme 関係と `src/__tests__` の vitest 780 件、`theme:quality:test`、品質警告の上限 (`--base origin/main`)、`data-configs`・`types`・`apps/web` の型検査が通った。
- 未確認: 画面の描画とページの高さ (`measure-theme-weight.mjs`) は実行していない。公開日の実験の登録 (`metricScope: all-routes`) は本番に出した日に行う。

## 採用決定

2026-12-22: オーナーが章立ての提案を採用した。住まいの広さの章は残した。「住みやすい県」をどのページが受けるかは、この実装の範囲外で未決。
