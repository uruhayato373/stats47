---
paths:
  - "packages/{r2-storage,stats-r2}/**"
  - "apps/web/scripts/export-*.ts"
  - ".claude/skills/db/{push-r2,pull-r2,sync-snapshots,page-data-batch,r2-du}/**"
  - ".claude/agents/{r2-publisher,snapshot-exporter,data-ingester,ranking-publisher,gis-pipeline-runner}.md"
---
# R2 ストレージ設計ルール

prefix の区分・書き手・何のデータかの一覧は `npm run r2:classes` (git 側は `npm run check-datasets -- --er`)。e-Stat は既存の `estat-catalog/` と非公開 `estat-tables/` (表の写し) を先に引く。

## 設計原則

**画像の実体は共有ストレージを正本にする (2026-10-02 オーナー決定)。** ローカルは生成・検証・転送の
一時領域とし、画像やそのレビュー台帳を特定PCだけに保持しない。public R2は公開配信用、private R2は
未公開・運用用の固定版、Driveは既存契約に沿う制作元画像・人向け保管に使う。採用した画像の実体は
再生成可能でも版とSHAを固定して残す。noteの画像台帳は `data/note/` のschema付きJSONへ移行する
(契約: [note-image-assets.md](note-image-assets.md))。既存画像の削除は移行先の実体・SHA検証後に限る。

**Web アプリのページデータはすべて `app/` 名前空間に格納する。**

- `app/` 以下: Web アプリが fetch するスナップショット・コンテンツ（URL に対応したパス構造）
- `app/` 以外（ルート直下）: URL に対応しないインフラデータのみ（`gis/`, `ges/` 等）
- URL に存在しないディレクトリ名を `app/` 以下に作らない（`ranking-items/` は旧来の誤った命名）
- `all.json` モノリスを禁止。各 URL に必要なデータだけを格納した JSON を持つ
- reader 関数に module-level メモリキャッシュを持たせない。各リクエストが対応する小さい JSON を直接 fetch する
- `compare/` は `category/` と同じデータを使う。R2 ファイルは `app/category/[key]/items.json` に統一し reader 側で両方から参照する

## R2 読み書き — remote が唯一の真実源

- **読み取り**はローカル可 (公開 URL `https://storage.stats47.jp`、認証不要)。
- **書き込みは CI の workflow が既定**。ローカル (Mac) から書いてよいのは、実体を Mac で作る prefix だけ
  (区分表で `origin: "mac"`: SNS の画像 `sns/`・note・note の背景・Kindle の暗号化保管・private bucket の素材など)。
  それ以外の key へのローカルからの書き込みは `_assert-ci-write.ts` が書き手の workflow 名を案内して止める (2026-11-14。
  それ以前は警告だけで通していた)。意図して通すときだけ `ALLOW_LOCAL_R2_WRITE=1` を付ける。
- `.local/r2` は push の一時 staging で、常駐するローカル R2 ミラーは無い (`local:cleanup` が 7 日で回収する)。
- 新しく R2 に書くスクリプトは、**先頭で `assertR2WriteAllowed()` を、書く key を渡して呼ぶ**。
- **キーと接続は入口から作る (2026-11-15)**: `app/stats`・`app/ranking` のキーと公開 URL は `packages/r2-storage/src/keys.ts` (`statsR2Key`・`rankingR2Key`・`R2_PUBLIC_ORIGIN`。素の node は鏡 `packages/r2-storage/mirror/r2-keys.mjs`)、S3 クライアントは `createR2S3Client` (`lib/clients/r2-s3-client.mjs`) だけで作る。入口の外の直書きは `check-r2-entrypoint.mjs` が理由つきの例外 (縮小専用) の外で止める。

## 書き込みの承認 (2026-11-14 オーナー決定)

R2 の key は、区分表 `packages/r2-storage/src/scripts/r2-key-classes.ts` の `R2_KEY_CLASSES` で 2 つに分ける
(`classifyR2Key(bucket, key)` で引く。表に無い key は安全側で正本として扱う)。区分の一覧はこの文書に写さない。

非公開バケットの `open-data/raw/` は CI が原本を保存する正本であり、上書きと削除にはオーナーの承認が要る。
`open-data/normalized/` は保存した原本と取得定義から再生成できる。

| 区分 | 意味 | 例 | 承認 |
|---|---|---|---|
| `regenerable` | git と観測値から作り直せる生成物。間違えても再生成で戻る | `app/` の snapshot・OGP・ISR キャッシュ・`estat-api/` のキャッシュ | **不要**。agent は再生成と push、workflow の起動を承認なしで行ってよい |
| `authoritative` | R2 が唯一の正本。上書きや削除は元に戻せない | `app/stats/` の観測値・ブログの本文・`note/`・画像の原本・`archive/`・private bucket | **上書きと削除はオーナーの承認が要る**。新しい key の追加は不要 |

- **機械の止め (`diff-push-r2.ts`)**: R2 の一覧が取れないときは 1 件も送らずに止まる (初回投入は `--allow-full-upload`)。
  正本の上書きが差分に含まれると、対象の key を並べて止まる (`--allow-authoritative-overwrite` で通す)。書いた後に件数と
  抜き取りの読み戻し (サイズと ETag) を照合する。dry-run は区分ごとの NEW・CHANGED の件数を出す。
- **正本を上書きするのが役目の workflow** (観測値の更新・記事の再公開など) は、YAML でこのフラグを明示している。
  agent が自分の判断でこのフラグを付けて実行するのは、オーナーの承認があるときだけ。
- **段階導入**: CI では、正本の上書きの止めは当面「警告して続行」で動く (定期実行は main の workflow 定義で動くため、
  フラグ付きの YAML が main に出るまで止めると定期実行が落ちる)。main に出たら `R2_AUTHORITATIVE_GUARD=enforce` に切り替える
  (年間計画のカード `R2-AUTHORITATIVE-GUARD-ENFORCE-01`)。ローカルでは最初から止まる。
