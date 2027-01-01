---
paths:
  - "data/metrics/**"
  - "packages/data-configs/{src/*.ts,scripts/**}"
  - ".claude/skills/{db/publish-ranking,db/verify-value-distribution,management/expand-rankings,management/expand-indicators}/**"
  - "data/ranking/**"
  - ".claude/agents/{data-ingester,ranking-expander,ranking-publisher,open-data-curator,snapshot-exporter}.md"
---
# metric config 標準 (ランキングデータの正典)

`data/metrics/<key>.ts` (`MetricConfig`) のフィールド役割と禁止事項の**単一ソース**。
新規 metric 量産・編集する agent / skill / 人間はこれに従う。検査は決定的 lint
`packages/data-configs/scripts/validate-metric-config.ts` (`npm run validate:config`) が担う
(pre-commit / CI `pr-quality-check.yml` に組込済)。

> 背景: subtitle に定義補足とデータ注釈(※)が混在し UI がタイトルに焼き込んでいた、
> `port`/`uncategorized`/`labor`/`local-economy` のような 17 軸外の無効 category が
> `category: string` 型で素通りしていた、等の「同じ間違い」を型 + lint で再発不能にする。

## フィールドの役割 (混ぜない)

| field                           | 役割                                          | 入れてよい                                 | 入れてはいけない                                              |
| ------------------------------- | --------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------- |
| `title` (必須)                  | 正準なランキング名 (h1)                       | 指標の名前                                 | **年** (2018年)・**注釈** (※/調査対象外)・subtitle の繰り返し |
| `subtitle?`                     | 同名指標を区別する短い定義補足                | 「乳用牛(めす)の飼養頭数合計」等の区別子   | title と同一/包含 (冗長)・注釈(※)・調査方法 (対象の都市・世帯・期間) |
| `denominator?`                  | 値を割っている分母 (種類・規模・対象)         | `{ kind: "population", per: 100000, scope?: "65歳以上" }`・実数は `"none"` | 分母の文言の手書き (補足の文言は `denominatorLabel` と一致させる。`[denominator-label]`) |
| `note?`                         | データの注意書き / methodology                | 「内陸県は漁港がなく調査対象外 (0で表示)」 | 定義・名前                                                    |
| `description?`                  | 指標の定義・説明 (散文。「統計の定義」カード) | 出典・定義文                               | 注釈(※)・SEO 文                                               |
| `category` (必須)               | e-Stat 機械分類 (17 軸)                       | `CategoryKey` の 17 キーのいずれか         | 17 軸外のキー (型 union でブロック)                           |
| `unit` (必須)                   | 単位                                          | 「人」「百万円」「％」                     | 空文字・「‐」「-」(プレースホルダ)                            |
| `seoTitle?` / `seoDescription?` | SEO 専用                                      | 検索向け文                                 | フルタイムコード (2009100000)                                 |
| `seriesEnd?`                    | 系列の終わり (最終年・理由・後継の指標)       | 統計の改定・廃止で更新が止まった事実       | 「データが古い」だけの推測・ページ側の出す出さないの一覧      |

**年は `years` / `latestYear` が持つ。title に焼かない。** UI はデータ年度を別途表示する。

**更新が止まった系列は `seriesEnd` に書く (2026-11-02)。** 調査ハブの一覧は出さず、ランキングページの注記 (item.json の annotation) に終わった年と理由を出す。
ページ側に「出さない指標」の一覧を持たない (家計調査のハブで 2007 年止まりの全世帯の費目を手で外しかけた)。`validate-metric-config.ts` の `[series-end]` が理由の空・後継の実在を止める。

## 指標の表示方針と配線

`data/metrics/<key>.ts` の `visualization` は必須。正準色名・色方式・区分方式・時系列と比較の軸方針を持つ。
正本型は `MetricPresentation`。地図と凡例は共有resolver、RankingItemは必須の型付きsnapshot契約で接続する。
共通型・軸/配色の計算・移行境界は [packages/types/README.md](../../packages/types/README.md) を正典とする。設定の実体は引き続き `data/metrics/` に置く。
棒の表示範囲は同じ `visualization.barDomain` で管理する。2026-10-19オーナー指示で既定は `extent`（全観測値の実測最小〜最大）。`zero` は0を含む範囲、`fixed` は指定した最小・最大を丸めず使う。画像の軸目盛り・目盛線は既定で表示せず、0を含まない範囲は短い「範囲：最小–最大」で示す。最小値の棒が長さ0でも値と端点を残す。観測値を切り落とす範囲は生成エラーにする。点図用 `comparisonDomain` と混用しない。正規化で単位が変わる場合は元単位の棒の固定域も解除する。
色は明示指定を優先し、Bluesも例外にしない。共通既定値は `data/metrics/defaults/presentation.ts`。
観測値の平均・最小・最大を手入力の固定設定へ複製しない。固定域は明示的に指定した場合だけ使う。
正規化optionは元単位の固定域を引き継がず、必要なら `visualization` を基準別に上書きする。
正規化分母と単位倍率は `data/metrics/defaults/normalization.ts` のみで定義する。
`metrics:generate-schema` → `content:sync` → `metrics:build-index` → `metrics:check` で生成・整合性を確認する。
指標を足す・変える・テーマや調査マスタを変えた後は、`npm run metrics:regen-derived` で決定的に作れる生成物 (registry・schema・コンテンツ索引・逆引き索引・調査の分類・テーマカタログ・テーマの依存の写し・掲載価値・調査ポートフォリオ・分析パック) を 1 コマンドで作り直してから commit する。1 つずつ作り直すと pre-commit と CI で順に落ちる (2026-11-02 に家計調査の 4 指標で 7 回落ちた)。既知キーと sitemap は R2 の item.json が要るので CI (sync-ranking-keys) が作り、極性は判断なので手で足す。
利用ページ・統計表分類条件の逆引きは `data/metrics/index/linkage-*.json` (置き場はキーのハッシュで決まる。指標キーを `git grep` で探す)。生のクエリをtheme chartへ残さない。
RankingItem は表示契約と取得レシピを snapshot へ焼き込み、旧形の読取互換を持たない。公開は都道府県の全 RankingItem snapshot と集約索引・市区町村の全 item/values を同じコードから再生成・検証して R2 へ反映した後、アプリをまとめて 1 回デプロイする (UI だけ先に配信して旧 snapshot を読む段取りは禁止)。
既存の e-Stat カタログ (R2 `estat-catalog/`) と表の写し (非公開 R2 `estat-tables/`・台帳 `data/estat/table-snapshots.json`・`estat-table-snapshot.ts --check-updates`) を、新しい取得を設計する前に先に引く。

### 配色の選び方と、画像の型での使い方 (2026-11-02)

配色は指標の意味で選ぶ。指標を新しく作るとき・定義を直すときに当てはめ、既存の指定は一括で塗り替えない (明示指定が優先)。

| 指標の意味 | 配色 |
|---|---|
| 値が大きいほど負担・危険・不足 (犯罪・事故・死亡・失業・空き家・高齢化など) | Reds (OrRd・YlOrRd も可) |
| 自然・農林水産・環境 | Greens |
| 気温・熱・エネルギー | Oranges |
| 教育・文化・観光 | Purples |
| 上記以外の中立の量 (人口・経済・産業など) | Blues (既定) |
| 0 や基準からの差・増減率など、正負に意味がある値 | 発散色 RdBu (`colorSchemeType: "diverging"`) |

画像の型は、この配色を型台帳 `data/content-operations/image-templates.json` の `metricColor` で決めた方法で使う。描画側で配色を独自に選ばない。

