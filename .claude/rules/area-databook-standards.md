---
paths:
  - "packages/data-configs/src/area-databook/**"
  - "data/areas/**"
  - "packages/data-configs/src/geo-scope/city-databook-layout.ts"
  - "packages/ranking/src/municipalities/**"
  - "apps/web/src/features/{area-databook,area,area-profile}/**"
  - ".claude/skills/area/**"
  - ".claude/agents/{area-curator,area-databook-designer,chart-component-builder}.md"
---
# area 県データブック標準 (AreaDatabook SSOT)

`/areas/[areaCode]` ページを「県データブック」(高密度・全国順位付き県プロフィール) として管理する
**カタログ SSOT の単一ソース**。テンプレ・編集コンテンツ・チャートを設計/編集/監査する agent
(`area-databook-designer` / `area-curator` / `chart-component-builder`) / 人間はこれに従う。

> **背景 (2026-07-18)**: private Google Drive `stats47/参考文献/2021都道府県DataBook/2021年版/` の
> source bundle (47 県 × 6 ページの固定テンプレ・全数値に全国順位) を設計図に、47 県同一 6 チャートだった
> area ページを ~130 指標の県データブックへ拡張する。利用時だけ `.claude/rules/reference-source-standards.md` の
> 共通手順でOS一時領域へ復元し、repo内へ原本を置かない。
> 方式は `theme-catalog-standards.md` と同じ「rules に規約カタログ 1 ファイル、agent/skill は参照のみ」。
> 本ファイルを恒久仕様の SSOT とする。

---

## 0. 情報設計上の責務 (混ぜない)

`/areas/[code]` は**県軸・回遊面** (KPI = 直帰率 / pages/session / 滞在。`docs/01_技術設計/03_情報設計.md`)。
全 KPI は「**自県の値 + 全国順位バッジ**」で県軸に閉じる。

| やる | やらない |
|---|---|
| 自県の値・全国順位・全国平均対比・県固有の時系列 | **47 県横並びの地図/コロプレス/散布図** (theme の責務) |
| 気候等の順位を rank badge で表示 | 気候を 47 県棒グラフで並べる (情報設計違反) |
| 比較欲求は `rankingLink` で theme/ranking へ回遊 | area ページ内で 47 県比較を完結させる |

書籍の**指標選定・章立て (アイデア/事実) は参照可**。レイアウト・図案・文言・写真の**複製は禁止**。
source bundle manifestは
`data/source-inventory/prefecture-databook/2021/source-bundle-manifest.json`を正典とする。

---

## 1. SSOT 構造 (どのデータがどこにあるか)

| 層 | 場所 | 役割 |
|---|---|---|
| **SSOT: テンプレ** | 台帳 `areas.databook-template` (`AREA_DATABOOK_TEMPLATE`) | 47 県共通のセクション×ブロック構成。数値は rankingKey 参照で県非依存。**ここだけ編集** |
| **SSOT: 編集** | 台帳 `areas.editorial` (`AREA_EDITORIALS`。`npm run generate:editorial-index --workspace=@stats47/data-configs` が登録簿を作る) | 県別の特産品・県シンボル。area-curator が単一オーナー |
| 型 | `packages/data-configs/src/area-databook/types.ts` | `AreaDatabookTemplate` / `DatabookSection` / `DatabookBlock` / `AreaEditorial` 等 |
| **生成物** (手編集禁止) | `apps/web/scripts/data/page-components/area/<code>.json` | chart ブロックのみを PageComponent 行に codegen (47 県同一・byte 一致) |
| **派生** (焼き込み) | R2 `app/areas/<code>/databook.json` | ranked-kpi の値+全国順位+全国との対比値+年次、農業 top10。exporter が R2 values.json から生成。対比値は同じ年の公式の全国値 (`app/japan/<key>/series.json`) を使い、無ければ 47 都道府県の単純平均を「47都道府県平均」と表示する (`nationalAvgKind`) |
| **派生** (デプロイ時に作る) | R2 `app/areas/<code>/top-ranks.json` | 県が全国 1〜3 位の公開中の指標。選び方 (値の大きい順だけ・2019 年以降・全県そろい・同順位 3 県まで・病気や事故などの題材を除く・分野ごとの上限) は `packages/area-profile/src/exporters/area-top-ranks.ts` |
| 特産品イラスト | R2 `app/areas/<code>/specialty/<slug>.webp` | **Codex セッション (OpenAI 画像) で生成** (2026-07-18 に Gemini から変更・§5)。欠損時はイニシャル代替タイルに degrade |