- 削除は従来どおり `r2-maintenance.yml` の allowlist 経由で、承認が要る (下の「削除ポリシー」)。
- `wrangler r2 object` と `aws s3` の直打ちは、この止めを通らないので使わない (`pre-bash-safety.js` が注意を出す)。

### note 記事の本文 (2026-10-13〜)

- 記事の本文・画像の正本は R2。無料記事は配信用bucket `stats47`、有料記事は private bucket `stats47-private` の
  `note/<vertical>/<slug>/` に置く。有料記事の本文・画像・商品ZIPを配信用bucketへ置かない (台帳の Schema が強制)。
  配信用bucketに残る有料記事の `public.json` (旧 writer の販売メタ) は読み手が無く、新規には作らない。
- 所在とファイル一覧のマニフェストの SHA は `data/note/articles.json` が持つ。マニフェストと、上書き・削除で置き換わる旧ファイルは
  private bucket の `note-archive/manifests/<key>/<sha>.json`・`note-archive/blobs/<sha>` に不変保存する (削除しない)。
- **writer は `.claude/scripts/note/note-article.mjs` (`save` / `adopt`) だけ。** 記事自身の prefix 内のファイルを置き換え・削除するのは、
  旧ファイルを `note-archive/blobs/` へ退避し読み戻して SHA を照合したあとに限る。R2 の実体が台帳の記録と違えば書かずに止まる。
  記事本文を `diff-push-r2`・`wrangler r2 object put`・独自スクリプトで直接書かない。reader は `checkout` (全ファイルを SHA 照合)。
- docs/31 は git に置かない作業場。旧 `sync-note-r2.yml` / `publish-paid-note-private-r2.ts` / `restore-*.{sh,ts}` は廃止した。

## URL → R2 キーパス 対応表