- `scale` (タイルマップ・地図・ヒートマップ): 値の濃淡で塗る。`apps/remotion/src/features/data-cards/tile-scale.ts` の `resolveTileScale` (サイトのランキング地図と同じ色・境界)
- `single` (棒グラフ・テーブルの順位・箱ひげ・散布図): 指標の色 1 色。同じファイルの `resolveMetricColor` (配色の濃い側の色)。棒は長さで値を表すので濃淡を重ねない。発散色の指標は図の既定色。散布図は縦軸の指標の色を使い、指標が既定の青のときは分野の色 (`SCATTER_CATEGORY_SCHEME`) を使う
- `none` (折れ線・積み上げなど): 系列・区分を見分ける色で、指標の配色は使わない
- ブログの図は、記事データか出典 manifest の `rankingKey` / `metricKey` から同じ規則で色を決める (`.claude/scripts/blog/generate-article-charts.ts`)。記事データに配色を書いた場合はそちらが優先

## category キー (17 軸固定)

- SSOT はカテゴリマスタ (カタログ id `categories.master`)。型 `CategoryKey` はそこから生成する
  (`npm run build:category-keys --workspace=@stats47/data-configs`)。
- **`category` は `CategoryKey` union 型なので無効キーはコンパイルエラー**になる。新規キーを増やさない。
- category は「e-Stat 機械分類の内部 backbone」であり、ユーザー向け主要ナビは theme
  (`/themes/*`)。役割分担: `docs/01_技術設計/03_情報設計.md`。

## 同じ指標の見方は 1 ページの計算方法だけに持つ (2026-11-25 オーナー決定)

人口当たり・面積当たり・従業者 1 人当たりなどの「見方」は、親の指標の `calculation.normalizationOptions` だけに書く。
見方ごとに別のランキングページを作らない (それまでは同じ `groupKey` の別ページとしても持てて、同じ見方が 2 か所にあった。
下段のボタンの名前が SQLite の廃止で全部「総数」になって発覚した)。

| 見方 | 書き方 | 値 |
|---|---|---|
| 人口・面積で割る | `{ "denominator": { "kind": "population" \| "area", "per": 100000 }, unit, decimalPlaces }` (分母は共通の型 `Denominator`。名前・識別子 `per_population` / `per_area`・係数は配信の組み立てが分母から作るので書かない。2026-11-26) | サイトが割った値 (R2 に事前生成) |
| 分母がそれ以外 (従業者・事業所・日本人人口・別の統計) | `{ "type": "series", "metric": "<別の指標>" }` | その指標の公表値をそのまま出す。単位・桁・色・名前は配信の組み立てがその指標の定義から焼く。名前はその指標の `denominator` の文言で、型を持たない指標だけ `label` を書く (`[series-label]`。2026-11-26)。名前がサイトで割った選択肢と同じなら「・公表値」が付く |

- series の指標は有効のまま残し、転送の台帳 `data/site/url-history/ranking-redirects.json` に `{ from, to: <親>, norm: <その指標のキー> }` を足す。台帳にあるキーはランキングのページを持たない (KNOWN・サイトマップ・一覧から外れる)
- 男女・年齢・就業の有無などの内訳も同じ形にする。元の指標の `series` に `label` を付けて並べ、内訳ごとのページは作らない。合計の値が原典に無いときは代表の 1 件を元の指標にする。選択肢が 6 を超える指標は画面がプルダウンにする。元の指標がまだ公開されていない間は転送の台帳に書けない (転送先は公開中に限る) ので、公開の段で足す (2026-12-22)
- 同じ `groupKey`・同じ題の有効な指標が 2 件以上あるのに、親以外が転送の台帳に無いと `ranking-key-consistency.test.ts` が落とす。題の違う指標の `groupKey` (漁業の各指標など) は「関連する指標のまとまり」で、右レールの先頭に並ぶ
- 割り終えた値 (`denominator` を宣言した指標・単位が「人口10万対」など) に、人口・面積で割る選択肢を足さない。`ssds-rate-no-double-normalization.test.ts` が止める
- 人口で割っただけの公表値 (例: 人口10万人当たり) は series にしない。親の `per_population` と同じ見方なので、転送の `norm` を `per_population` にする

## UI 配置 (この型を前提にした描画)

- `title` → h1 (名前のみ)
- `subtitle` (定義の補足) と `note` (読み違いを防ぐ注意) → 「統計の定義」(開閉式の `RankingDefinitionCard`) の中。集計条件・定義・注意の順 (2026-11-26 オーナー決定。それまでは地図の下と本文の先頭に常に出していた)
- ページの並び: 見出し → 地図と表 → 上位・下位の 3 件 (推移があれば横に並べ、無ければ上位と下位を左右に並べる) → 本文
- `description` → 「統計の定義」カード (`RankingDefinitionCard`)
- 一覧表 (`category`/`survey`) のタイトルは注釈(※)を連結しない (`isCaveatNote` で除外)

`/ranking/[key]` は指標ハブであり、`description`（定義）、`note`（一般注釈）、出典、関連記事、
関連ランキングを集約する。Theme chart はこの内容を title 下へ複製せず `relatedRankingKeys` で接続する。
ThemeCatalog の `annotation` は系列断絶・母集団差など、その chart 固有の誤読防止条件だけに使う。

### 読者向けコピーは title と分ける

`title`は出典と照合できる正準名のまま維持する。カード・記事・SNSで使う平易な名前と問いは、
`packages/data-configs/src/prominence/derive-ranking-hook.ts`の決定規則から生成し、RankingItemへ
`readerLabel` / `hook`として焼き込む。`subtitle`や`seoTitle`へ読者向けコピーを混ぜない。

- `readerLabel`: 意味を変えない平易な名詞句（例: 「日曜大工をした人の割合」）
- `hook`: 読者への問い（例: 「日曜大工をした人が多い県は？」）
- 共通パターンは導出規則、個別の編集判断だけoverrideに置く。全metricへの手入力は禁止
- 「好き」「盛ん」など、観測していない嗜好・因果へ言い換えない
- CI/週次の`generate-ranking-prominence --audit`で長さ・記号・専門語残存を監査する

#### 平易化は「家族」単位で足す (1 件ずつ override しない)

同じ語形が 10 件以上あるなら override ではなく導出規則を足す。規則は
`deriveRankingReaderLabel` に 1 箇所だけ書き、**hook はその結果を主語に組む**ので
両方に効く (hook 側に別の言い換えを書かない)。現在の家族:

| 家族 | 変換 | 件数 (2026-09-07 実測) |
|---|---|---|
| `〜の行動者率` | `〜をした人の割合` | 80 |
| `〜消費支出額` | `〜への支出` | 502 |

平易化の効き具合は `--audit` の 1 行目 (規則で平易化 / 例外 / 正準名のまま) で測る。
**`正準名のまま` が多いこと自体は欠陥ではない** — 「総人口」「年間快晴日数」のように
正準名がそのまま読める指標が大半を占める。家族を足したときに `規則で平易化` が
増えることだけを見る。

専門語を `UNFRIENDLY_TERMS` (`resolve-ranking-hook.ts`) に足すときは、**同じ変更で
導出規則も足す**。語だけ足すと、規則が無い分がそのまま jargon として毎回報告される。

#### どの面がどれを使うか (SSOT は 1 つ、消費は各面)

| 面 | 表示・本文 | 正準名を使う場所 |
|---|---|---|
| `/ranking/<key>` | 索引・サイドバー・関連は `readerLabel`、ホーム注目カードは `hook` | 詳細ページの h1 (指標ハブの責務) |
| ブログ | 記事タイトルの種に `hook`、本文・図の alt・source-link に `readerLabel` | data JSON の `label`・SVG 内の見出し・出典の節 |
| テーマ | チャート見出しは `readerLabel`、カード/凡例は `shortLabel` (`theme-catalog-standards.md`) | — |
| note | タイトルに `hook`、本文・alt に `readerLabel` | description に「正式指標名は〜」と併記 |
| SNS (X/IG) | キャプション見出しに `hook` | 画像内の見出し (出典と照合できる形にする) |

**data JSON の `label` と画像内の見出しは正準名のまま**にする。前者はブログの
値照合 (`article-factual-check`) が指標の同定に使い、後者は図に出す出典との照合に使う。
ここを平易化すると、照合が静かに外れる。