```
AREA_DATABOOK_TEMPLATE (SSOT, data/ の台帳)
  │  npm run generate:area-databook --workspace=@stats47/data-configs
  └─▶ apps/web/scripts/data/page-components/area/<code>.json  (chart ブロックのみ)
        │  export-page-components-snapshot.ts (無変更)
        └─▶ R2 app/page-components/area/<code>.json → AreaDatabookSection が読む

AREA_EDITORIALS (SSOT, data/ の台帳) ──直 import──▶ SpecialtyList / PrefSymbolCard
area-databook-snapshot.ts ── R2 values.json (rank 済) ──▶ R2 app/areas/<code>/databook.json ──▶ RankedKpiGrid
```

---

## 2. データ経路 (2 系統・使い分け)

| 系統 | 対象ブロック | 経路 |
|---|---|---|
| **A. 焼き込み** | `ranked-kpi-grid` / `gender-paired-kpi` / `agri-top10` | exporter が R2 values.json (rank 実装済) から派生 → R2 `databook.json`。**ページは 1 read**。home-featured / area-profile と同一 |
| **B. estatParams ライブ** | `chart` (推移・構成・レーダー) | 既存 page-components 経路 (`DashboardComponentRenderer` → `fetchEstatData` → e-Stat + R2 キャッシュ、47 県共有) |

- ライブチャートは **≤ 12 目安** (初回 ISR 遅延を避ける)。順位不要な時系列・構成のみ B に置く。
- `capitalCityValue: true` の指標 (家計調査系) は UI が「※県庁所在市の値」注記を自動付与する。

### 2.1 県の「特徴」(AREA-HIGHLIGHTS-SSOT-01・2026-09-27)

県ページの「特徴」カード・`<title>`/description・構造化データ・関連ブログ記事・OGP データ・市区町村ページ・
SNS 地域カルーセルは、**同じ選定関数 `selectAreaHighlights` / `selectCityHighlights`
(`packages/area-profile/src/highlights/`) と databook.json の焼き込み値だけ**を使う。件数は引数で渡す。

- **候補**: テンプレの ranked-kpi-grid と gender-paired-kpi の指標だけ (`collectHighlightCandidateKeys`)。
  全指標プール (県の profile.json) には戻さない。総数指標の人口当たりへの置換はこの変更では行っていない。
- **焼き込み** (exporter → `metrics[key].highlight`): 表示ラベル (readerLabel + subtitle)・分野・出典・家計調査判定・
  決定力・掲載価値 (`AREA_HIGHLIGHT_PROMINENCE`)・極性 (`METRIC_POLARITY`)・公開状態・順位の向き。`schemaVersion: 2`。
- **並べ順**: 順位の極端さ → 掲載価値 → 新しさ → 決定力。上位 10 位以内 / 下位 10 位以内・2019 年以降・47 県そろい・公開中だけ。
- **重複**: 表示ラベルと家族キーはカード全体で 1 件、**分野 (category) は上位・下位の片側ごとに 1 件** (オーナー判断)、家計調査は片側 2 件まで。
- **見せ方** (2026-11-03 オーナー決定): 「特徴」は共通の静的な表 (`ValueTable`) で「指標 (年)・値・順位 (・全国)」を並べる (`AreaHighlightList`)。市区町村ページはすぐ下の「分野別のデータ」の表と同じ列になる。順位は表の中なので文字のまま書き、色付きのチップ (`RankBadge`) は使わない。選定関数が決める tone (極性) は焼き込みに残すが、この表では色に使っていない
- **生成時検査**: exporter は R2 に書く前に 47 県で選定を実行し、件数不足 (上位 4・下位 4)・古い年・片側の分野重複・
  非公開指標があれば止まる。R2 を書かずに確かめるのは `npm run check:highlights --workspace=@stats47/area-profile`。
  テンプレから指標を外すときもこのコマンドで 47 県が埋まることを確認する。
