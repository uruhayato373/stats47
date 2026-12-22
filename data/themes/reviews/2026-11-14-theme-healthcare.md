---
type: theme-catalog-review
date: 2026-11-14
status: implemented-pending-release
theme: healthcare
supersedes: null
tags: [theme-catalog, proposal, theme-page-review]
---

# テーマ改善の提案: 医療・健康 (healthcare)

## 結論

在宅の章を外して心の健康の章を足し、5 章すべてをページ契約 (`data/themes/viewpoints/page-contract.json`・2026-12-12 オーナー承認。章 5 まで・1 章にカード 2 枚・図 1 枚・数値タイル 4 個まで) の範囲に収める。

この文書は 2026-12-17 に書き直した。2026-11-14 の最初の案は 7 章でカードが 4〜6 枚の章を含み、契約を超えていた。測定中だった実験 `THEME-STRUCTURE-20261007-healthcare` は 2026-12-16 に判定不能 (insufficient-data) で閉じており、待つ理由も無くなった。いまのカタログは 2026-12-12 の作り直し (#1343・契約の範囲への作り直しで、検索需要での選び直しではない) で 5 章に収まっている。この案は 5 章を、最新週の検索語 (`data/gsc/snapshots/2026-W49/queries.csv`・2026-11-06〜12-03 の 28 日) で選び直す。

一番大きい変更は、在宅の章 (訪問診療・訪問看護・訪問介護の 4 指標) を外し、心の健康の章を足すことである。在宅・訪問を含む検索語は 28 日で表示 14 回 (在宅勤務の 1 回を含む)・クリック 0 に対し、「うつ」を含む語は 158 語で表示 785 回・クリック 29、「自殺」を含む語は 50 語で表示 557 回・クリック 8 ある。心の健康の指標 3 つは、いまカタログに context として載るだけでカードに出ていない。次に、先頭の章に診療所を足し、いまは context の病院数を戻して、病院・診療所・病床・医師を 1 つの問いで読めるようにする。周産期の章は、医師数 2 指標より新生児死亡率を採る。

機械の一括適用 (`apply-design.ts --approved`) は使わず、カタログ `data/themes/catalogs/healthcare.json` を手で直す (人が作り込んだ構成を固定するテストが落ちた 2026-11-14 の経験による)。この文書の編集では、カタログ・指標の定義には触れていない。

## Theme brief

| 項目 | 内容 |
|---|---|
| 主問 | 近くに病院・診療所・医師は足りているか。うつ病や自殺は自分の県でどう違うか |
| baseline (全ルート込み・GSC 2026-11-06〜2026-12-03) | 表示 204・クリック 4・クリック率 2.0%・平均順位 9.31、GA4 の閲覧 90 (`data/themes/portfolio.json#healthcare/metricsAllRoutes28d`) |
| 進行中の実験 | なし (`THEME-STRUCTURE-20261007-healthcare` は 2026-12-16 に判定不能で閉じた)。この案の公開日に新しい実験を `metricScope: all-routes` で登録する |

### 読者の問い (最新週 2026-W49 の検索語・28 日・サイト全体)

| 問い | 根拠 (表示回数・クリック) |
|---|---|
| うつ病が多い県・少ない県はどこか | 「うつ」を含む 158 語で表示 785・クリック 29 (「うつ病 多い 県 ランキング」180、「うつ病 都道府県 ランキング」130)。ランキングのページ `/ranking/treatment-rate-mood-disorder-outpatient` は表示 3,941・クリック 152 (`pages.csv`) |
| 自殺率が高い県はどこか | 「自殺」を含む 50 語で表示 557・クリック 8 (「自殺率 都道府県」142、「自殺が多い県」32) |
| 健康寿命の県別ランキングはどうなっているか | 「健康寿命」を含む 33 語で表示 184・クリック 3 |
| 救急車は何分で病院に着くか | 救急車・救急自動車・救急搬送・救急出動を含む 16 語で表示 152・クリック 0。うち消防白書のクイズ文が 6 語 (表示計 71) なので、語としての実需は「救急車 到着 時間 ランキング」54 が中心 |
| 周産期・お産・NICU の体制はどうか | 周産期・分娩・NICU・新生児を含む 22 語で表示 112・クリック 7 (「早期新生児死亡」37、「nicu 病床数 ランキング」31) |
| 病院・病床が少ない県はどこか | 病院数・病床・病院の多い少ないを含む 61 語で表示 154・クリック 5。2026-11-14 の案が最大の需要とした「病院数が最も少ない都道府県はどこ」系 (W45 の 1,873 回) は、W49 では近い言い回しの「病院数が最も少ない都道府県は」が 7 回で、同じ語ではない。減った原因は確かめておらず、この案は病院数を章 1 に残すことで需要の増減どちらにも備える |
| 在宅・訪問の医療を受けられるか | 訪問看護・在宅・訪問診療・訪問介護を含む 6 語で表示 14・クリック 0 |

## 今の構成 (カタログの実物・2026-12-17)

| 順 | 章 (key) | カード | 図 |
|---|---|---|---|
| 1 | 医療人材と施設 (`supply`) | 医師・看護師・一般病院の病床 (1 枚・3 指標) | — |
| 2 | 健康寿命や平均寿命は延伸し生活習慣病のリスクを抑えられているか (`life-expectancy-and-health`) | 男女の平均寿命の推移・健康に生活できる期間 (2 枚・4 指標) | — |
| 3 | 救急搬送の要請時に迅速な受け入れや体制が確保されているか (`emergency-medical-care`) | 救急出動件数と病院収容時間 (2 指標)・傷病程度別の救急搬送人員 (表・5 指標) | — |
| 4 | 妊娠・出産や子どもへの専門医療体制は地域で確保されているか (`perinatal-and-pediatric-care`) | 小児科・産婦人科の医師と分娩を扱う施設 (1 枚・4 指標) | — |
| 5 | 在宅での医療・看護や介護サービスを受けられる環境は整っているか (`home-care-and-nursing`) | 訪問診療・訪問看護の件数 (2 指標)・訪問介護の利用者数と従事者の年収 (2 指標) | — |

指標は 59 件 (primary 3・secondary 19・context 37。カタログの `metrics[]` から数えた)。2026-12-12 の作り直しで外れた病床の利用・医療費・死因・心の健康は、context のままカードに出ていない。

## 提案する構成 (5 章)

| 順 | 章 (key) | 見出し (読者の問い 1 つ) | カード (見せ方) |
|---|---|---|---|
| 1 | `supply` | 近くに病院・診療所・病床・医師は足りているか | 一般病院数・一般診療所数・一般病院病床数 (人口10万人当たり・推移 1 枚)、医師数 (人口10万人当たり・推移 1 枚) |
| 2 | `life-expectancy-and-health` | 健康に長く生きられる県か | 健康寿命の男女 (数値の男女 1 枚・2019・2022 年)、平均寿命の男女 (推移の男女 1 枚) |
| 3 | `emergency-medical-care` | 救急車を呼んだら病院まで何分かかるか | 救急搬送の病院収容所要時間 (2024 年・数値)、救急出動件数 (人口千人当たり・推移)。この 2 指標で 1 枚 (数値タイル表示) |
| 4 | `perinatal-and-pediatric-care` | お産ができる病院と周産期の体制は近くにあるか | 分娩取扱病院数・分娩取扱診療所数・総合周産期母子医療センター数 (数値 1 枚)、新生児死亡率 (出生千対・推移 1 枚) |
| 5 | `mental-health-support` | 心の不調は県でどれくらいあり、自殺は減っているか | 気分障害の外来受療率・K6 が 10 点以上の割合 (数値 1 枚)、自殺率 (人口10万対・2009〜2023 年の推移 1 枚) |

章 2・3・4 は、いまの章の見出し (長い問い) を短い 1 つの問いに改題する。章 1 は章名を「医療人材と施設」から問いの形にする。章 3 では、傷病程度別の救急搬送人員の表を外す (下の表)。

## 上限の数え (契約の 4 つ)

数え方は `packages/data-configs/src/theme-catalog/page-contract.ts` の `checkThemePageContract` による (数値タイルは `view: table` 以外のグループの指標数。図は `chartKeys` と埋め込みの章)。

| 章 | カード (上限 2) | 図 (上限 1) | 数値タイル (上限 4) |
|---|---|---|---|
| 1 `supply` | 2 (3 指標 + 1 指標) | 0 | 4 (3 + 1) |
| 2 `life-expectancy-and-health` | 2 (2 + 2) | 0 | 4 (2 + 2) |
| 3 `emergency-medical-care` | 1 | 0 | 2 |
| 4 `perinatal-and-pediatric-care` | 2 (3 + 1) | 0 | 4 (3 + 1) |
| 5 `mental-health-support` | 2 (2 + 1) | 0 | 3 (2 + 1) |

章は 5 (上限 5)。最大の章でカード 2・図 0・数値タイル 4 で、全章が収まる。

## 表 1: 指標の変更

年は、指標の定義 (`data/metrics/<key>.ts`) の登録年、e-Stat の実在年 (`data/estat/availability/tables/<statsDataId>.json`・台帳の取得日 2026-10-07)、R2 の最新年と、その年に値のある県の数を並べる。R2 は 2026-12-17 に `https://storage.stats47.jp/app/stats/<key>/values.json` を読んだ。

| rankingKey | 現行 → 提案 | 登録年 / e-Stat の年 / R2 の最新年 (県数) | 理由 |
|---|---|---|---|
| `general-clinic-count-per-100k` | 未掲載 → 追加 (secondary・章 1) | 1975〜2023 / 1975〜2023 / 2023 (47) | 病院だけでは身近な医療の薄さを読めない。病院と診療所を並べる (視点 `complementarity`) |
| `general-hospital-count-per-100k` | context → secondary (章 1) | 1975〜2023 / 1975〜2023 / 2023 (47) | 病院数の検索語に答える。いまはカードに出ていない |
| `general-hospital-bed-count-per-100k` | secondary のまま (章 1) | 1975〜2023 / 1975〜2023 / 2023 (47) | 病床の検索語 (NICU を除く) に答える |
| `physicians-in-medical-facilities-per-100k` | primary のまま (章 1) | 2 年おき 1975〜2022 / 同左 / 2022 (47) | 主指標。人口あたりなので総数の取り違えが起きない (視点 `scale-vs-rate`) |
| `nurses-in-medical-facilities-per-100k` | secondary → context (カードから外す) | 2 年おき 1975〜2022 / 同左 / 2022 (47) | 看護師の検索語は年収 (職業別の年収のテーマが受け持つ) が中心で、人数の語 (看護師数・看護師 人数など) は 28 日で表示 2 回 |
| `annual-emergency-dispatches-per-1000`・`ambulance-hospital-arrival-time` | secondary のまま (章 3) | 1975〜2023 / 1975〜2023 / 2023 (47)、2024 の 1 年 / 台帳対象外 (消防庁「救急・救助の現況」) / 2024 (47) | 「救急車 到着 時間」に答える。2 指標で 1 枚にし、1 年だけの値は数値タイル表示にする (視点 `single-year-as-trend`) |
| `delivery-hospital-count`・`delivery-clinic-count`・`general-perinatal-center-count` | 章 4 に残す (周産期センターは context → secondary) | 2023・2023・2026 の各 1 年 / 台帳に無い (医療施設調査・周産期母子医療センター一覧) / 2023・2023・2026 (47) | 「総合 周産 期母子医療センター ランキング」87 回 (クリック 13) に答える |
| `neonatal-mortality-rate-per-1000-births` | 未掲載 → 追加 (secondary・章 4) | 1980〜2023 / 1980〜2023 / 2023 (47) | 施設の数だけだった章に率を足す。小さい県は年ごとに揺れる (鳥取県は 2014〜2023 年に 0.5〜1.8) ので、章の説明に注記する (視点 `scale-vs-rate`) |
| `treatment-rate-mood-disorder-outpatient` | context → secondary (章 5) | 2023 の 1 年 / 2023 (47 県・患者調査) / 2023 (47) | 「うつ病 都道府県 ランキング」系 785 回に答える。ランキングのページは 28 日で表示 3,941 回 |
| `k6-score10plus-rate-12plus` | context → secondary (章 5) | 2025 の 1 年 / 台帳対象外 (国民生活基礎調査) / 2025 (47) | うつ病の受療率が受診した人だけである点を、自覚症状の割合で補う (視点 `complementarity`) |
| `suicide-rate-per-100k` | 未掲載 → 追加 (secondary・章 5) | 2009〜2023 / 2009〜2023 / 2023 (47) | 「自殺率 都道府県」557 回に答える。総数 (`suicide-count`) は人口の多い県ほど大きいので率を使う (視点 `scale-vs-rate`)。安全のテーマに context で載っており、そこの primary ではない (`owned-elsewhere` に当たらない) |

## 表 2: 外す指標と行き先

外すのはカードからだけで、`metrics[]` には context として残す (`evidenceTopics` の参照は切れない)。どれもランキングのページ `/ranking/<key>` が 2026-12-17 に HTTP 200 を返すことを確かめた。

| rankingKey | 理由 | 行き先 |
|---|---|---|
| `home-medical-visit-cases`・`home-nursing-visit-cases` | 在宅・訪問の検索語が 28 日で表示 14 回・クリック 0。2023 年 9 月の 1 か月の総数で人口あたりではない (`scale-vs-rate`) | ランキングのページ。介護の担い手の問いは `long-term-care` テーマの「介護の担い手は足りているか」の章 |
| `home-helper-users-per-office`・`home-care-worker-annual-income` | 同上。年収は職業別の年収のテーマにも context である | ランキングのページ。介護の問いは `long-term-care` |
| `medical-physicians-pediatrics`・`medical-physicians-obstetrics-gynecology` | 2024 年の総数で人口あたりではない。小児科・産婦人科の医師数の検索語は 28 日で見つからなかった | ランキングのページ。周産期の章は施設数と新生児死亡率で答える |
| `ambulance-transported-deaths`・`-severe`・`-moderate`・`-mild`・`-other` (傷病程度別の表) | 同じ総数の内訳 5 行で、搬送人員の語が 28 日で見つからず、章 3 の問い (何分かかるか) に答えない | ランキングのページ (5 指標とも 200) |
| `general-hospital-bed-occupancy-rate`・`general-hospital-avg-length-of-stay`・`national-medical-expense-per-person` | すでに context。一般病院の病床稼働・平均在院日数・医療費の語は 28 日で表示 14 回 (医療費 7・病床稼働率 4・平均在院日数 3) | ランキングのページ。`evidenceTopics` の「入院の供給と利用」から読める |

## 表 3: 不採用候補

| rankingKey / 候補 | reason | reconsider condition |
|---|---|---|
| `dentists-in-medical-facilities-per-100k` | 歯科医師の検索語は年収 (「歯科医師年収ランキング」91 回) で、職業別の年収のテーマが受け持つ | 歯科医師数そのものの語が 28 日で表示 100 回を超えたとき |
| `psychiatric-hospital-avg-length-of-stay` | 精神科の平均在院日数の語が 28 日で表示 49 回 (「精神科 平均在院日数」系)。登録済みで 1975〜2023・R2 は 2023 に 47 県。章 5 の数値タイルは 3 個で、4 個目に入る余地がある | オーナーが精神科の受け皿まで章 5 で見せたいと決めたとき (採用決定の 4) |
| `fulltime-physicians-general-hospital-per-100beds` | 2017・2020・2023 の 3 年だけで推移が短く、検索語が無い | 検索語が出たとき |
| `nurse-annual-income`・`doctor-annual-income` | 職業別の年収のテーマが主担当 (`owned-elsewhere`) | — |
| 特定健診の受診率 | 健診のテーマ (`health-checkups`) に移っている。「特定健診 受診率」系は 28 日で表示 102 回 | — |

## 確かめたこと・確かめていないこと

- 確かめた (2026-12-17): 案に出る指標 19 件はすべて `data/metrics/<key>.ts` に実在し `isActive: true`。R2 の `values.json` で最新年に 47 県そろうことを、上の表の指標のすべてで確かめた。e-Stat の実在年は台帳で、追加する 3 指標 (診療所・新生児死亡率・自殺率) と既存の病院・病床・医師が定義と一致した。
- 確かめた: 検索語は 2026-W49 の `queries.csv` (28 日) を正規表現で数えた。語の数と表示回数はサイト全体の値で、テーマのページ単独ではない。
- 確かめた: 5 章の契約の数えは、カタログの実物と同じ式 (`checkThemePageContract`) の定義を読んで手で数えた。
- 確かめていない: ページの高さ (390px 幅 8,000px・1280px 幅 6,500px 以内) は、実装していないので測っていない。カードは今の 8 枚 (表 1 枚を含む) から 9 枚に、数値タイルは今も案も 17 個 (表の行を除く) で、表が 1 枚減って推移のカードが 2 枚増えるため、`measure-theme-weight.mjs` の実測を実装後に必ず行う。
- 確かめていない: 追加する 3 指標 (診療所・新生児死亡率・自殺率) は `selection` が無い。役割を上げる 4 指標 (病院数・周産期センター・気分障害・K6) は既存の `selection` がある。3 指標の根拠は実装前に `/backfill-theme-selection` の gate を通して書く。
- 確かめた: 追加 3 指標のうち `suicide-rate-per-100k` と `neonatal-mortality-rate-per-1000-births` の定義に `description` は無い。この案は図を使わないので不要 (図に出すときに要る)。

## 実装の記録 (2026-12-22)

- 5 章の案のとおりカタログを手で直した。新しい章の key は `mental-health-support`。在宅の章 (`home-care-and-nursing`) は無くした。
- 追加した 3 指標 (一般診療所数・新生児死亡率・自殺率) の選定根拠は、`selection-backfill.mjs apply` の引用照合を通して書いた。
- テスト `expansion-semantics.test.ts` の K6 の確認を、心の健康の章に割合が出ることの確認に改めた。
- 案に無い点: 章の説明文を新しい構成に合わせて書いた。テーマの説明文 (`description`・検索結果の説明に使う) は変えていないので「入院利用と費用」が残る。
- 検証 (2026-12-22): `validate:catalog` error 0 (警告は 238 から 237。3 テーマの新しい警告は無し)、`generate:catalog --check`・件数の基準・依存ミラー・調査の分類・内訳の台帳・`metrics:check`・`content:check`、`packages/data-configs` の vitest 1593 件、`apps/web` の theme 関係と `src/__tests__` の vitest 780 件、`theme:quality:test`、品質警告の上限 (`--base origin/main`)、`data-configs`・`types`・`apps/web` の型検査が通った。
- 未確認: 画面の描画とページの高さ (`measure-theme-weight.mjs`) は実行していない。公開日の実験の登録 (`metricScope: all-routes`) は本番に出した日に行う。

## 採用決定

2026-12-22: オーナーが章立ての提案を採用した。案の表の範囲で実装した。章 5 の 4 個目 (精神科の平均在院日数) は「収まる案」に含まれないので足していない。