暫定: 専用 `note` フィールド移行が完了するまで、UI は `classifyRankingSubtitle` /
`isCaveatNote` (`apps/web/src/features/ranking/utils/classify-subtitle.ts`) で subtitle 文面から
注釈を判定して振り分ける。**データ側に `note` を分離したらこのヒューリスティックは不要になる。**

## lint の重大度 (validate-metric-config.ts)

| レベル                               | 対象                                                                                                                                                                                                                                          | 挙動   |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **error** (CI/pre-commit をブロック) | 無効 category キー / title 年混入 (`title-year`) / title 注釈(※)混入 (`title-note`) / subtitle が注釈(※) (`subtitle-note`) / subtitle が title と冗長 (`subtitle-redundant`) / subtitle が調査方法の定型文「都道府県庁所在市の二人以上世帯の年間…」で始まる (`subtitle-survey-method`。調査方法は `note` へ) / unit 空・「‐」(`unit`) / 重複 title に区別子なし (`dup-title`) / seoTitle・seoDescription の数字の直後の「‐」(`seo-unit-dash`) / 換算単位の「‐/…」= 割合・指数への人口・面積換算 (`normalization-unit-dash`) | exit 1 |
| **warn** (表示のみ)                  | 現在は該当チェックなし (将来の段階的 cleanup 用に tier を温存)                                                                                                                                                                                | exit 0 |

> **2026-06 昇格済**: 旧 warn だった 5 系統 (title-year/title-note・subtitle-note/redundant・unit・dup-title) は Phase 3 のデータ是正で warn=0 を達成 → **error に昇格**。量産時の再混入を CI/pre-commit でブロックする。新規 cleanup を warn から始めたい場合のみ warn tier を再利用する。

`--strict` で warn も exit 1 (現在 warn は 0 件のため実質 no-op、将来用)。

## `years` は最新年だけに絞らない

`years: {from,to}` を「最新年 1 件」で登録し、e-Stat には実際にもっと古い年の実データが
あるのに反映し忘れる事故が **active metric 2,445 件中 755 件 (31%)** の規模で確認された
(ThemeCatalog の line-chart が単年指標を参照して推移を描けない、という形で 13 件が実際に発覚し、
全件 e-Stat 実測で複数年の実データが確認された。詳細: `.claude/todo/backlog.md`
`THEME-CHART-TEMPORAL-MISMATCH-01`)。

- **新規 metric 登録時**は `getMetaInfo` の `time` CLASS_OBJ (`/inspect-estat-meta`) だけでなく、
  対象の `cdCat01` 等を pin した **`getStatsData` で実際に値が non-null な年**を確認する
  (`time` 一覧は表全体の年であって、この指標が全年で値を持つとは限らない)。
- **既存 metric を触るとき**も、単年設定 (`years.from === years.to`) を見つけたら「本当に
  1 年しかないか」を疑い、ついでに確認する (触ったついでの是正。全件一括の棚卸しは別途)。
- 単年判定を回避するために存在しない年を書かない。確認できた年だけを列挙する。
- **既存の棚卸しと実在年の確認結果の正本は、e-Stat の実在年の台帳 `data/estat/availability/`** (表・取り出し条件ごとに、
  取り込みと同じ条件で年ごとの値のある県の数を数えたもの。下の「`years` は台帳から合わせる」)。テーマの提案文書・カード・memory へ
  年の一覧を写さず、台帳 (`tables/<statsDataId>.json`) と差分 (`diff.json`・`LATEST.md`) を引く。
  北海道 1 県をサンプルにした旧監査 (`audit-estat-year-coverage.ts`・`data/estat/year-coverage/`・`YEAR-COV-*` の自動起票) は
  2026-11-23 に廃止した。旧監査の要拡張候補 29 件は台帳ではどれも足す年が 0 件で、北海道だけに値のある年や取り込みと違う
  取得条件の年も数えていた (ESTAT-YEAR-AVAILABILITY-01)。

## `years` は台帳から合わせる (2026-10〜)

D1 時代に欠けた年が移行で `years` に固定され、取り込みが設定にない年を捨て続けていた
(有効な e-Stat 指標 2,221 件中 438 件に穴、26 件で新しい年を捨てていた。`.claude/todo/backlog.md`
ESTAT-YEAR-AVAILABILITY-01)。原因は `years` 1 つに「e-Stat にある年 (事実)」と「見せないと決めた年 (判断)」が
混ざっていたことなので、事実は台帳、判断は `yearExclusions` に分けた。

- **台帳**: `npm run build:estat-availability --workspace=@stats47/data-configs` が e-Stat の表・取り出し条件ごとに
  「年ごとの値のある県の数」を `data/estat/availability/tables/<statsDataId>.json` に残す。取得と県の判定は
  取り込み (`page-data-batch.ts`) と同じ経路。差分は `data/estat/availability/LATEST.md`。
- **同期**: `npm run sync:estat-years --workspace=@stats47/data-configs` が規則 `resolveLedgerYears`
  (`src/estat-availability.ts`) で `years` を合わせる。全県の値がある年は `yearExclusions` に無ければ足す。
  一部の県だけの年は足しも外しもしない (人が決める)。1 県も値が無い年は `--remove-missing` のときだけ外す。
- **利用できる年は全て使う** (2026-10-30 オーナー決定)。外してよいのは理由の種類 `kind`
  (`series-break` 系列の断絶 / `definition-change` 定義・基準の変更 / `value-error` 公表値の誤り / `cadence-alignment` 間隔をそろえる)
  があるときだけ。**外したい年は `years` から消さず `yearExclusions` に `kind` と理由を書く** (消しても次の同期で戻る)。
  理由は読み手が年を戻すかを判断できる文にする (例: 「2015 年基準への切り替え前の旧系列。別 key で配信」)。
  「まだ判断していない」「念のため」は理由にならない。2026-10 の移行で当時の `years` から引き継いだ未判断の除外が
  421 指標・延べ 3,563 年を隠しており (テーマの数値タイルに 2 年の直線が並んで発覚)、2026-10-30 に全件外して年を戻した。
- **過去の年を足す前に台帳を引く** (2027-01-01〜): 別の表の値・主な産地だけの年・定義違いなど、足さないと決めた年と理由、
  作らない題材、表が見つからない年、取り違えやすい表、未判断の候補は `data/estat/year-decisions/decisions.json` にある
  (候補の一覧は `npm run estat:year-decisions:check -- --pending`)。値の照合だけで足すと、以前に外した年を戻してしまう。
  新しく外した年は `yearExclusions` (読者に断絶を示す年) かこの台帳のどちらか片方に書く。戻した年は PR CI が止める。
- **検査**: PR CI (`Metric Years Gate`) が `sync:estat-years -- --check` で、台帳にある全県の年の入れ忘れと、
  除外した年の残りと、`kind` の無い・判断していない除外を止める (`yearExclusionProblems`)。`kind` は型でも必須。週次レビューの `npm run weekly:audits` (estat-year-coverage) が台帳を取り直して新しい年を足し、
  R2 の値は毎月の `data-refresh.yml` で増える。
- 台帳が無い・取得に失敗した・行が切れた・重複行がある条件の metric と `years: "all"` は同期の対象外。
- **市区町村の値も台帳に載る** (行に `level: "city"`、現行の市区町村マスタにあるコードだけを数える)。
  県の値を持つ metric の years は県の値で決め、市区町村は LATEST.md の「市区町村」節で報告だけする (合併でコードが変わり、
  古い年ほど数が減るので「全市区町村の年」が定まらない)。
- **県の値を持たない市区町村だけの metric** (財政指標など) は県の台帳が無いので、市区町村の台帳から
  `resolveCityLedgerYears` で新しい年だけを足す: 設定の最新年より新しく、値のある市区町村が設定の最新年の
  `CITY_LEDGER_MIN_COVERAGE` (9 割) 以上ある年。古い年は足さず、外しもしない (2026-10-28。それまでは対象外で、
  財政力指数など 8 件が e-Stat より 1 年遅れていた。同日に 8 件を取り込み、本番で新しい年になったことを確かめた)。