- 県の profile.json は当面生成を続けるが Web の読み手は 0 (廃止は別判断)。

県のページの「全国1位」(`top-ranks.json`) は「特徴」とは別の問い (何で日本一か) に答える一覧で、上の選定関数の結果を置き換えない。

### 2.1b 家計調査で全国 3 位以内の品目 (CONTENT-KAKEI-EXPANSION-01・2026-11-02)

「食の消費 (品目別)」の節の末尾に、その県 (県庁所在市) が家計調査の品目で全国 3 位以内に入る品目を、値・順位・年つきで最大 5 件出す。
共通の 6 品目の欄は残す。値は snapshot (`kakeiTopItems`、`packages/area-profile/src/exporters/kakei-top-items.ts`) が R2 の values の最新年から焼く。

- 母集団: `source.kind === "kakei-chousa"` かつ公開中の指標のうち、品目コードが 9 桁で集計区分 (末尾の 0 が 3 つ以上) でないもの
- 同じ品目の支出額と購入数量は順位が上の 1 件 (同順位なら支出額)。値が小さいほど 1 位の指標と 2019 年より前の値は載せない
- 並び順: 順位 → 食料の品目 → 47 都道府県の平均の何倍か → 指標キー。隣の順位との差で並べると、僅差で 1 位の代表的な品目 (宇都宮のぎょうざ) が外れて購入の少ない品目が残った
- 見出しで「県庁所在市の家計調査」であることを 1 回示す (県全体の値ではない)

### 2.2 市区町村データブック (MUNI-PAGE-QUALITY-01・2026-10-21)

`/areas/<県>/cities/<市区町村>` は `app/areas/<県>/cities/<市区町村>/databook.json` の 1 read で描く。
県のテンプレ (AREA_DATABOOK_TEMPLATE) とは別系統で、**新しい分類を作らない**。

- **節 = 市区町村テーマ** (`MUNICIPALITY_THEME_CATALOGS`)。並びと見出しの指標は `CITY_DATABOOK_LAYOUT`
  (`packages/data-configs/src/geo-scope/city-databook-layout.ts`) だけが決める。先頭の見出しは人口
  (`CITY_DATABOOK_POPULATION_METRIC_KEY`) で、title・説明文 (`buildCityPageMeta`) が使う。節見出しはテーマ名から
  「市区町村の」を除いたもの (`listCityDatabookThemes`)。テーマ名はこの形を守る (`validateCityDatabookLayout` が検査)。
- **値と全国順位は市区町村ランキングの配信値をそのまま写す**。県内順位だけを生成時に数える (`buildCityDatabooks`)。
  ページと市区町村ランキングで順位が食い違わない。指標の表示名は `municipalityRankingDisplayTitle` (同名 title の限定子は
  `buildMunicipalityRankingSubtitles`)。
- **対象 = 市区町村の対象集合** (`buildMunicipalityEntityPolicy` の publishable。東京 23 区を含む)。索引・sitemap・
  県内の市区町村一覧も同じ集合 (`PUBLISHABLE_CITIES`)。人口の値が無い対象があれば生成器が止まる。
- **特徴** は `selectCityHighlights` (率の指標・県内 5 位以内・値 0 除外・2019 年以降・同じ県内順位を分け合う指標を除外)。分け合う数は生成時に `prefectureTies` として焼き込む (2026-11-13。東京 23 区の「可住地面積割合 100%」が全区で 1 位になっていた)。
- **章** (2026-11-13): 節は `CITY_DATABOOK_LAYOUT.chapters` の 5 つの章にまとめて描く (章の節を順につなぐと `sectionOrder` と一致する。`validateCityDatabookLayout` が検査)。章の見出しは h2、中の節は h3。章の頭の 1 文は章の指標に `selectCityHighlights` を当てた 1 件で、選べない章は文を出さない。章の前の広告はページ (`page.tsx`) が組み立て、databook.json の形は変えない。
- **載せる指標の上限**: 社会・人口統計体系の拡充分 (2026-10-22・541 件。台帳 `municipalities.ssds-expansion`) は
  `SSDS_EXPANSION_DATABOOK_PICKS` に挙げたものだけを載せる (`isCityDatabookMetric`)。全件を載せると 1 ページの HTML が
  ページの重さの予算 (900KB) を外れるため。残りは市区町村テーマのページから見る。テーマも 1 件 60 指標以下に保つ (契約テスト)。