| URL パターン                              | R2 キー                                                                         | データ内容                                                                                                                                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                       | `app/home/featured.json`                                                        | 注目ランキング一覧 (~20件)                                                                                                                                                                                      |
| `/ranking/[rankingKey]`                   | `app/ranking/[key]/item.json`                                                   | RankingItem メタデータ 1件                                                                                                                                                                                      |
| `/ranking/[rankingKey]`                   | `app/ranking/[key]/values.json`                                                 | ランキング値。生成元は `packages/ranking/src/scripts/generate-ranking-values.ts` (正典 `app/stats/<metric>/values.json` から配信用に決定的変換、CI: `sync-snapshots.yml` の `ranking-values` task。**必ず `ranking-items` task の後**に実行する)                                                                                                                                                                                                    |
| `/municipalities/ranking/[rankingKey]`    | `app/municipalities/ranking/[key]/{item,values}.json`                           | 市区町村専用ランキング。`app/stats/<metric>/cities.json` を municipality entity/value policy で決定的変換し、CI `municipality-ranking` task で専用 prefix のみ公開・検証する |
| `/ranking/[rankingKey]?norm=per_population` | `app/ranking/[key]/values-per-population.json`                                 | 人口10万人あたり正規化値 (全年 partition)。生成元は `generate-ranking-normalized-values.ts` (CI: `ranking-normalized-values` task) |
| `/ranking/[rankingKey]?norm=per_area`     | `app/ranking/[key]/values-per-area.json`                                       | 面積100km²あたり正規化値 (全年 partition)。**分母 (総面積) は 100km² 単位で格納されているため km² へ換算してから除算する** — 換算漏れで 100 倍過大になった事故 (2026-07-29) の再発防止に fixture 値域ゲートあり |
| `/ranking/[rankingKey]` (全国時系列カード) | `app/ranking/[key]/national-trend.json`                                       | 基準別 (original / per_population / per_area) の全国平均推移。average は 47 県の単純算術平均 (areaCode "00000" と null を除外) |
| `/ranking/[rankingKey]`                   | `app/ranking/[key]/ai-content.json`                                             | AI コンテンツ                                                                                                                                                                                                   |
| `/ranking/[rankingKey]`                   | `app/ranking/[key]/page-cards.json`                                             | ページカード                                                                                                                                                                                                    |
| `/category/[categoryKey]`                 | `app/category/[key]/items.json`                                                 | カテゴリ内 RankingItem 一覧                                                                                                                                                                                     |
| `/compare/[categoryKey]`                  | `app/category/[key]/items.json`                                                 | 同上（compare と共用）                                                                                                                                                                                          |
| `/areas/[areaCode]`                       | `app/areas/[code]/databook.json`                                                | 県データブック (指標値 + 全国順位)。県の `profile.json` は読み手 0 のため 2026-10-05 に生成を廃止 (AREA-PROFILE-JSON-RETIRE-01) |
| `/areas/[areaCode]/cities/[cityCode]`     | `app/areas/[pref]/cities/[city]/databook.json`                                  | 市区町村データブック。市区町村ランキングの配信値を市区町村ごとに束ね、県内順位を足したもの (節 = 市区町村テーマ、並び・見出し = `CITY_DATABOOK_LAYOUT`)。生成は `generate-city-databooks.ts` (deploy の市区町村ランキング生成の直後 / sync-snapshots `city-databook`)。生成時刻を持たない。政令指定都市 20 市だけ行政区の内訳 `wardBreakdown` (任意項目・2026-10-28) を持つ (値は `app/stats/<key>/cities.json` の行政区の行)。市区町村の `profile.json` は 2026-10-21 に廃止 |
| `/areas/[areaCode]/cities/[cityCode]` (人口の見通し・産業の構成) | `app/areas/[pref]/cities/[city]/profile.json` | 国勢調査の人口と将来推計、産業ごとの従業者の割合と全国の割合。`app/stats` の市区町村の値から `generate-city-databooks.ts` が計算する |
| `/areas/[areaCode]/cities/[cityCode]` (どことの行き来が多いか) | `app/city-flow/[city].json` | 市区町村の通勤・引っ越しの相手先 (上位10件と総数)。e-Stat の原表から `ingest-city-flows.ts` が作る (`commute-flow-ingest.yml` の `target=city`) |
| `/areas/[areaCode]/cities/[cityCode]` (農業と漁業の担い手) | `app/city-producers/[city].json` | 市区町村の農業・漁業の経営体の数と県内の順位。農林業センサスと漁業センサスから `ingest-city-producers.ts` が作る (同じ workflow) |
| `/areas/[areaCode]/cities/[cityCode]` (施設までの距離と土地の条件) | `app/city-access/[city].json` | 駅・高校・病院・新幹線・空港・県庁までの直線距離の平均と、洪水浸水想定区域・大規模盛土造成地に住む人口の割合。計算と検算は `packages/gis/src/geo-analysis/growth/`、検算を通った記事の `data/evidence` から `build-city-access.ts` が組み替える (同じ workflow の `target=city-access`) |
| `/municipalities/themes/local-economy` | `app/municipalities/industry-leaders.json` | 産業ごとに働く人の割合が高い市区町村。`generate-city-databooks.ts` が `profile.json` と同じ run で作る |
| `/areas/[areaCode]/cities/[cityCode]/local-finance` (推移の図) | `app/areas/[pref]/cities/local-finance-trend.json` | 市区町村の財政 5 指標の推移。照合済みの `app/stats/<key>/cities.json` (2020〜2024 年度) から、県の市区町村ごとの値・同じ市町村類型の中央値・全国の中央値を年度の配列で束ねる (LOCAL-FINANCE-CITY-TREND-01)。生成は `generate-city-finance-trend.ts` (deploy の exact manifest・sync-snapshots `city-finance-trend`)。類型の名前だけ決算カードの写しから引き、写しの数値は入れない。生成時刻を持たない |
| `/areas/[areaCode]` (特徴の解説) | `app/areas/[code]/commentary.json` | 県のトップの解説とよくある質問 (AREA-THEME-COMMENTARY-01)。本文の正本は git の `data/areas/theme-commentary/overview/<県>.json`。デプロイ時に databook の特徴で監査し、通ったものだけ書く (`packages/ranking/src/scripts/generate-area-theme-commentary.ts`) |
| `/areas/[areaCode]/[themeSlug]` | `app/areas/[code]/themes/[theme]/commentary.json` | 都道府県×テーマの解説とよくある質問。本文の正本は `data/areas/theme-commentary/<テーマ>/<県>.json`。デプロイ時にその回のランキングの配信値で監査して通ったものだけ書く (同じスクリプト) |
| `/themes/[themeSlug]` (全国の解説) | `app/themes/[theme]/commentary.json` | テーマのトップ (全国の値) の解説。本文の正本は `data/areas/theme-commentary/<テーマ>/00000.json`。事実は公式の全国の系列 `app/japan/<key>/series.json` (同じスクリプト) |
| `/themes/tourism` | `app/themes/tourism/seasonality.json` | 確定版の月別延べ宿泊者数。年月を独立に保持し、47県と公式全国を分離。 |
| `/themes/health-checkups` | `app/themes/health-checkups/nutrition.json` | 国民健康・栄養調査の平均・95%信頼区間・人数。47県と公式全国を分離し、年齢調整条件・原典SHAを保持。 |
| `/themes/local-economy` | `app/themes/local-economy/specialization.json` | 2021年経済センサスの18業種。47県と全国の従業者・割合・特化係数。分類残差も公式分母に保持。 |
| `/themes/healthcare` | `app/themes/healthcare/medical-workforce.json` | 2024年末の医療施設従事医師。14年齢階級と45診療科は47県・全国それぞれ同じ医師総数に一致。原典CSVのSHAを固定。 |
| `/themes/population-dynamics` / `/themes/living-housing` | `app/themes/population-dynamics/{migration-demographics,five-year-residence}.json` / `app/themes/living-housing/single-households-demographics.json` | 2025年県間移動の男女・年齢・相手県、2020年単独世帯構成と5年前の居住地。47県・全国・不詳を分離し、原典固定・保存則と6指標282値の一致を配信前に検証。 |
| `/themes/education-culture` | `app/themes/education-culture/graduation-paths.json` | 2025年3月の全日制・定時制高校卒業者。47県と公式全国、8排他進路・不詳死亡・進学中就職の内数を保持。学校所在地の帰属と原典SHAを固定。 |
| `/themes/sports-participation` | `app/themes/sports-participation/physical-activity.json` | 2024年20〜64歳の男女別歩数。46歳調整の平均・95%信頼区間・標本人数を47県と公式全国で分離し、栄養の20歳以上・59歳調整と混ぜない。 |
| `/themes/land-property-market` | `app/themes/land-property-market/property-prices.json` | 公表面積100〜300㎡未満の2025年住宅地。取引・地価公示の全国poolと47県別四分位・標本数・除外数を保持。取引原典は公開Web取得条件と47 ZIP SHAで再現し、恒久CSV URLがないことを明記。 |
| `/themes/earthquake-exposure#earthquake-population` | `app/geo/earthquake-population-exposure/{item,manifest,verification,pref/NN}.json` | J-SHISと人口メッシュを結合した県別の震度帯別人口。50集計ファイルのみ配信し、原典メッシュ・結合途中の個票は公開R2へ置かない。 |
| `/geo/population-public-facility-access` | `app/geo/population-public-facility-access/{item,manifest,sources}.json` + `{pref,source}/<NN>.json` | P05-22全県施設と人口原典の94入力。県別施設・最寄り距離帯・保存則。itemはpretty2、他生成JSONはcompact、末尾改行をSHAに含む。 |
| `/survey`                                 | `app/survey/all.json`                                                           | 調査一覧                                                                                                                                                                                                        |
| `/survey/[surveyKey]`                     | `app/survey/[key]/items.json`                                                   | 調査別 RankingItem 一覧                                                                                                                                                                                         |
| `/blog/[slug]`                            | `app/blog/[slug]/thumbnail-{light,dark}.webp` + `ogp/{ogp.png,generation.json}` | ブログ画像bundle + 共通生成manifest                                                                                                                                                                             |
| `/fishing-ports` (廃止)                   | `app/fishing-ports/all.json`                                                    | 漁港データ。**2026-05-28 にルート廃止 → `/themes/fishery-marine` へ 301 統合**（middleware）。**reader/exporter とも commit 22092e9 (2026-06-13) で削除済み・`/themes` は参照しない**。R2 key は削除対象 (`r2-retention.ts` `retired-fishing-ports`) |
| `/ports` (廃止)                           | `app/ports/all.json`                                                            | 港湾メタデータ。**2026-05-28 にルート廃止 → `/themes/ports` へ 301 統合**（middleware）。**reader/exporter とも削除済み・`/themes/ports` は `app/ranking/<key>` のみ読む**。R2 key は削除対象 (`retired-ports`)          |
| `/ports/[portCode]` (廃止)                | `app/port-statistics/by-port/[code].json`                                       | 港湾別統計。`/ports` 廃止に伴い同様に旧ルート・削除対象 (`retired-port-statistics`)。port 統計は `/themes/ports` 側で扱う                                                                                        |
| `/gis-cross/depopulation-medical`         | `app/gis-cross/depopulation-medical/{summary.json,pref/[NN].json}`              | 過疎×医療 掛け合わせ (サマリ + 県別詳細)                                                                                                                                                                        |
| `/gis-cross/sunshine-map`                 | `app/gis-cross/sunshine-map/{raster.png,meta.json}`                             | 日照地図ラスター + メタ                                                                                                                                                                                         |
| `/geo/[analysisSlug]`                     | `app/geo/[slug]/item.json`                                                      | Geo分析の最終集計（47都道府県等）                                                                                                                                                                               |
| `/geo/[analysisSlug]/[NN]/[stage]` または `?pref=[NN]&stage=*` | `app/geo/[slug]/{manifest.json,pref/[NN].json}`                | 入力→空間演算→検算のlineageと県別途中artifact。県単位で遅延読込                                                                                                                                                 |
| `/geo/history/[network]` / `/geo/history/[network]/[regionCode または NN]` | `app/geo/history/[network]/{summary,manifest}.json` + `{national,region/[regionCode],pref/[NN]}.topojson` (高速道路は接合部 IC・JCT の点 `joints.topojson` も。生成 `build-expressway-joints.ts`) | 交通網の変遷 (高速道路 N06・鉄道 N05・空港 N08 の時系列)。年 × 種別 × 全国・9 区分・47 県の延長 (線) または施設数 (点) と、県境で分割した区間・空港の代表点。**`ksj-publication-guard.ts` は、台帳 `geo.infra-history-networks` で公開可 (`isInfraNetworkPublishable`: `public-approved` かつ了承の範囲に広告なしページの表示と加工データの配信) の網だけを通す**。空港は公式ページの条件が商用可、高速道路 N06・鉄道 N05 は 2026-10-29 に事務局の電話の了承を記録して公開可 (どちらも広告なし。広告のあるページは了承の範囲外)。2026-11-03 に 3 網と接合部を反映済み。生成と反映は `.github/workflows/infra-history-publish.yml` (公式 ZIP の SHA 照合・保存則・網ごとの exact publish。手動起動で `apply=false` の dry-run・承認後に `apply=true`)。生成は `build-infra-history.ts` |
| 内部計算データ（URL なし）                | `app/correlation/by-ranking-key-v2/[key].json`                                  | 正負別の相関一覧。選定台帳 `data/correlation/selection-policy.json` に従う（旧キーは互換用に維持）                                                                                                                                                                                              |
| **観測値ストア** (Phase 6 で D1 から移行) | `app/stats/<metric>/values.json` (都道府県)                                     | 47 県 × 全年                                                                                                                                                                                                    |
| 同上                                      | `app/stats/<metric>/cities.json`                                                | 市区町村 × 全年                                                                                                                                                                                                 |
| 同上                                      | `app/stats/<metric>/ports.json`                                                 | 港湾 × 全年                                                                                                                                                                                                     |
| 同上                                      | `app/stats/<metric>/migration-flow-<year>.json`                                 | ペア観測 (pref ↔ pref)                                                                                                                                                                                          |