- 台帳を取り直すと、控えの無い表と更新日が変わった表のメタ情報 (`data/estat/meta/<statsDataId>.json`、
  分類コードの全項目) も `fetch-estat-meta.mjs --full` で取り直す。

## 量産時の必須手順 (agent / skill)

新規 metric を作成・編集したら **必ず実行**:

```bash
npm run validate:years  --workspace=@stats47/data-configs   # 年の 4 桁正規化
npm run validate:config --workspace=@stats47/data-configs   # 構造規約 (category 等)
# e-Stat の metric は、表を台帳に載せて years を実在年に合わせる (やらなければ週次の同期が足す)
npm run build:estat-availability --workspace=@stats47/data-configs -- --table <statsDataId>
npm run sync:estat-years --workspace=@stats47/data-configs
```

警告 (warn) を新たに増やさない。注釈は `note` に、年は `years` に、区別は `subtitle` に置く。

### ランキングの題と説明文は値から作る (2026-11-23 オーナー承認)

`seoTitle` / `seoDescription` は書かない。書かなければ、項目の組み立て (`buildRankingItemFromMetric`) が最新年の観測値から
「{名前}ランキング都道府県【{年}】｜1位{県}（{値}）」の形で作る (`packages/ranking/src/utils/ranking-seo-text.ts`)。
定義に年や順位の値を手で書くと、新しい年を取り込んでも題が古い年のまま残るので、`validate:config` の `seo-hand-written-fact` が止める。
対象の範囲の断りは `seoNote` (説明文の後ろに付ける 1 文・年と値は書かない) に書く。年と値を含まない言い回しの上書き
(家計調査の「県庁所在市の二人以上世帯」など) だけは `seoTitle` に残してよい。

### 取り込みの確かめと反映 (2026-11-23 オーナー判断・2026-12-21 に 1 回のリリースで公開する形へ)

指標の定義 (`data/metrics/<key>.ts`) を変えたら、次の 5 段で本番の値と公開の一覧まで届ける。人が CI を起動する工程は無い。
**新しい指標は、定義を含む 1 回の develop→main のリリースで `/ranking/<key>` が 200 になり sitemap に載る** (段 3 と 4 がリリースの前に終わるため)。

| 段 | いつ | コマンド・仕組み | 何を確かめるか |
|---|---|---|---|
| 1. 生成物 | commit の前 | `npm run metrics:regen-derived` → `npm run preflight:pr` | 指標から作る生成物 (schema・索引・出典の辞書・調査の分類・掲載価値など) の作り直しと古さ |
| 2. 取り込みの確かめ | push の前 | `npm run data:check` (`-- --metric a,b` で指定) | e-Stat から実際に取り、0 件・重複・打ち切り・県の欠け・公開中の値からの後退を見る。R2 には書かない |
| 3. リリース前の取り込み | develop に入ったあと | `ingest-new-metrics.yml` (develop の `data/metrics/*.ts` の push で動く) | develop と main の差分の指標のうち、**R2 にまだ観測値の無い新しい指標**だけを、1500 件ずつ `data-refresh.yml` (develop のコード・`snapshot_scope=ranking`・`source_ref=develop`) で取り込む |
| 4. 公開の一覧 | 3 か 5 の data-refresh が成功したあと | `data-refresh.yml` の job `sync-ranking-keys` (`sync-ranking-keys.yml`) | R2 の item.json から既知キー・sitemap とその lastmod・掲載の重み・展開のキュー・ページの索引・指標の逆引きを作り直し、develop に記録する。次のリリースで新しい指標が 410 から 200 になる |
| 5. 反映 | main に入ったあと | `deploy-workers.yml` の job `ingest-changed-metrics` | その差分で変えた指標のうち、R2 の値の記録 (`meta.recipe.configHash`) が今の設定と違うものだけを main のコードで `data-refresh.yml` に渡す。段 3 で入れた指標は記録が同じなので渡らない |

- **1 回のリリースで出す手順**: 定義を develop に push したら、`gh run list --workflow ingest-new-metrics.yml --branch develop --limit 1` が success で終わり、
  develop に `chore(keys): sync known ranking / sitemap / tag keys from R2` の記録が入ったのを見てから develop→main の PR を開く。
  PR を先に開くと段 4 の記録は退避の PR (`chore/ranking-keys-deferred`) に入り、そのリリースには載らない (先頭を奪わないため。下の段 4 の注記)。
- **段 3 が develop のコードで本番 R2 に書くのは、新しい指標の都道府県ランキングだけ。** 判定は `packages/ops/src/ci/ingest-new-metrics.mjs`
  (有効・都道府県の値を持つ・退役でない・e-Stat か家計調査から取る・R2 に観測値が無い)。`data-refresh.yml` は `source_ref=develop` のとき
  同じ判定 (`assert-new`) を取得の前に通し、範囲は `ranking` だけを受け付け、R2 の正本 (`app/stats`・`app/japan`) の上書きを
  `R2_AUTHORITATIVE_GUARD=enforce` と上書きを許す印の除外で止める。値のある指標を develop のコードで取り直すことはしない (段 5 が main のコードで扱う)。
- 段 3 は 1 本ずつ起動して終わりを待つ。起動の前に r2-write を使う workflow の待ち (pending) の run が無くなるのを待ち (待っているデプロイ等を取り消さないため)、
  取り消された束は起動し直し、失敗した束は半分に割って起動し直す。取り込めなかった指標は item.json が無いので一覧に入らず 410 のまま (値の無いページは出ない)。
  終わらなかった指標があれば Issue (`ingest-new-metrics-alert`) を立てる。`workflow_dispatch` で起動し直すと、値の無い指標だけを続きから回す。
- 段 3 の data-refresh は develop の registry から全件の索引 (`app/ranking-items/all.json`) を作る。本番の一覧の読み手は配信中のコードの既知キーで絞るので
  (`read-ranking-items-snapshot.ts` の `enumerateRankingItemKeys`)、リリース前に新しい指標が本番の一覧に出ることはない。リリースのデプロイが main の registry から作り直す。
  ほかの all.json の読み手まで網羅して確かめたわけではない。
- **AI 解説は 1 回のリリースに含めない。** 解説の無いページも 200 を返し、解説は公開の後に `run-claude-batch.sh` で作る (`ranking-publisher.md` の 3.5。
  Claude を CI で無人実行しない規律があり、生成と審査に 1 件あたり数分かかるため)。
- デプロイの工程 (`deploy-workers.yml`) は変えていない。反映の後にアプリの公開が止まる場合の窓 (`branch-workflow.md`) は広がらない。
- 3・5 の失敗は data-refresh が Issue (`data-refresh-alert`) を立てる (機械の起動の actor は `github-actions[bot]`)。人が手で起動した data-refresh では立てない。
  4 の失敗も機械が起動した run なら同じラベルで Issue を立てる (`sync-ranking-keys.yml` の最後の段)。