- **行政区の内訳** (`wardBreakdown`・政令指定都市 20 市だけ): 見出しの指標の行政区の値を、e-Stat の観測値
  (`app/stats/<key>/cities.json`) から市全体と同じ年で取り、市の中の順位を付ける (`buildWardBreakdowns`)。値の範囲は市区町村
  カタログの `valuePolicy` と同じ判定で、全区が 0 の指標は載せない。全国順位は持たない (行政区は基礎自治体ではない)。
  政令指定都市のどれかで内訳を作れなければ生成器が止まる。表示は `MunicipalityWardBreakdownSection` (地図は WardMode `split`)。
- **生成**: `generate-city-databooks.ts`。deploy は市区町村ランキング生成の直後、sync-snapshots は `city-databook` task。
  生成時刻を持たない。検査は `npm run validate:municipalities -w @stats47/data-configs` (配置) と schema (`parseCityDatabookSnapshot`)。

---

## 3. ブロック文法 (何をどのブロックで見せるか)

| 見せたいこと | blockType | 描画 |
|---|---|---|
| 値 + 全国順位の KPI 群 | `ranked-kpi-grid` | `RankedKpiGrid` (databook.json 読み) |
| 男女の対比 (初婚年齢・寿命・給与・身長・体重) | `gender-paired-kpi` | `GenderPairedKpiGrid` |
| 農業産出額 上位品目 | `agri-top10` | databook.json の agriTop10 |
| 特産品 | `specialty-list` | `SpecialtyList` (editorial 直 import + R2 イラスト) |
| 県シンボル (木/花/鳥) | `symbol-card` | `PrefSymbolCard` (editorial) |
| 昔話と伝説 | `folktale-list` | `FolktaleList` (editorial の folktales。無い県は節ごと隠れる) |
| 時系列推移 | `chart` (`line-chart`/`mixed-chart`/`stacked-area`) | estatParams |
| 構成比 (産出額内訳・世帯構成・穀類/肉類) | `chart` (`composition-chart`/`sunburst`) | estatParams |
| 費目バランス | `chart` (`radar-chart`) | estatParams |
| 品目別支出表・農業 top10 詳細 | `chart` (`stats-table`) | — |

- chart の `componentType` は **`AREA_DATABOOK_CHART_TYPES` の 8 種のみ** (validator error)。
  新しいチャート表現が要るときは `chart-component-builder` に依頼し `chart-component-standards.md` §2 の
  カタログ更新とセットで `AREA_DATABOOK_CHART_TYPES` に追加する。
- **新設した非チャート UI** (`ranked-kpi-grid` / `gender-paired-kpi`) は `RankedKpiGrid` /
  `GenderPairedKpiGrid` が正典。KPI カードは databook.json 経路専用で、既存 `kpi-card` (estatParams 経路) は
  拡張しない (経路が別物なので混ぜない)。

---

## 4. セクション構成 (書籍の章立てに対応)

`DatabookSectionKind` (16 種): `symbols` / `specialties` / `folktales` / `agriculture` / `food` / `civic-population` /
`civic-living` / `civic-economy` / `civic-industry` / `household` / `climate` / `gender` / `land-price` /
`tourism` / `education-facility` / `consumption`。

- **節をどのページに出すかは `apps/web/src/config/area-child-pages.ts` の `AREA_DATABOOK_SECTION_KEYS` が決める** (AREA-PAGE-SPLIT-01・2026-12-29。
  1 ページに全ての節を並べていた形は、スマホで約 2 万 px になっていたので分けた)。1 つの節は 1 つのページだけに出し、テンプレートに節を足したら必ずどれかに入れる (`area-child-pages.test.ts` が漏れと重複を止める)。

  | ページ | 出すもの |
  |---|---|
  | `/areas/<県>` (概要) | 特徴と解説、基本データ 8 件、全国1位の抜粋、特産品の品名と産地、テーマの入口、シンボル、昔話と伝説、市区町村 |
  | `/areas/<県>/no1` (全国1位) | `top-ranks.json` の全国 1〜3 位の指標と、載せた条件 |
  | `/areas/<県>/food` (特産品と食) | 特産品 (解説は全文)、農業、食の生産、食の消費 |
  | `/areas/<県>/databook` (データブック) | 残りの節とページ内目次 |