## ルート直下に置くもの（非 URL データ）

| ディレクトリ | 内容                                         | 理由                                 |
| ------------ | -------------------------------------------- | ------------------------------------ |
| `estat-api/` | e-Stat API レスポンスキャッシュ（`stats-data/{statsDataId}/{filters}.json` / `meta-info/{statsDataId}.json`）| **配信 snapshot ではなく再取得可能な API キャッシュ**。テーマ/area のライブチャートが読む。§「e-Stat API キャッシュ」参照 |
| `gis/`       | 生 GIS ファイル・タイルセット（mlit-ksj 等） | web app の snapshot fetch 経路とは別 |
| `ges/`       | Google Earth Studio 動画出力                 | URL なし、非 Web アプリデータ        |
| `sns/`       | SNS サムネイル / 投稿用素材                  | Web アプリの fetch 対象外            |
| `video/`     | web 埋め込み用 master 動画 + メタ    | `/archive-remotion-output` で集約    |
| `media/kindle-cover-assets/` | KDP表紙の背景・完成PNG/JPEGを商品ID×不変revisionで保持 | Git肥大化を避ける画像SSOT。GitはR2 key/SHA/byte/寸法だけ、未承認draftは`.local` |
| `media/note-backgrounds/` | note ランキング記事のカバーに使う生成AI背景 (`<slug>/<sha12>/background.jpg`・1280x670 JPEG)。作り直せない入力なので承認した最終版だけを保持 | GitはSHA・R2 key・モデル・指示文だけ (`render-spec.json`)。候補・元画像はDrive (`note-image-assets.md` 契約7) |
| `archive/kindle-encrypted/` | KDPへ送信したEPUB・表紙・metadata・reviewの版別AES-256-GCM暗号化bundle | 配信用URLに対応しない別PC復元・rollback用。平文禁止、Git台帳=`data/products/kindle-archives.json` |
| `estat-catalog/` | e-Stat メタデータ完全カタログ (statsDataId一覧・getMetaInfo要約・分類コード)。テーマ/相関/全国/市区町村展開の共通発見基盤 | 配信 snapshot ではなく再取得可能な API 由来カタログ。writer は `estat-catalog-monthly.yml` のみ (月次 cron + 専用ブランチ push)。詳細 `docs/02_実装計画/48_e-Statカタログ実装仕様.md` |
| `robots.txt` | `storage.stats47.jp` の robots.txt (ルートに置く唯一の単独ファイル)。JSON・地理データのクロールを止め、画像は止めない | 原本は git の `packages/r2-storage/src/storage-host/robots.txt`。反映は `publish-storage-robots.yml` (手動・既定 dry-run) だけ。手で R2 を書き換えない |