- 4 は snapshot の範囲が `all` か `ranking` のときだけ走る (`municipality` は都道府県の item.json を書かない)。工程の定義は `sync-ranking-keys.yml` だけにあり、`sync-snapshots.yml` も同じものを呼ぶ。キーが減ったときは develop に書かず main 宛ての PR にし、develop→main の release PR が開いているときは先頭を奪わないよう develop 宛ての PR (`chore/ranking-keys-deferred`) に退避する。退避の PR は後の実行が develop へ直接記録したときに自動で閉じるが、それまでは人がマージする。
- 5 は表の更新だけの指標と、記録が今の設定と同じ指標を取り込まない。全範囲の定期の更新は 2026-11-05 から止めている (カード DATA-REFRESH-SCHEDULE-RESUME-01)。
- 対象の決め方は `packages/ops/src/ci/plan-metric-ingest.mjs` (直下の 1 ファイルを 1 指標として扱い、`policy/` などの下の階層と消したファイルは外す)。
- 背景: 手で起動する data-refresh は main のコードで走るので、設定を変えた指標はリリースの後に人が起動する必要があった。2026-11-23 に医療施設の 6 指標へ補助の出典を足したときも、取り込みはリリースの後の手作業として残った。出典の辞書の作り直し忘れは 11-12・11-23 の 2 回、PR の CI で初めて分かった。新しい指標は、定義のリリース → 取り込み → 一覧の作り直し → もう 1 回のリリースの 2 回のデプロイを要した (2026-12-20 の 188 件・12-21 の 184 件)。
- **未確認 (実 CI)**: 段 3 は 2026-12-21 時点で一度も本番で動いていない。最初の新しい指標の定義を develop に入れたときに、run の結論・R2 の値・develop の記録・リリース後の 200 を実測する。

## SSDS の `yearFormat` は出典の期間から決める (2026-11-14)

社会・人口統計体系 (SSDS) の表は時間軸の表示がどれも「◯年度」だが、中身は国勢調査 (10月1日)・犯罪統計 (暦年計)・
家計調査 (暦年平均) のように暦年の項目が多い。生成器が全指標に `yearFormat: "fiscal"` を固定で書いていて
「2020年度」と表示されていたので (2026-10-21 に 410 指標を是正)、区切りは e-Stat の定義から決める。

- 根拠は「統計項目の定義」の「時点又は期間」と「指標計算式」の基礎項目。控えは
  `data/estat/ssds-year-format/definitions.json` (`npm run estat:ssds-year-format:build` で取り直す)。
- 判定は `packages/ops/src/estat/ssds-year-format.mjs`。年度の項目 (年度計・年度間・3月31日 など) を 1 つでも含めば
  fiscal、すべて暦年の項目 (暦年計・暦年平均・12月31日・10月1日、または年で呼ぶ調査) なら calendar、それ以外は決めない。
- `gen-ssds-configs.mjs` はこの判定で `yearFormat` を書き、決まらない spec は書かずに止まる。
- `npm run estat:ssds-year-format:check` (preflight・PR の CI) が全 SSDS 指標を突き合わせ、食い違いを error にする。
  根拠は `npx tsx .claude/scripts/estat/check-ssds-year-format.ts --explain <key>`。
- 人の判断は `data/estat/ssds-year-format/decisions.json`: 期間で決まらない調査の年の呼び方 (`surveyNaming`。一次資料で
  確かめたものだけ)・定義ページの誤りの上書き (`itemOverrides`)・市区町村の指標のうち、同じ符号の都道府県の指標と
  同じ定義だと項目名で確かめた符号 (`cityIndicators`。指標計算式のページは都道府県の指標のものなので、確かめた符号にだけ
  当てはめる)・判定できない指標の一覧 (`undetermined`。縮小専用で、件数の上限 `UNDETERMINED_CEILING` は一覧の件数と同じにする)。
  判定できない指標を、年度か暦年のどちらかへ一括で倒さない。

## 分類軸は必ず 1 系列に絞る（形状ゲート）

**e-Stat の統計表は多次元クロス集計なので、config で軸を絞りきらないと同じ県が複数行になる。**
`page-data-batch.ts` は重複を落とさず `assignRanks` が通し番号を振るため、
「1 位 74.5%」のような**別系列の値**がそのまま配信される。

2026-07-30 の全件走査で active 2,179 件のうち **209 件**がこの状態だった
(重複行 176 / 単位と値の矛盾 27 / 県の欠落 24)。実害の例:
`/ranking/sports-participation-rate-swimming` は `cat03`(スポーツの種類 24 件) 未指定で
24 種目すべてを取得し、水泳ではない種目の 74.5% を 1 位として表示していた (正しくは 8.6%)。

### 絞るべき軸

| config                 | e-Stat の軸    | 絞り忘れたときの症状                              |
| ---------------------- | -------------- | ------------------------------------------------- |
| `cdCat01` 〜 `cdCat04` | cat01-cat05    | 同じ県が「軸のコード数」倍に増える                |
| `cdTab`                | tab (表章項目) | 同上。実数と率が同居する表で特に危険              |
| `timeScope: "annual"`  | time           | 年計 + 四半期 + 月次が 4 桁年に潰れて 17 倍になる |

**e-Stat は 4 軸目以降を持つ表が普通にある** (`smartphone-usage-students` は cat01-cat05 の 5 軸)。
`cdCat01`/`cdCat02` だけ指定して安心しない。

### 機械的な検査 (3 層)

| 層         | 実装                                                                       | 発火                                      |
| ---------- | -------------------------------------------------------------------------- | ----------------------------------------- |
| 取り込み時 | `page-data-batch.ts` の `gateShape` (error なら**書かずに既存 R2 を温存**) | `data-refresh.yml`                        |
| 事後監査   | `audit-ranking-data-integrity.ts` の検査 (j)                               | 週次レビューの `npm run weekly:audits` (ranking-integrity) |
| 棚卸し     | `scan-stats-shape.ts` (R2 走査 + allowlist 生成 + 進捗計測)                | 手動                                      |

判定はすべて `packages/data-configs/src/shape-gate.ts` の**同じ純関数**。
両端で同一定義にすることで「書き込み時に通ったものが監査で落ちる」食い違いを防ぐ。

**器の形** (行の数・県の数・単位との整合):

- `duplicate-area-year` 同一 (県, 年) が 2 行以上 → **error**
- `raw-truncated` `RESULT_INF.TOTAL_NUMBER > TO_NUMBER` → **error**
- `percent-out-of-range` unit が `%` で最大値 > 1000 → **error** (100-1000 は warn)
- `area-coverage` 47 県未満 → **warn**。以前 47 だった年が減ったときだけ error

**値の分布** (★2026-08-04 追加。器の形が完璧でも中身が壊れている場合を捕まえる):

- `constant-value` ある年の全県が同じ値 → **最新年なら error** / 過去年のみなら warn
- `zero-heavy` 最新年のゼロ率 ≥ 90% → **warn**
- `negative-count` 個数を数える unit (`COUNT_UNITS`) に負値 → **warn**

### 値の分布を見る理由

`bowling-alley-public` (公共ボウリング場数) は 47 行 1 系列で**器の形は完璧なまま、全 47 県の値が 0**
だった。順位が存在しないので ranking として成立しないが、取り込み・週次監査・走査のどれも素通りし、
AI コンテンツ生成 (FAQ 5 問 + 県別解説 47 件) まで進んで公開された。`summarizeShape` は
valueMin/valueMax を既に計算していて `min === max` は 1 行で判定できたのに、誰も見ていなかった。

**判定は年ごとに行う。** bowling-alley-public は全年通算だと distinct=2 (2008-18 に値 1 の県が数件ある)
で、**グローバル min/max 比較ではすり抜ける**。最新年だけを error にするのは、過去年の欠陥は既に
配信済みで書き込みを止めても直らないが、最新年なら次の取り込みで直せるから。
値が 1 件しか無い年は判定しない (比べる相手がいないので「全部同じ」が自明に成立するだけ)。

**閾値は実測から決めた** (active 2,176 件の全走査):

| 検査                | 該当                                               | 判断       |
| ------------------- | -------------------------------------------------- | ---------- |
| latest 年の全県同値 | 3 件 = 既知の欠陥と完全一致・誤検知 0              | error      |
| ゼロ率 ≥90%         | 2 件 (46/47・41/44 でどちらも要調査)               | warn       |
| ゼロ率 50-90%       | 16 件 — 地熱発電所・原発・植物園など**正当が優勢** | 検知しない |
| 個数 unit の負値    | 1 件 (既知の壊れ)                                  | warn       |