- 4 ページは h1 の直後の `AreaPageNav` で行き来する。
- ページの中の節の並びは `AREA_DATABOOK_SECTION_KEYS` の順、chart 順は `sortOrder` (テンプレ内一意) で決める。

---

## 5. editorial 品質規約 (特産品・県シンボル)

**書籍の文言・図案・写真は複製しない。** 品名・産地は事実として抽出してよいが、解説は出典に基づき独自に書く。

| フィールド | 規約 (validator error) |
|---|---|
| `specialties` 件数 | 5〜9 件 |
| `description` | 60〜160 字の独自書き起こし。書籍文言のコピー禁止 |
| `sourceUrl` | http(s)。県公式 / 市町村 / JA 等の一次情報 (`evidence-based-judgment.md`) |
| `accessedAt` | ISO date (YYYY-MM-DD) |
| `slug` | kebab-case・県内一意 (R2 イラスト asset キー) |
| `symbols.sourceUrl` / `accessedAt` | 県公式ページで裏取り・出典必須 |
| `folktales` (任意) | 昔話・伝説それぞれ 1〜3 話。題名・伝わる土地は事実。`summary` は 120〜260 字の独自のあらすじで、『47都道府県・民話百科』(題材の索引 `data/source-inventory/folktales-encyclopedia/2019/index.json`) の文言・要約・言い換えを使わない |
| `folktales[].sources` | 1 件以上の https と `accessedAt`。優先順は パブリックドメインの原資料 (青空文庫・NDL の保護期間満了資料) → 本が挙げる原資料 → 自治体・教育委員会・観光協会。本は節の末尾に参考文献として 1 回だけ出す |
| 写し取り検査 (ローカル) | `npx tsx packages/data-configs/scripts/check-folktale-copy.ts --codes <県> <OCR 全文> <読んだ出典の本文>...` で 13 字以上の一致 0 件。比べる文章をリポに入れないので CI では走らない |

**特産品イラスト**は品目 slug 確定後に **Codex セッション (OpenAI 画像 API)** で生成する
(2026-07-18 に Gemini から変更)。★これはオーナーが Codex 側で画像を作る手作業で、
Claude Code の codex MCP (`.claude/rules/codex-mcp.md`) とは別経路。文字なし・イラスト調・共通スタイルで R2
`app/areas/<code>/specialty/<slug>.webp` に配置。未生成の間は SpecialtyList がイニシャル代替タイルに degrade する。

農業 top10 は editorial ではなく **e-Stat 生産農業所得統計から exporter で機械取得** (PDF は照合用のみ)。

---

## 6. 編集フロー

```
1. 台帳 areas.databook-template を編集 (セクション・ブロック・指標追加)
   または areas.editorial に県の JSON を足す・直す (特産品・シンボル。足したら generate:editorial-index)
2. npm run generate:area-databook --workspace=@stats47/data-configs   # page-components 再生成
3. npm run validate:area-databook --workspace=@stats47/data-configs   # 整合チェック
4. npx tsc --noEmit -p packages/data-configs/tsconfig.json            # 型
5. commit (SSOT + 生成物を同時に)。生成物 (area/*.json) を手編集しない
```

- exporter (databook.json) の再生成は `area-databook-snapshot.ts` (area-profile-snapshot と同一 run)。
- R2 反映は既存フロー (`export-page-components-snapshot.ts` + snapshot 系)。

---

## 7. validator (`npm run validate:area-databook`)

決定的 lint `packages/data-configs/scripts/validate-area-databook.ts`。`preflight:pr` + develop-gate + CI (Area Databook Gate) に配線済 (pre-commit では走らない)。