## 生成画像の差分反映契約

登録済み生成画像は通常snapshotと異なり複数assetで1 bundleを構成するため、
mtimeベースの`diff-push-r2.ts --prefix`を使わない。
正典は`.claude/rules/ogp-image-standards.md` §5.0。

1. generator registryにrenderer/font/topology/background/dependencyを列挙して`rendererHash`を作る
2. semantic render inputと全output契約からentity単位の`fingerprint`を作る
3. R2 manifest + 全assetのSHA metadataが一致するbundleだけskipする
4. 変更bundleだけ`.local/image-staging/<type>`へ生成し、exact publish planを出す
5. planに最終asset/manifest SHAと観測時remote manifest SHAを固定する
6. `push-generated-image-set.ts`がR2 lock下で変更bytesだけをPUT/HEADし、manifestを最後にETag CASする
7. SVG等のmanifest非対象資産は`push-exact-r2-assets.ts`でSHA一致をskipし、明示keyだけ反映する

R2資格情報があるCI/ローカルではS3 APIを正典としてSHAまで監査する。公開URLは資格情報のない
read-only監査のfallbackだけ。404以外のread失敗をmissing扱いして全件生成してはならない。
stable画像keyはmutableなので長期immutable cacheを禁止し、再検証必須のCache-Controlを使う。

共通manifestを持たないblog SVG / buzz-map等は例外として
`push-exact-r2-assets.ts`を使う。`.local/r2`配下の明示key、またはidea等の十分狭い
prefix + extensionだけを許可し、local SHA-256/size/MIMEとR2 HEAD metadataが完全一致する
objectはPUTしない。mtime・ローカルcache・`app/blog`等の広域prefixは使わない。

検証済みテーマ配信releaseは同じpublisherの`--manifest`と`--manifest-sha256`で、
列挙済みJSON/GeoJSON/ZIPのkey・byte・SHAを固定して反映できる。`--verify-only`はローカル全件検査、
`--dry-run`はS3 HEADまで。全件をPUT前に検査し、原典・県別artifactを先に、manifest・一覧・章参照を後にする。
更新はobject単位の条件付きPUTで非atomic。同じ承認SHAだけで再開し、既存`r2-write`と並行しない。
A33/A40の全体partial-licenseは変更せず、Geo原典SSOTのexact key/SHAと個別許諾を検証する。


禁止:

- 画像automationの`--force`全件実行
- 画像stagingへのprefix push
- generatorからwrangler等への直接apply
- asset失敗を`continue-on-error` / `|| true`で隠す
- 画像R2 writerで共通`concurrency: r2-write`を使わない

## e-Stat API キャッシュ (`estat-api/`) — 復元可能・出典再現可能が要件

テーマページ・area ページの**ライブチャート**が読む e-Stat レスポンスのキャッシュ。
配信 snapshot (`app/`) ではなく、失っても e-Stat から再取得できる派生物。

| 項目 | 仕様 |
|---|---|
| キー | `estat-api/stats-data/{statsDataId}/{filters}.json`（フィルタ無しは `default.json`）/ `estat-api/meta-info/{statsDataId}.json` |
| 封筒 (v2) | `{ cachedAt, params, apiVersion, response }` — 正典 `packages/estat-api/src/stats-data/repositories/cache/envelope.ts` |
| **復元性** | `params` に取得リクエスト全体を保存する。**キー文字列は一部パラメータしか反映しない**ので、これが無いと「どの条件で得たデータか」を後から確定できず再取得できない |
| **出典** | `response` は e-Stat 生レスポンス丸ごと。`TABLE_INF` に統計表名・政府機関・調査年が自己記述されているため、この 1 ファイルから出典を再現できる（整形後だけを保存しない理由） |
| 鮮度 | `CACHE_TTL_DAYS = 30`。超過・`cachedAt` 欠落は read 時に miss 扱い → 再取得・上書き。**統計表は年次更新されるので無期限キャッシュにしない** |
| 保持 | TTL で自己更新するため GC 不要（`r2-retention.ts` の削除対象にしない） |
| 書き込み経路 | `fetch-stats-data.ts`（await して保存、失敗は warn ログ）。一括の事前作成 (旧 `warm-cache.ts`) は SQLite の表を入力にしていたので 2026-11-21 に削除 |