ゼロ率 50-90% を弾かないのは「原発がある県は数県だけ」のような正当なデータが多数派だから
(誤検知を出すゲートは運用で無効化される)。負値も ％/‰/℃/円/人 は増減率・収支・気温で正当に
ありうるので `COUNT_UNITS` (店/施設/件/か所/館/校/園/台/隻/戸/棟…) に限る。

**allowlist のラチェットは形状側と別枠** (`MAX_KNOWN_BROKEN_VALUE`)。同じ枠にすると
「既存を是正して空いた枠に新しい壊れ方を入れる」ができてしまう。常に warn の 2 種
(`WARN_ONLY_CHECKS`) は何も fail させないので allowlist に載せない (`area-coverage` と同じ理由)。

### 検証済みプロファイル方式 (二層 SSOT)

上の閾値は「確実に壊れている」ものだけを拾うので、**判断が割れる帯を捨てていた**
(ゼロ率 50-90% の 16 件など)。そこを埋めるのがこの方式で、**広く疑い、agent が中身を
確かめたものだけ通す**。

**機械だけでは分離できないことを実測で確認している。** 「経年でゼロ率が急増したものだけ拾えば
agent 検証なしで壊れだけ取れる」を試して失敗した — 壊れているものほどずっと壊れているので
変化が出ず (bowling-alley-public の前年比 +0.02)、年が 1 つしかなく比較不能なものが 8 件あり、
その中に確定バグ (gini) が入っていた。分離に必要な情報は**指標が何を数えているかという意味の側**
にしかない。

| SSOT                         | 意味                     | 形                          | ラチェット               |
| ---------------------------- | ------------------------ | --------------------------- | ------------------------ |
| `data/metrics/quality/shape-exceptions.ts`  | **壊れ**を期限つきで許可 | 生成物 (`--emit-allowlist`) | 件数の**縮小**専用       |
| `data/metrics/quality/verified-value-profiles.ts` | **正当**と検証済み       | agent が根拠つきで手書き    | 未検証件数の**縮小**専用 |

疑い (`value-verification.ts`・監査層専用・取り込みは止めない):

- `zero-suspicion` 最新年ゼロ率 ≥ **0.3** / `thin-suspicion` 最新年 < **40 行** /
  `negative-suspicion` 負値あり (**unit を問わない**)
- 判定 4 状態: `clean` / `verified` / `unverified` / **`profile-violated`**

**検証は boolean でなく「予測」で書く。** `verified: true` だと中身を見ずに一括承認でき、
緑の板と実際の検証が区別できない。`zeroShareMax: 0.9` のような予測なら中身を見ないと数字が
書けず、以後ずっと機械が照合し、データが変われば `profile-violated` で自動的に戻ってくる
(`observedSeverity` の悪化検知と同じ発想)。台帳 lint が evidence・出典 URL・検証日・
予測の存在・定型文の使い回し (同一 evidence 6 件以上) を強制する。

**未検証はラチェット**で管理する (`data/ranking/integrity-audit.json` の
`valueVerification`)。76 件が一斉に赤くなるゲートは無視されるので、baseline に固定して
**増えたときだけ失敗**。`profile-violated` は即失敗 (検証が古くなった証拠)。

初回キャンペーン (2026-08-05・active 2,173 件): 疑い 76 → **検証済み 63 / 未検証 10**。
残 10 件は根拠を得られなかった分で、**0 を偽装せず baseline に残している**。
運用は skill `/verify-value-distribution` (owner: data-ingester / 調査は estat-researcher)。

**coverage を既定 warn にしているのは誤検知を避けるため。** `port-cargo-total` の欠落 8 県は
内陸 8 県と完全一致しており、素朴な「47 県必須」は `port-*` / `fishery-*` 系 15 件を誤検知する。
誤検知を出すゲートは運用で無効化されるので、確実に欠陥と言えるものだけを error にする。

### 「config は直ったのに配信が古い」を検出する

上の 3 層はどれも **「いま R2 にあるデータが壊れている」** しか言わない。config を是正しても
**再取り込みが走らなければ配信は古いまま**で、その状態を指す仕組みが無かった。

実例: `convenience-store-count-commercial` は 2026-07-30 の commit `aa5f7c37` で config を是正し、
e-Stat を実際に叩いて 47県×1行になることまで確認済みだった。にもかかわらず R2 は
**94 行 (重複 47 県・値域 -1.7〜7233)** のままで、負の値は店舗数ではなく増減率の系列だった。
allowlist の `until: 2026-12-31` まで誰も催促せず、`MAX_KNOWN_BROKEN` のラチェットも
「増やさない」だけで減らす圧力が無い。

検査 (k) (レシピ整合) が同じ乖離を狙う設計だが、**レシピ導入 (2026-07-30) 以前の payload は
`meta.recipe` を持たず `unbaked` (違反ではなく残数) に落ちるため発火しない**。全面再生成が
終わるまでこの空白が残る。

`packages/data-configs/scripts/audit-reingest-queue.ts` が recipe に依存せず、
**git の config 更新日** と **R2 の `meta.generatedAt`** の前後だけで判定する:

| verdict               | 意味                                            | 直し方                                         |
| --------------------- | ----------------------------------------------- | ---------------------------------------------- |
| `stale-delivery`      | config の方が新しい = 再取り込みで直る          | `page-data-batch.ts --metric <key>`            |
| `config-insufficient` | データの方が新しい = 是正後に取り込んでもこの形 | `diagnose-unpinned-axes.ts --fetch` で軸を診断 |
| `unknown`             | どちらかの日付が取れず判定不能                  | —                                              |

同時刻は `config-insufficient` に倒す。「直したのに古い」と誤報して無駄な再取り込みを促すより、
「まだ壊れている」と報告して調査を促す方が安全なため。

**対象は allowlist の `known-broken` に限る。全 metric に広げてはいけない** — 一度 2,295 件全部で
実測したら **2,063 件 (90%)** が stale-delivery になった。一括コミットが全 config ファイルに触れるため、
git の更新日では「クエリが変わった」と「ただ触った (整形・registry 再生成)」を区別できない。
90% が該当するキューは優先度を示さない。この区別は本来 `configHash` の仕事で、検査(k) が担う
(全面再生成後に有効になる)。壊れていると分かっている集団の中でだけ、config への編集は
ほぼ確実に是正なので日付が意味を持つ。

初回実測 (2026-07-31): known-broken 14 件のうち **stale-delivery 2 / config-insufficient 12**。
後者は率系で、`aa5f7c37` 自身が「率系 4 は単一セルでは取れず calculation の設計が要る」と
書いている残件と一致する。

週次レビューの `npm run weekly:audits` (ranking-integrity) に **縮小専用ラチェット**で配線済み
(`--ratchet`: 前回より増えたときだけ失敗する)。0 件でなければ失敗にすると恒久的に赤くなり
無視されるため、増加を止めて減る方へ向ける。state は `data/data-quality/{reingest-queue.json,LATEST.md}`。

### 既知の壊れは期限つきで登録する

`data/metrics/quality/shape-exceptions.ts` は
`scan-stats-shape.ts --emit-allowlist` の**生成物**。手で書かない。腐敗防止は 3 点:
`until` 必須 / `observedSeverity` より悪化したら降格しない / `MAX_KNOWN_BROKEN` ラチェット
(是正のたびに定数を下げる。上げる変更は原則しない)。

### 是正は診断スクリプトから始める

```bash
npx tsx packages/data-configs/scripts/diagnose-unpinned-axes.ts --fetch
```

getMetaInfo から未指定軸を列挙し、title と軸コード名の一致で pin 候補を提案する。
**「総数を pin する」を既定にしてはならない** — 「美術鑑賞の行動者率」に総数を当てると
全趣味の合計が配信され、形状ゲートは 47 行 1 系列なので**通ってしまう**。
判定ロジックの正典は `packages/data-configs/src/axis-match.ts` (回帰テストつき)。

## 取得レシピ (MetricRecipe) — 出典だけでは値は決まらない（2026-07-30）