| レベル | 検査 |
|---|---|
| **error** | rankingKey (ranked-kpi / gender-paired / relatedRankingKeys) が METRICS_REGISTRY に不在 / componentType union 外 / sectionKey・componentKey・blockKey・sortOrder 重複 / sectionKey 非 kebab |
| **error (editorial)** | areaCode 不正 / specialties 5〜9 件逸脱 / description 60〜160 字逸脱 / sourceUrl 非 http(s) / accessedAt 非 ISO / slug 非 kebab・重複 / municipality 空 |
| **error (鮮度)** | `generate:area-databook --check` — 生成物と SSOT の diff (手編集・生成忘れ両方向) |
| **warn** (`--strict` で error) | ranked-kpi 指標の selection 未記入 / editorial 未登録県 (47 未満の残数) |

**表示の意味の検査** (`npm run validate:display-semantics`・CI の Area Databook Gate): ラベル・節の説明と指標定義の
食い違いを、テンプレート・ThemeCatalog・page-components の定義単位で見る (判定 `packages/data-configs/src/display-semantics/`)。
指標の性質は宣言 (unit を単位の正典で解釈・title/subtitle/description・SSDS の基礎データ表か指標表か) だけから決め、
指標キーの名前からは推定しない。宣言から言えない指標は「不明」として判定に使わない。
error = 総数の指標に「10万人比」等のラベル / 「人口当たり」の節に総数の指標 / 年間と月額の食い違い (指標が期間を宣言している場合) /
数値カードの部品が年を出さない。warning = 期間を指標が宣言していない・「推移」と題したチャートが時系列の型でない。
2026-09-25 の実例 4 件は `src/__tests__/display-semantics.test.ts` の回帰テスト。

---

## 8. 禁止事項

| NG | OK |
|---|---|
| `page-components/area/<code>.json` を手編集 | 台帳 `areas.databook-template` を編集 → `generate:area-databook` |
| R2 `databook.json` を手編集 | exporter で再生成 |
| 47 県横並び可視化を area に置く | theme へ。area は自県値+順位+回遊リンク |
| 書籍の解説文・図案・写真を複製 | 品名・産地は事実抽出、解説は独自文+出典 |
| `isActive:false` の rankingKey を参照する | 実在 (METRICS_REGISTRY) だけでなく **isActive:true** を満たすキーだけ。47 県共通テンプレなので 1 件の見落としが全 47 ページのリンク切れになる (validator `[metric-inactive]` が error) |
| 未検証の statsDataId で metric 投入 | estat-researcher の実在検証を経て data-ingester |
| 民間データ (JPX/TSR/TDB) の集計値を転載 | e-Stat 経済センサス等の公的統計で代替 |
| `AREA_DATABOOK_CHART_TYPES` 外の componentType | 8 種から選ぶ / chart-component-builder で追加 |

---

## 9. 役割分担

| 工程 | 担当 |
|---|---|
| テンプレ設計 (セクション・ブロック・指標採否・rejectedCandidates) | `area-databook-designer` (`areas.databook-template`) |
| 編集コンテンツ (特産品・シンボル) + イラスト依頼 | `area-curator` (editorial・単一オーナー) |
| ギャップ指標の statsDataId 実在検証 | `estat-researcher` (未検証 ID 投入禁止) |
| metric 投入 (validate:years/config) | `data-ingester` |
| 新チャート 2 種 + カタログ更新 | `chart-component-builder` |
| databook.json exporter | `snapshot-exporter` |
| R2 push / 公開 | `r2-publisher` / CI |
| 特産品イラスト生成 | **Codex セッション (OpenAI 画像)** — `area-curator` が slug 確定後に依頼 (codex MCP とは別経路・§5) |

---

## 関連

- 型・SSOT: `packages/data-configs/src/area-databook/`
- generator: `packages/data-configs/scripts/generate-area-databook.ts`
- validator: `packages/data-configs/scripts/validate-area-databook.ts`
- exporter: `packages/area-profile/src/exporters/area-databook-snapshot.ts`
- UI: `apps/web/src/features/area-databook/`
- 情報設計 (area の責務): `docs/01_技術設計/03_情報設計.md`
- チャートカタログ: `.claude/rules/chart-component-standards.md`
- SSG 保全 (areas は ƒ): `.claude/rules/nextjs-ssg-preservation.md`
- 指標構造: `.claude/rules/metric-config-standards.md` / e-Stat: `.claude/rules/estat-api.md`
- skill: `.claude/skills/area/databook-editorial/SKILL.md`
- agent: `.claude/agents/area-databook-designer.md` / `.claude/agents/area-curator.md`