**禁止**: 整形後 (`StatsSchema[]`) だけを保存する / `params` を省く / TTL 無しで書き込む /
`app/` 配下にキャッシュを置く（配信 snapshot と混ざる）。

## R2 保持・削除ポリシー

無料枠は 10 GB (アカウント合算)。R2 は「配信データを増やし続けるが自動で減らない」ため、
放置すると必ず無料枠を超過する。削除可否と削除の唯一の入口を以下に固定する。

### 保持するもの (削除しない)

| prefix | 理由 |
|---|---|
| `app/**` | 本番配信データ (SSOT / snapshot)。§「URL → R2 キーパス対応表」参照 |
| `gis/` / `ges/` / `video/` / `note/` | 正規保持 (§「ルート直下に置くもの」)。private の `note-archive/` は note 記事の保存履歴で削除しない |
| `staging/image-cache/` | AI 背景の再課金防止 cache (`ogp-image-standards.md` §5)。無期限 |
| `archive/kindle-encrypted/` | KDP送信版の復元・rollback証跡。manifest署名とplain/cipher SHAが一致するrevisionを保持 |
| `stats47-private:blog-archive/<slug>/<sha256>.md` | ブログ本文の版。公開 (`blog-auto-publish.yml`・`publish-blog.yml`) と直接の上書き (`push-article-md-r2.ts`) の前後に `archive-blog-articles.mjs` が読み戻し照合つきで保存する。本文の正本は公開 R2 だけで git に履歴が残らないため (2026-10-28 に公開中の全記事を初回退避)。削除しない |
| `media/note-backgrounds/` | 承認済みのnote生成AI背景。`render-spec.json`のSHAが指す間は削除しない (作り直せない入力。`--verify-r2`が実在を監視) |
| `media/kindle-cover-assets/` | 目視承認済みKDP表紙asset。内容ハッシュ付きrevisionを保持し、Gitへ画像本体を戻さない |
| `sns/` (投稿済み動画を除く) | 投稿予定・draft の素材。投稿した素材の正本は Google Drive `stats47/SNS素材/` (台帳 `assets[]`。`sns-content-standards.md` §3-1)。投稿済み mp4 は Drive 保全済みの場合だけ 30 日で削除 |
| `estat-catalog/` | 再取得可能だが月次crawl(150分予算×複数run)を要し再生成コストが高い。writerは`estat-catalog-monthly.yml`のみ |

### 削除ポリシー (削除してよいもの)

| 対象 | 保持ルール | 実行手段 |
|---|---|---|
| `incremental-cache/<buildId>/` (ISR キャッシュ) | **最新 3 世代のみ保持**。旧世代は二度と読まれない | デプロイ完了後に自動 GC (`.github/workflows/r2-isr-gc.yml`、`workflow_run` トリガー + 日曜 03:30 JST の取りこぼし回収) + 手動 `r2-maintenance.yml` (`mode: isr-generations`) |
| `sns/**/*.mp4` (投稿済み) | 投稿後 30 日で削除 | `.github/workflows/cleanup-r2-sns-videos.yml` (週次。正典 `sns-content-standards.md` §5.5) |
| **`state/<domain>/**`** (CI が書く観測 state の生 snapshot。2026-09-14 新設) | **400 日**。Cloudflare の object lifecycle rule で自動失効させる唯一の prefix。`PROTECTED_PREFIXES` 外、`r2-retention.ts` の対象にもしない | Cloudflare ダッシュボード (R2 → stats47 → Settings → Object lifecycle rules: prefix `state/`・400 days) をオーナーが 1 回設定。git には週次集約だけを残す (`data-storage.md`)。最初の domain は `state/ads/ga4-affiliate/` (書き手の `affiliate-ga4-weekly.yml` は 2026-12-03 に削除。既存 object は残り、新しい書き込みは無い)、2 つ目は週次ページ品質監査の `state/page-quality/` (全 URL の `latest.json`・`history.csv`・`index.json`、代表URLのスクショ `screenshots/<date>/` と比較元の `screenshots/latest/`。`quality-suite-weekly.yml` の page-quality job)、3 つ目は生 PSI の `state/psi/` (`psi-batch-<ts>.json`・`latest.json`・`index.json`。`fetch-metrics-weekly.yml` の psi job が `.claude/scripts/lib/state-publish.mjs` の prepare → `diff-push-r2.ts` → verify で出す)。書き手は CI のみ、ローカルは `npm run state:pull -- <domain>` で公開 URL から `live/` へ取得 |
| 移行済み旧 prefix (下記「既存キーの移行状態」) | `packages/r2-storage/src/scripts/r2-retention.ts` の `RETENTION_TARGETS` (コード内 allowlist) のみ | 手動 `r2-maintenance.yml` (`mode: retention-prefixes`) |
| 全国値が常に 100 で意味を持たない昼夜間人口比率の全国の系列 `app/japan/day-time-population-ratio/` (2026-11-30) | `r2-retention.ts` の `retired-japan-day-time-population-ratio` | `r2-maintenance.yml` で dry-run → オーナー承認 → 実削除 |
| 公開不可KSJ source mirror | `gis/mlit-ksj/{C02,C09,C23,P03,P12,P13,P17,P18,P35,W01,W05}/` のexact allowlistのみ | `r2-retention.ts` `license-remediation-ksj-*`。dry-run→承認→手動workflow |
| 承認済み旧KSJランキングの終了・新版移行 | 撤去の記録 `geo.ksj-license-retention` のexact keyのみ。raw・終了9本・新版2本の不要正規化を別targetに固定 | `r2-maintenance.yml`で承認済みrevisionを指定。削除前に全対象のkey/size/ETag一致、削除後に残存0を要求 |
| 承認済み旧KSJ数値使用ブログ3本の終了 | 同manifestの`license-remediation-retired-blogs-20260906`。専有53件のみ、共有一覧は削除禁止 | 410配信と共有一覧の3slug除去後、退避原本とのkey/size/ETag一致を条件に削除 |
| 港湾調査の対象港数2025への置換に伴う旧世帯補正値の終了 | 同manifestの`license-remediation-obsolete-port-normalization-20260906`。固定1件のみ | 新2025年664港の配信と退避原本のkey/size/ETag一致確認後に削除 |
| 配信をやめた市区町村 `profile.json` と、市区町村専用 19 指標の都道府県用 `item.json` (2026-10-22 オーナー承認) | 同manifestの`retired-city-profile-20261022` (1,399件)・`retired-municipality-only-ranking-items-20261022` (19件)。ファイル単位のexact keyのみ | 市区町村ページのdatabook化 (2026-10-21) 後に読み手0。`r2-maintenance.yml`でdry-run→実削除、残存0を要求 |