配信データの正しさは `statsDataId` だけでは決まらない。**軸 pin (cdCat01-05)・tab 選択・
線形結合・軸合算・率・時間粒度・地域軸**が揃って初めて決まる。この一式を「レシピ」と呼び、
`packages/data-configs/src/recipe.ts` の **`buildRecipe(config)` が唯一の生成元**とする。

### 宣言演算 (これがあると単発クエリでは再現できない)

| フィールド            | 用途                                                     | 例                                      |
| --------------------- | -------------------------------------------------------- | --------------------------------------- |
| `tabCombination`      | 複数 tab の線形結合                                      | 年収 = 月額 tab08 × 12 + 賞与 tab12 × 1 |
| `axisSum`             | 軸メンバーの合算 (総数コードが無い / 一部県にしか出ない) | 港湾の輸送形態                          |
| `axisRatio`           | 部分 / 部分の合計 × 100                                  | 非正規率 = 322 / (321+322)              |
| `timeScope: "annual"` | 年計のみ採用 (月次・四半期を持つ表)                      | 商業動態統計                            |
| `areaAxis`            | 都道府県が area 軸ではなく cat 軸にある表                | 患者調査 (cat03 に 1〜48)               |
| (kakei-chousa)        | 県庁所在市 → 都道府県の写像                              | 家計調査 694 件すべて                   |

### 両端で同一定義 (手選びコピーを作らない)

```
buildRecipe(config)  ←─ page-data-batch (値を書く)   → app/stats/<key>/values.json の meta.recipe
                     ←─ builder (item を組む)         → app/ranking/<key>/item.json の sourceConfig.recipe
                     ←─ 監査 (検査 k)                 → configHash を突き合わせて stale を検知
```

`configHash` は **クエリと変換だけ**の指紋。`years` や `title` は含めない
(年を伸ばしただけで全件不整合になるのを避ける。カバレッジは shape-gate が別に見る)。

### item.json `sourceConfig` の形 (丸ごと spread しない)

```jsonc
{
  "estatParams": { "statsDataId": "...", "cdCat01": "...", "cdCat03": "..." },  // これだけ spread してよい
  "recipe":      { "kind": "estat", "ops": {...}, "derived": true, "configHash": "..." },
  "derived":     true,           // true なら e-Stat を叩かず正典 values.json を読む
  "statsDataId": "...",          // 後方互換 (survey-bucketing の SSDS 判定)
  "source":      { "name": "...", "url": "..." }
}
```

オンデマンド取得は必ず `resolveEstatParams()` / `isDerivedSource()`
(`packages/ranking/src/utils/source-config.ts`) を通す。`sourceConfig` を丸ごと spread すると
cdCat03 以降が落ちて多系列が混入し、`source`/`note` が param に混ざる。

### 禁止

| NG                                                  | OK                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------- |
| `sourceConfig` を丸ごと e-Stat に spread            | `resolveEstatParams()` の返り値だけ                                       |
| derived metric を e-Stat 単発クエリで再取得         | 正典 `app/stats/<key>/values.json` を読む                                 |
| `calculation.formula` に自由文字列で計算式を書く    | `tabCombination` / `axisRatio` / `axisSum` で宣言する (実行される)        |
| 取り込み時に計算する metric に `isCalculated: true` | `false`。`isCalculated` は **他 metric を参照して実行時計算する**ものだけ |

`isCalculated: true` は `calculation.type` (`ratio`/`per_capita`/`subtraction`) と
分子・分母キーがそろって初めて機能する。型だけ立てても
`calculate-ranking-values.ts` の `if (!calculation.type) return []` で**必ず空になる**。

## 計算型 metric (`fetcherKey:"calculated"`) — 生成工程と期間の宣言

分子・分母から計算して作る metric。現在 3 件 (`disposable-income-after-rent` /
`real-disposable-income` / `engel-coefficient`)。

粒度は `config.entities` が決める。`entities` に `prefecture` があれば `values.json`、`city` があれば `cities.json` を、
分子・分母の同じ粒度の観測値から作る (市区町村だけの計算型は `manufacturing-shipment-amount-per-establishment-city`、
2026-11-30 MUNI-SIZE-RANKING-01)。年は分子・分母の両方に行がある年だけで、年をずらして割らない。検査 (m) は都道府県の値を持つ指標だけを見る。

### 生成は sync-snapshots の `calculated-stats` task が行う

**2026-08-05 まで、計算結果を `app/stats/<key>/values.json` に書く工程はどこにも無かった。**
`page-data-batch` は `kind:"external"` を skip し、`generate-ranking-values` は app/stats を
app/ranking へ射影するだけ。`calculateRankingValues` はランタイム用で R2 に書かない。結果、
配信値は単発スクリプトの産物で分子・分母の更新に追従せず、同じ扱いの 3 件が 1 年 / 1 年 /
18 年とバラバラだった。

| 層                                    | 実装                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| 導出の純関数 (generator と監査が共有) | `packages/ranking/src/scripts/lib/calculated-stats-core.ts`                        |
| 期間換算・丸めの resolver             | `packages/ranking/src/utils/period-align.ts`                                       |
| CLI                                   | `packages/ranking/src/scripts/generate-calculated-stats.ts`                        |
| task 配線                             | `run.sh` の TASKS。**`ranking-items` と `ranking-values` の前** (producer が先。後ろだと item.latestYear が 1 回分遅れる) |
| 監査                                  | `audit-ranking-data-integrity.ts` の検査 (m)                                       |

行の形・rank 規則 (value 降順・同値同順位・null は rank:null)・ソート順は
`page-data-batch` と揃える。**0 行・依存欠落・非有限値は書かずに exit 1** (空で R2 の既存
データを上書きしない)。

### 期間 (`periodAlign`) は宣言しないと機械では分からない

金額の単位が同じ「円」でも、**月額と年額は足し引きできない**。
`disposable-income-after-rent` は月額の可処分所得から**年額**の民営家賃を引いており、
控除額が 12 倍過大だった (1 位が山形→東京に入れ替わり 46/47 県の順位が動く規模)。

e-Stat のメタは期間を明示しない (`@unit` は両方「円」、`TABLE_INF` にも記載なし)。
桁で判定するしかない — 可処分所得 2024 全国 522,569 円は月額、同じ家計調査年次表の消費支出
2024 全国 3,602,915 円は年額。**したがって config の宣言が唯一の情報源**で、
`MONEY-UNIT-SCALE-01` が扱う 10^k のスケール軸では原理的に拾えない。

```ts
periodAlign: { numerator: "monthly", denominator: "annual", result: "monthly" }
```

換算は `result` 基準 (月額の結果に年額の項が来たら ÷12)。比では約分されるので
`type:"subtraction"` のみ必須 (lint `[calc-period]` が error)。

### `scaleFactor` と丸め桁も宣言する

率を % にする ×100 は `calculation.scaleFactor: 100`。丸めは `display.decimalPlaces`
(lint `[calc-display]` が必須化)。どちらも**配信値そのものを変える**ので既定に頼らない。
丸めは half-up (`Math.round`)。既存 `round1` と同方式で、engel の公開済み 846 行を
全行一致で再現できることを実測済み。

### 宣言はレシピに乗る = 監査が自動追従する

`buildOps` が `fetcherKey:"calculated"` のとき `ops.calc`
(type / 分子 / 分母 / periodAlign / scaleFactor / decimalPlaces) を焼く。したがって
**宣言を変えると configHash が変わり、検査 (k) が「R2 が stale」と検出する**。
検査 (m) は別軸で「分子・分母から作れるはずの年を作れているか」を見る (期待年は
generator と同じ `expectedCalculatedYears` で導出するので、監査が赤なら generator を
回せば必ず解消する)。

| NG                                           | OK                                                        |
| -------------------------------------------- | --------------------------------------------------------- |
| 単発スクリプトで app/stats を手動生成する    | `calculated-stats` task で再生成                          |
| subtraction で `periodAlign` を省く          | 必ず宣言 (lint が error)                                  |
| ×100 を生成器にハードコードする              | `scaleFactor: 100` を config に宣言                       |
| 計算型でない metric にも `ops.calc` を広げる | calculated fetcher のみ (2,000 件超の一斉 drift を避ける) |

## isActive:true ≠ 本番公開（多段依存）

`MetricConfig.isActive` を `true` にしただけでは ranking は **本番公開されない**。本番アプリは R2 snapshot と
派生リスト（`KNOWN_RANKING_KEYS` / `SITEMAP_RANKING_KEYS` / R2 `app/ranking-items/all.json`）
と整合して初めて 200 を返す。**ranking の middleware は、転送の台帳にあるキーを 301、`GONE_RANKING_KEYS` にあるキーと
`KNOWN_RANKING_KEYS` に無いキーを 410 にする** (`apps/web/src/middleware.ts` の `/ranking/` の分岐。page の `notFound()` へ委譲すると
OpenNext で 200 の soft-404 が固着しうるため。2026-11-25 にこの節の「未登録は 404」という古い記述を直した)。
いずれにせよ **200 にはならない**ので、`GONE_RANKING_KEYS` から外すだけでなく下記を整合させる必要がある。

公開には config(isActive) を起点に以下を整合再生成する（依存順・詳細手順は memory
`project_ranking_publish_pipeline_gap` / `.claude/todo/backlog.md`「122 metric の本番公開」）:

1. R2 `app/ranking-items/all.json` + `app/ranking/<key>/item.json` 再生成（`packages/ranking/src/scripts/generate-ranking-items.ts`。CI: `sync-snapshots.yml` の `ranking-items` task で配線済み）
2. R2 `app/ranking/<key>/values.json` 再生成（`packages/ranking/src/scripts/generate-ranking-values.ts`。正典 `app/stats/<metric>/values.json` から配信用に決定的変換。CI: `sync-snapshots.yml` の `ranking-values` task、**必ず ranking-items の後**に実行する。実描画値・OGP・blog がこれを読むため、未生成だと stale 配信 or 空ページになる。2026-07-27 の復旧以降は `audit-ranking-data-integrity.ts` と週次workflowで欠落を検査する）
3. `KNOWN_RANKING_KEYS` 再生成（`apps/web/scripts/generate-known-ranking-keys.ts`）
4. `SITEMAP_RANKING_KEYS` 再生成（`.claude/scripts/gsc/build-sitemap-ranking-keys.cjs`。`INDEXABLE_RANKING_KEYS` は 2026-04 の凍結した一覧で生成器が無く、足す必要も無い）
5. 再デプロイ → CDN purge（GONE の 410 は 7 日エッジキャッシュ。未登録キーの 404 は ISR）
6. **本番 URL を Googlebot UA で実測**し 200 を確認（`/deploy` Step 7.5）

> 2026-06-03 事故: 122 metric を `isActive:true` 化 + `GONE_RANKING_KEYS` 除去だけ行い、上記 3-6 未反映で
> 全件未達だった（当時の middleware は ranking 未登録キーを 410 にしていた。2026-06-06 `5d9afb24` 以降は
> 404 に変更。いずれも 200 ではない）。「isActive を変えた=公開した」と思い込まないこと。
>
> 2026-07-27 事故: 上記ステップ 2 (`app/ranking/<key>/values.json` 生成) が Phase 6 (2026-05-27) の
> D1→R2 移行時に writer 不在のまま 2 ヶ月間欠落し、既存ランキングは stale 配信・新規 67 metric は
> 空ページのまま sitemap 掲載されていた。「isActive:true + item.json だけで公開完了」とも思い込まないこと。
>
> **手動投入 metric (`fetcherKey:"manual"`) の値を R2 へ上げる経路 (2026-11-13)**: `data-refresh.yml` は e-Stat の指標しか扱わない。
> 省庁の xlsx / CSV / PDF から作る指標は、取り込みスクリプト (`packages/ops/src/themes/ingest-*.mjs`。テストの無い古いものは `.claude/scripts/themes/ingest-*.mjs`) を
> `external-metric-ingest.yml` に登録し、CI の中で原典から取り直して `app/stats/<key>/values.json` へ上げる (既定は dry run)。
> 順序は「指標定義を `isActive: false` で main へ入れる → workflow で値を上げる → `isActive: true` にする」。
> 先に公開にすると、値の無いランキングページが配信される。
>
> **手動投入 metric (`fetcherKey:"manual"`) の追加落とし穴**: rank を計算するのは `page-data-batch` だが、
> 手動投入はこの経路を通らないため **`app/stats` の行が rank を持たない**。values writer 側で正典と
> 同一規則 (値の降順・同値は同順位) で導出しているので投入自体は成立するが、**手動で `app/stats` に
> 値を置くときは rank を自分で埋める必要はない**一方、`app/stats` を直接読む他の consumer が
> rank を前提にしている場合は破綻しうる。手動投入後は `packages/ranking/src/scripts/audit-ranking-data-integrity.ts` で確認すること。

## 関連

- 型: `packages/data-configs/src/types.ts` (`MetricConfig`)。`CategoryKey` は `category-keys.generated.ts`
- lint: `packages/data-configs/scripts/validate-metric-config.ts`
- e-Stat 年の正規化: `.claude/rules/estat-api.md`
- タクソノミー役割分担: `docs/01_技術設計/03_情報設計.md`
- UI 振り分け util: `apps/web/src/features/ranking/utils/classify-subtitle.ts`

## 配色の台帳 (2026-11-05)

配色は 2 つに分けて持つ。**指標定義 (`visualization`) は人が決めるもの** (色相・基準値・手書きの区切り)、**配色の台帳 (`data/ranking/color-policies/policies.json`) は値が決めるもの** (連続か 5 段階か・一方向か発散か)。主キーは指標 × 粒度 (都道府県・市区町村の統合・分割)。

- 判定の規則の正本は `packages/types/src/color-policy.ts`。連続が既定で、テューキーの外れ値 (四分位範囲の 3 倍の外) があるときだけ 5 段階。正負の両方があれば発散の配色。
- 図は結合した結果だけを読む (`metricPresentation(metric, grain)`)。サイトと SNS は `item.json` の `visualization` がその結合で、`generate-ranking-items` が焼き込む。
- 指標定義に `classification` を書かない (`check-metric-contract` が止める)。手で区切りを決めた `threshold` だけは例外で、台帳より優先する。
- 台帳は生成物なので手で直さない。週次の `ledgers-weekly.yml` が作り直し、`npm run color-policies:check` (PR CI) が整合を検査する。判定が変わった指標が画面へ届くのは、次のデプロイで指標の生成が走った後。
- 有効な指標は台帳の行か、`skipped` の理由 (`no-values` / `too-few-areas` / `fetch-failed`) のどちらかを持つ。追加直後の指標は次の週次まで行が無く、連続の配色で描かれる (PR は警告、週次の `--strict` は失敗)。
- 見方は「連続」(差の大きさ) と「分布」(全体の中の位置・分位 5 区分) の 2 つ。語彙の正本は `color-policy.ts` の `COLOR_VIEWS` で、台帳の判定も同じ定義を使う。別の名前や別の台帳を足さない。色相は同じで、塗り分けだけが違う。
- **何を見せるかは場面で決める (2026-11-06 オーナー決定)**: 参照型のランキングは初期表示を台帳の判定にして、読者が地図の上で見方を切り替える (`RankingMapChartClient` の `colorViewSwitch`。行政区の地図のように形が少ない地図には出さない)。論文型の図は分析の目的に合わせて `figures.json` の `colorView` で選ぶ。発散の配色と手で決めた区切りは意味を持つので切り替えない。色相は場面で変えない。
- 記事だけの図 (指標に結び付かない図) は台帳に行が無いので、同じ規則をその場で計算する (`applyColorPolicy`)。