**削除の唯一の入口は `.github/workflows/r2-maintenance.yml`** (`mode: du` / `retention-prefixes` /
`isr-generations`、既定 `dry_run: true`)。任意 prefix を削除できる `delete-r2-prefix.ts` は緊急時のみで、
通常運用では使わない。実行主体は `r2-publisher` agent。両ワークフローとも
`RETENTION_TARGETS` / `PROTECTED_PREFIXES` (コード側 allowlist) 外の prefix は削除できない設計
(誤入力で配信データを消せない)。非公開 bucket の e-Stat の表の写しは `bucket: "private"` の target
(`estat-tables/<id>/` だけ) で消し、台帳 `estat.table-snapshots` に行が残る表は消さない (2026-11-15)。

`retention-prefixes` の実削除は必ず1つの `target` を指定し、空指定による全対象削除は拒否する。
公開終了データはコードの301/410反映後に削除する。exact manifestは保全済み原本のmetadataだけを持ち、
本体・認証情報はgitへ入れない。不一致は承認対象の変化として停止し、manifestを自動更新して続行しない。

再増加は日次Cloudflare usageで二段階に検知する。アカウント合計は18GB超、stats47 bucketは
12.5GB超でalertし、原因判定では必ずbucket別にsiteScopeを分離する。ISR cacheは容量閾値とは別に
`r2-isr-gc.yml`の`--assert-max 4`で世代数をfail-closedに検査する。閾値のSSOTは
`.claude/config/budgets/cloudflare-cost-improvement/budgets-daily.json`。

### 2026-07-27 の実績 (根本原因と是正)

**根本原因**: OpenNext は ISR キャッシュを `incremental-cache/<buildId>/` に書き、デプロイのたびに
buildId が変わって新世代ができる。旧世代は二度と読まれないが、`audit-incremental-cache.ts` はどの
workflow にも配線されておらず、R2 ライフサイクルルールも無く、日次アラート閾値 (50 GB) も緩すぎたため
検知されなかった。

| 項目 | 値 |
|---|---|
| 削減前 (2026-07-27 01:47 実測) | 20.04 GB / 72,663 オブジェクト |
| 削除内容 | `incremental-cache/` 67 世代中 64 世代 (最新 3 世代を保持) = 30,153 オブジェクト / 8.85 GB。蓄積期間 2026-06-20〜2026-07-27 (約 5 週間) |
| 削減後 (2026-07-27 01:56 実測) | 11.2 GB / 42,664 オブジェクト |
| 検証 | 削除後に本番 5 ページ (`/`, `/ranking/annual-sunshine-duration`, `/areas/13000`, `/blog/real-disposable-income-reversal`, `/category/landweather`) を Googlebot UA で 200 実測確認 |

削減後もアカウント合計は無料枠 10 GB を超過している (残課題は `.claude/todo/improvements.md`
`[R2-STORAGE-01]` を参照)。今後の再発防止は `r2-isr-gc.yml` の自動 GC (デプロイ連動) が担う。

## 動画関連の特殊ルール

Remotion build 時に必要な統計データ JSON は **`apps/remotion/public/<feature>/`** に置く (R2 ではなく git tracked)。理由: Remotion の Webpack bundle が `staticFile()` で読み込むため。これらは **git TS / R2 を入力に再生成される派生物**（完全DBレス: 永続 D1 は SSOT ではない）。

動画 master / SNS 用 47 分割は R2 に保存:

- `video/<slug>/master.mp4` — master 動画 + メタ (description / thumbnail)
- `sns/<slug>/<region>.mp4` — 47 県分割 reel など、再投稿候補

## 既存キーの移行状態

| 旧キー                                  | 新キー                                                                                                                            | 状態     |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `ranking-items/all.json`                | `app/home/featured.json` + `app/category/[key]/items.json` + `app/ranking/[key]/item.json` + `app/survey/[key]/items.json` に分割 | 移行待ち |
| `surveys/all.json`                      | `app/survey/all.json`                                                                                                             | ✅ 完了  |
| `area-profile/[code].json`              | `app/areas/[code]/profile.json`                                                                                                   | ✅ 完了  |
| `ranking/[key]/values.json`             | `app/ranking/[key]/values.json`                                                                                                   | ✅ 完了  |
| `ranking/[key]/ai-content.json`         | `app/ranking/[key]/ai-content.json`                                                                                               | ✅ 完了  |
| `ranking/[key]/page-cards.json`         | `app/ranking/[key]/page-cards.json`                                                                                               | ✅ 完了  |
| `blog/[slug]/...`                       | `app/blog/[slug]/...`                                                                                                             | ✅ 完了  |
| `correlation/by-ranking-key/[key].json` | `app/correlation/by-ranking-key/[key].json`                                                                                       | ✅ 完了  |
| `app/area-profile/[code].json`          | `app/areas/[code]/profile.json`                                                                                                   | 🗑️ 削除対象 (`migrated-area-profile`) |
| `app/fishing-ports/all.json`            | (後継なし・ルート廃止)                                                                                                            | 🗑️ 削除対象 (`r2-retention.ts` `retired-fishing-ports`) |
| `app/ports/all.json`                    | (後継なし・ルート廃止)                                                                                                            | 🗑️ 削除対象 (`retired-ports`) |
| `app/port-statistics/by-port/[code].json` | (後継なし・ルート廃止)                                                                                                          | 🗑️ 削除対象 (`retired-port-statistics`) |
| `app/geo/content-pipeline/items.json` | `.local/geo-content-pipeline/items.json`（非公開運用台帳） | 🗑️ 削除対象 (`retired-geo-content-pipeline`) |

`app/`は「すべて置いてよい一般公開フォルダ」ではなく、公開URLの配信契約を持つsnapshot専用。
販売価格、媒体展開順、draft/gated状態などの運用JSONは`.local/`または型付きgit SSOTへ置き、R2へpushしない。
`gis/`も原典のライセンスがpublic mirrorを許す場合だけ保持する。非商用原典はローカル作業キャッシュに限定する。

## 市区町村の境界 (`gis/mlit/<版>/<県>/`)

| キー | 中身 | 読み手 |
|---|---|---|
| `<県>_city.topojson` | 国土数値情報 行政区域の分割版 (行政区・特別区が別々の形) | **唯一の元**。`fetchMunicipalityTopologyForWardMode` が `merged` / `split` を作る (MUNI-DESIGNATED-CITY-WARDS-01) |
| `<県>_city_dc.topojson` | 自前の統合版。政令指定都市を 1 つにまとめるが、23 区も特別区部 13100 の 1 つにまとめる | 新しい読み手を作らない。残る読み手は移動フローの地図の中継 (`/api/mf-topo`) と Remotion の人口コロプレス (`MUNI-WARD-MODE-READERS-01` で移す)。読み手が 0 になってから削除を承認制で行う |

## JSON ファイル命名規則

| ページの性質                   | ファイル名                   |
| ------------------------------ | ---------------------------- |
| 1件のリソース詳細              | `item.json` / `profile.json` |
| 一覧・複数件                   | `items.json`                 |
| URL なし内部データ（例外のみ） | `all.json`                   |

## 新規スナップショット追加時のチェックリスト

新しい snapshot を追加するときは以下の順に確認する。

1. **URL を確認する**: 対応する Next.js ページの `app/` 以下のパスを確認
2. **R2 キーパスを導出する**: URL `/foo/[bar]` → `app/foo/[bar]/xxx.json`
3. **exporter を追加する**: `packages/*/src/exporters/` または `apps/web/scripts/`
4. **sync-snapshots に追記する**: `run.sh` の TASKS 配列と `SKILL.md` のスナップショット一覧
5. **reader を実装する**: module-level キャッシュを持たせない（`let cached` 禁止）
6. **旧キーを廃止する**: 移行後は旧 R2 オブジェクトと古い reader/exporter を削除する

## 禁止パターン

```typescript
// ❌ app/ プレフィックスなし（旧形式）
writeR2Staging("ranking-items/all.json", ...);
writeR2Staging("surveys/all.json", ...);
writeR2Staging("area-profile/47000.json", ...);
writeR2Staging("ranking/key/values.json", ...);

// ❌ module-level メモリキャッシュ
let cached: RankingItem[] | null = null;
async function loadAll() {
  if (cached) return cached;
  cached = await fetchFromR2AsJson("...");
  return cached;
}

// ❌ Phase 6 以降は D1 stats_* SELECT 禁止 (テーブル DROP 済)
const rows = await db.select().from(statsPrefecture).where(...);

// ❌ stats 観測値を独自スキーマで R2 化 (app/stats namespace を使う)
writeR2Staging("metrics/japanese-population/data.json", ...);
writeR2Staging("observations/<metric>.json", ...);

// ✅ app/ プレフィックス付き URL 対応パス
writeR2Staging("app/category/medical/items.json", ...);
writeR2Staging("app/survey/all.json", ...);
writeR2Staging("app/areas/47000/profile.json", ...);
writeR2Staging("app/ranking/key/values.json", ...);

// ✅ キャッシュなし・直接 fetch
async function readCategoryItemsFromR2(categoryKey: string) {
  return fetchFromR2AsJson(`app/category/${categoryKey}/items.json`);
}

// ✅ Phase 6 以降の stats 観測値: app/stats namespace + @stats47/stats-r2 reader 経由
import { readStatsValues, readMigrationFlow } from "@stats47/stats-r2/readers";
const payload = await readStatsValues("japanese-population", "prefecture");
const flow    = await readMigrationFlow("population-migration-inter-prefecture", 2025);
```

## 関連ファイル

- `packages/r2-storage/src/scripts/README.md` — R2 操作全般
- `.claude/skills/db/sync-snapshots/SKILL.md` — スナップショット一括更新スキル
- `.claude/agents/data-ingester.md` — TS-config / e-Stat → R2 投入
- `.claude/agents/snapshot-exporter.md` — git TS / R2 観測値 → R2 snapshot 生成 (エフェメラル計算)
- `.claude/agents/r2-publisher.md` — R2 push / pull / du 専任
- `packages/r2-storage/src/scripts/{r2-du,r2-retention,audit-incremental-cache}.ts` — 容量計測 / 移行済み旧 prefix 削除 / ISR 世代 GC
- `.github/workflows/{r2-maintenance,r2-isr-gc}.yml` — 削除の唯一の実行窓口 (前者は手動 dispatch、後者はデプロイ連動 + 週次)
