---
paths:
  - "packages/visualization/**"
  - "apps/web/src/components/{charts,stat-charts}/**"
  - ".claude/skills/ui/audit-chart-components/**"
  - ".claude/agents/{chart-component-builder,ui-reviewer,ranking-ui-manager,theme-component-builder}.md"
---
# チャートコンポーネント標準 (shadcn UI + D3.js)

チャート・カードコンポーネントの**単一ソース（SSoT）**。
新規実装・テーマ追加・監査を行うエージェント / 人間はこれに従う。

> **背景**: テーマページやダッシュボードで独自実装が散在し、色・スタイル・ツールチップが統一されていなかった（2026-06 整理）。
> `chart-component-builder` agent が管理するカタログが唯一の参照源。

---

## 1. アーキテクチャ概要（3層構造）

軸・配色・観測値の共有契約と数値計算は [packages/types/README.md](../../packages/types/README.md)。D3/SVG/Remotion はその解決結果から描画し、固定範囲を再計算・再丸めしない。

```
Layer 1: D3プリミティブ
  packages/visualization/src/d3/components/  ← 軸・描画のみ。データを知らない

Layer 2: 共有チャートエンジン（e-Stat連携・ローディング・エラー処理）
  apps/web/src/components/stat-charts/       ← ★ 2026-06移行後の正規パス
  ├── components/charts/   フルサイズチャート（next/dynamic wrapper）
  ├── components/cards/    KPI・統計カード
  ├── adapters/            e-Stat → Chart データ変換
  └── services/            e-Stat API 接続

Layer 3: UIミニチャート（カード内埋め込み用）
  apps/web/src/components/charts/            ← ミニチャート (数値タイルは @/components/surface の StatTile)

Feature-scoped（明示的に例外認定）
  features/ranking/components/               ← ランキング専用（AllPrefecturesChart等）
```

---

## 2. コンポーネントカタログ（全量）

### 2-A. D3 プリミティブ（`packages/visualization/src/d3/`）

直接使用禁止。Layer 2 または `next/dynamic` 経由でのみ参照する。

| コンポーネント | エクスポート名 | 用途 |
|---|---|---|
| `BarChart` | `BarChart` | 縦棒グラフ |
| `BarChartRace` | `D3BarChartRace` | バーチャートレース（アニメーション） |
| `BoxplotChart` | `BoxplotChart` | 箱ひげ図（分布） |
| `CategoryHeatmap` | `CategoryHeatmap` | カテゴリ別ヒートマップ |
| `ColumnChart` | `ColumnChart` | 横棒グラフ |
| `DivergingBarChart` | `DivergingBarChart` | 正負分岐棒グラフ |
| `DonutChart` | `DonutChart` | ドーナツ円グラフ |
| `HorizontalDivergingBarChart` | `HorizontalDivergingBarChart` | 水平正負分岐棒 |
| `LineChart` | `D3LineChart` | 時系列折れ線 |
| `MixedChart` | `MixedChart` | 複合チャート（折れ線＋棒） |
| `PyramidChart` | `D3PyramidChart` | 人口ピラミッド |
| `RadarChart` | `D3RadarChart` | レーダーチャート |
| `StackedAreaChart` | `D3StackedAreaChart` | 積み上げエリアチャート |
| `SunburstChart` | `SunburstChart` | サンバーストチャート（階層内訳） |
| `TreemapChart` | `TreemapChart` | ツリーマップ |
| `DivergingChoroplethMap` | `DivergingChoroplethMap` | 符号付き増減率コロプレス（RdBu・カスタムtooltip・凡例付き） |

インポートパス: `@stats47/visualization/d3` または `@stats47/visualization/d3/<ComponentName>`

---

### 2-B. 共有チャートエンジン（`@/components/stat-charts/`）

e-Stat連携・データ変換・ローディング状態を内包したフルスタックチャート。
`DashboardComponentRenderer` の `componentType` に対応し、`page_components` git TSから駆動される。

#### チャートコンポーネント

| コンポーネント | インポートパス | `componentType` | 用途 |
|---|---|---|---|
| `LineChartClient` | `@/components/stat-charts` | `line-chart` | 時系列折れ線（単一・複数系列） |
| `BarChartClient` | `@/components/stat-charts/components/charts/BarChart` | `bar-chart` | 棒グラフ（カテゴリ比較） |
| `CompositionChartClient` | `@/components/stat-charts/components/charts/CompositionChart` | `composition-chart` | 積み上げ棒グラフ |
| `DivergingBarChartClient` | `@/components/stat-charts/components/charts/DivergingBarChart` | `diverging-bar-chart` | 正負分岐棒グラフ |
| `D3BarChartRaceClient` | `@/components/stat-charts/components/charts/D3BarChartRace` | `bar-chart-race` | バーチャートレース |
| `MixedChartClient` | `@/components/stat-charts/components/charts/MixedChart` | `mixed-chart` | 複合チャート |
| `HorizontalDivergingBarChartClient` | `@/components/stat-charts/components/charts/HorizontalDivergingBarChart` | — (テーマの `cpi-profile`) | 基準値 (全国平均=100) からの上下の横棒。D3 部品の薄い包み |
| `CategoryHeatmapClient` | `@/components/stat-charts/components/charts/CategoryHeatmap` | — (テーマの `cpi-heatmap`) | 項目 × 年のヒートマップ (基準値で色分け)。D3 部品の薄い包み |
| `PyramidChartClient` | `@/components/stat-charts/components/charts/PyramidChart` | `pyramid-chart` | 人口ピラミッド |
| `RadarChartDashboardClient` | `@/components/stat-charts/components/charts/RadarChartDashboard` | `radar-chart` | レーダーチャート |
| `StackedAreaDashboardClient` | `@/components/stat-charts/components/charts/StackedAreaDashboard` | `stacked-area` | 積み上げエリア |
| `SunburstChartClient` | `@/components/stat-charts/components/charts/SunburstDashboardChart` | `sunburst` | サンバースト |
| `TreemapChartClient` | `@/components/stat-charts/components/charts/TreemapDashboardChart` | `treemap` | ツリーマップ |
| `AttributeMatrixDashboard` | `@/components/stat-charts/components/charts/AttributeMatrix` | `attribute-matrix` | 属性マトリクス |
| `RankingChartDashboard` | `@/components/stat-charts/components/charts/RankingChart` | `ranking-chart` | ランキングテーブル |

#### カードコンポーネント

| コンポーネント | インポートパス | `componentType` | 用途 |
|---|---|---|---|
| `StatTileDashboard` | `@/components/stat-charts/components/cards` | `kpi-card` | 最新値と前年からの増減を取得し、共通の数値タイル `StatTile` で描く (自前の枠を持たない。2 県の比較 `/category/<分野>/compare` が使う。旧 `KpiCard` は 2026-12-17 に統合して削除) |
| `DefinitionsCard` | `@/components/stat-charts/components/cards/DefinitionsCard` | `definitions-card` | 定義・説明テキストカード |
| `StatsTableClient` | `@/components/stat-charts/components/cards/StatsTable` | `stats-table` | 統計テーブル |
| `SlidePresentation` | `@/components/stat-charts/components/cards/SlidePresentation` | `slide-presentation` | スライド表示 |

#### 共有UI

| コンポーネント | インポートパス | 用途 |
|---|---|---|
| `ChartPanel` | `@stats47/components` | チャートを囲む見出し付きの枠（タイトル・説明・出典の補足 1 行）。見出し・文字の寸法は Card 部品が持ち、ページの側で変えない。テンプレートの `Card` / `CardHeader` / `CardContent` で組み立てる |
| `ChartLoading` / `ChartEmptyState` / `ChartErrorState` / `ChartLoadingCard` | `@/components/charts/ChartState`（`ChartLoadingCard` は `@/components/stat-charts` からも再 export） | 読み込み中・空・エラーの状態表示の唯一の置き場。テンプレートの `Skeleton` / `Empty` / `Card` をそのまま組み立てる。feature 側に別名のラッパーを作らない |
| `DashboardComponentRenderer` | `@/components/stat-charts/components/DashboardComponentRenderer` | componentTypeディスパッチャー |

#### アダプター（e-Stat → Chart データ変換）

| 関数 | インポートパス | 用途 |
|---|---|---|
| `toLineChartData` | `@/components/stat-charts` | → LineChartData |
| `toBarChartData` | `@/components/stat-charts/adapters` | → BarChartData |
| `toStatTileData` | `@/components/stat-charts/adapters` | → StatTileData (最新値 + 前年からの増減) |
| `toCompositionChartData` | `@/components/stat-charts/adapters/toCompositionChartData` | → CompositionChartData |
| `toMixedChartData` | `@/components/stat-charts/adapters` | → MixedChartData |
| `toPyramidChartData` | `@/components/stat-charts/adapters` | → PyramidChartData |
| `toSunburstData` | `@/components/stat-charts/adapters` | → SunburstData |
| `toStackedAreaData` | `@/components/stat-charts/adapters` | → StackedAreaData |
| `toRadarChartData` | `@/components/stat-charts/adapters` | → RadarChartData |

---

### 2-C. UIミニチャート（`apps/web/src/components/charts/`）

カード内に埋め込む小型インタラクティブチャート。データ取得機能を持たない。

| コンポーネント | インポートパス | 用途 |
|---|---|---|
| `StatTile` | `@/components/surface` | 数値タイル (名前 / 値・単位・バッジ / 補足 + 子にミニチャート)。旧 `ChartCard` は 2026-10-28 に統合して削除 |
| `ValueDotPlot` | `@/components/charts/ValueDotPlot` | 数値の共通軸上の位置・基準線で上位と下位の差を示す。軸範囲を明記し、切った軸を棒長として描かない |
| `TrendChart` | `@/components/charts/TrendChart` | 年ごとの推移の線。数値タイル・パネルの中の小さな推移はこれ 1 つで描き、軸の出し方を `axis` で選ぶ: `full` (縦軸の目盛りと両端の年)・`years` (目盛り線と両端の年だけ)・`none` (線と薄い面だけを `StatTile` の `chart` の端まで描く。点は等間隔)。選択年の印 (`selectedYear`)・重ねる面 (`areaSeries`)・共通の NumericDomainPolicy (`policy`。固定範囲の外は印で明示) も引数。年と値はポインターとキーボードのツールチップで読む。旧 `NumericTrendChart` と `MiniLineChart` は 2026-12-17 に統合して削除。`LineChart` (見出し・凡例・両軸つきの大きな折れ線) は役割が違うのでまとめない |
| `ChartLegend` | `@stats47/components` | チャート・地図の凡例。`inline` (色の説明だけ) と `list` (1 行 1 項目・右端に値) と `chart-header` (D3 のチャートの上の 1 行。`lead` を渡すと左に説明)。公開サイトと D3 の部品が同じものを使うので packages に置く (旧 `D3ChartLegend` は 2026-12-17 に統合して削除)。`onToggle` を渡すと項目が表示の切り替えボタンになる (`aria-pressed`)。`scale` (色の段 + ラベル) を渡すと連続色の帯の凡例になる (2026-11-03。地図・コロプレスのグラデーションを手書きしない)。地物の区分の凡例は台帳 `@stats47/gis/mlit-ksj/classifications` の区分をそのまま渡す |
| `BreakdownDonut` / `BreakdownList` | `@/components/charts/BreakdownDonut` | 内訳の図 (共通の D3 のドーナツ + `ChartLegend` の一覧で名前・値・割合)。テーマの構成比 (`composition-chart`) とドーナツ (`donut-chart`) はこれ 1 つで描く。一覧だけの所は `BreakdownList`。部品の中で D3 の円や色の点を手書きしない (`design-system:check` の `no-inline-d3-pie`・`legend-swatch-uses-chart-legend`。2026-11-01) |
| `MiniBarChart` | `@/components/charts/MiniCharts` | カード内棒グラフ（正負値対応） |
| `MiniStackedBarChart` | `@/components/charts/MiniCharts` | カード内積み上げ棒グラフ |
| `HubSankey` | `@/components/charts/HubSankey` | 焦点 hub 型 Sankey（左ノード群 → 中央 → 右ノード群）。財政フロー / 人口移動フロー / 通勤フローで共有。`chrome`（`card`=自前カード枠 + SVG 内に title/subtitle/footer を描く / `bare`=枠と SVG 内テキストを持たず `ChartPanel` に委ねる）と `usableHeight`（ノード列の高さ = 縦横比。既定 616 は 1 カラム用、2 カラムは 340）で見た目を切り替える |
| `HubSankeyFlow` | `@/components/charts/HubSankeyFlow` | 焦点県の県間フロー (通勤 / 人口移動) の `HubSankey` の包み。データ取得・読み込み/エラー表示・上位 8 件 + その他・集計キャプションを持ち、feature は文言 (`labels`) と endpoint だけを渡す (財政フローは形が違うため対象外) |
| `LeafletMapFrame` | `@/components/charts/LeafletMapFrame` | Leaflet の地図の共通の枠。背景タイル (地理院の淡色地図・`leaflet-basemap.ts`)・描画の後始末をする canvas・高さ 480px / lg 620px・ホイールで拡大しない・表示範囲の合わせ方 (`bounds`)・「周辺 / 全体」の切り替え (`focus`、外から決めるときは `whole`) を持ち、各地図は層と `toolbar` だけを渡す (2026-11-03。Geo のメッシュ・点・層の地図、日照、過疎医療)。`MapContainer` を直接組まない (`design-system:check` の `leaflet-maps-use-shared-frame`。例外は出典の地図 `GeoSourceMap`) |
| `YearPlayer` / `useYearPlayback` | `@/components/charts/YearPlayer` | 年の再生ボタンとスライダー (1 年 280ms で進め、最後の年で止まる。スライダーを動かすと再生を止める)。年で描き替える図・地図はこれを使い、再生の仕組みを自前で書かない (2026-11-03。交通網の変遷・主題の地図) |
| `fetchTopology` / `topologyFeatures` / `fitGeoSvgMercator` / `GEO_SVG_MAP` | `@/components/charts/geo-topology` | d3-geo で描く SVG の地図の共通の補助。TopoJSON の取得・地物の取り出し・640×640 (余白 16) へのメルカトル図法の合わせ方。§2-D の d3-geo の地図 (交通網の変遷・主題の地図・問いの地図) が使う |
| `ReelPlayer` | `@/components/charts/ReelPlayer` | Remotion の composition (1920×1080) をページの中でループ再生する共通のプレイヤー。県の選択・県ごとの読み込み・30fps 相当のフレーム送り・コンテナ幅への縮小・読み込み中/失敗の表示を持ち、feature は読み込み (`load`) と描画 (`renderFrame`) だけを渡す (2026-11-03。人口移動フロー・駅別乗降客数) |
| `DistributionHistogram` | `@/components/charts/DistributionHistogram` | 全国分布ヒストグラム（市区町村ランキング 1,718 自治体用）。**サーバー側でビン化済みの集計配列**（`binMunicipalityValues`、右裾は overflow ビンへ畳む）だけを受け取り、生の観測行は受け取らない。選択都道府県は基線上のラグ（縦ティック）で重ねる（全国と地域は件数スケールが 2 桁違うため棒の重ね描きは不可視になる）。中央値の破線・`useD3Tooltip`（ビン範囲 + 全国/県の件数）付き |
| `GroupedStripPlot` | `@/components/charts/GroupedStripPlot` | まとまり (都道府県など) ごとに 1 行、中の値を 1 つずつ点で並べる帯 (ストリッププロット)。全行で 1 つの軸を共有し、太い縦線が中央値。市区町村ランキングの「都道府県別の分布」(2026-11-27)。データと軸は `@stats47/ranking` の `buildPrefectureStripGroups`・`resolveStripScale` (正の値が 100 倍以上に広がる指標は対数の軸)。サーバーで描き、JavaScript を持たない |
| `MiniDistributionBars` | `@/components/charts/MiniDistributionBars` | カード内埋め込みの分布スパークバー（市区町村テーマ一覧カード用）。item.json に**焼き込み済みの分布ビン**（builder が `binMunicipalityValues` で生成）を描く装飾チャート。棒の下に横軸の最小・最大の値を単位つきで添える（裾のビンは「未満」「以上」。書式はランキングのヒストグラムと共通の `distribution-edge-labels.ts`）。カード全体がリンクのため棒は**非インタラクティブ・aria-hidden**（tooltip をリンク内に置かない。数値情報はカードのテキストが持つ） |

#### カードフレームの役割分担（重複と誤判定しないこと）

`@/components/charts` のカード枠は**基盤のテンプレート `Card` を共有しつつ、用途別に明確な役割を持つ**
（`ChartPanel` は `Card` を直接組み立て、`StatTile` は `Card` を合成した `SurfaceCard` を使う。2026-10-27 にテンプレートへ寄せ、2026-10-28 に `ChartCard` を `StatTile` へ統合した）。
表層が似ている（どれも同じ `Card` の枠）が**重複ではない**。マージは leaky abstraction を生むため禁止。
（過去に監査が「ChartCard と ChartPanel は重複」と表層誤判定 → 精読で役割分担と判明: 2026-06-23）。

| コンポーネント | 役割 | header の形 | 使い分け |
|---|---|---|---|
| `ChartPanel` | **タイトル付きチャート/マップ枠** | `title`+`description`+`icon`+`action`（border-b 付き）/ 補足はパネルの中の下端 1 行 (`footer`。帯にしない) | チャート・地図など「見出し付きパネル」 |
| `StatTile` | **数値タイル** | 名前 → 値 (24px/600)・単位・バッジ → 補足 (見出しの帯なし) | KPI（指標名+大きな数値）+ 推移など。「数値 + 推移」は推移を `StatTile` の `chart` か子に置く |

> `packages/components/src/surface/stat-tile.tsx` が実装本体 (`@/components/surface` から import)。値の書式は同じファイルの `STAT_VALUE_CLASS` などで、パネルの中の大きな数値もこれを使う。
> ランキング詳細の推移 (`RankingNationalAverageStat`) は `StatTile` にまとめない: 合計と平均の 2 つの値を 1 つの題の下に並べる「見出し付きパネル」で、`StatTile` は値を 1 つしか持たない。隣の上位 3 件のパネルと見出し・高さもそろえる。
> 旧名の import は `design-system:check` の `no-retired-chart-components` が止める。
> 旧 `StatsChartCard` alias と re-export barrel は 2026-07-11 (DR-AUDIT-04) で廃止した。
> 役割の正典はこの表 + `check-design-system.mjs` の旧ダッシュボードカードを止める規則のメッセージ（"ChartPanel for charts/maps and StatTile for compact KPI (numeric) tiles"）。

---

### 2-D. Feature-scoped（例外認定・移動不可）

以下は feature 固有のロジックに依存するため、feature 内に置くことを正式に認定する。

| コンポーネント | 場所 | 理由 |
|---|---|---|
| `RankingMapChartClient` | `@/features/ranking/components/RankingMapChart` | ランキング (都道府県・全国の市区町村・県内の市区町村・市の行政区) の地図。`RankingSvgMap` が d3-geo の SVG で描き、ズームは d3-zoom。背景タイルを持たず、濃淡で全体を見せる。色の意味は地図の下の `ChartLegend` (連続は帯と両端の値、区分は色ごとの範囲) と、いまの見方 (連続・分布) の 1 行の説明で示し、値はホバー・タップ先・表で読む。発散の配色は基準も出す。全国の地図は `map-shapes.ts` が沖縄本島周辺を日本海側へ移し、小笠原・南鳥島・宮古・八重山・大東は描かない。Leaflet はここへ戻さない (実際の場所を読む Geo の地図だけが使う)。形データは `npm run gis:prefecture-svg-topology` / `gis:national-city-topology` で作る |
| `MunicipalityChoroplethSection` | `@/features/region-comparison/components/MunicipalityChoroplethSection` | データ取得・2 県並列表示のラッパー。描画は共有 `DivergingChoroplethMap` に委譲 (描画の土台を直接読むので `d3-only-in-registered-components` の例外に載せている) |
| `InfraHistoryExplorer` の地図 | `@/features/infra-history/components/InfraHistoryExplorer` | 交通網の変遷の線・点を年ごとに描く (d3-geo の SVG)。高速道路の時系列地図もこれ 1 つで、道路テーマは `ThemeExpresswayHistoryLink` でこのページへ送る (旧 `features/highway-history` は 2026-12-17 に削除)。数値は `StatTile` + `TrendChart`、凡例は `ChartLegend` の共通部品を使う |
| `GeoSubjectMap` | `@/features/geo-map/components/GeoSubjectMap` | 主題の重ね合わせ (`/geo/map`)。塗り分け 1 つに線・点の主題を重ね、年のスライダーで描く (d3-geo の SVG)。共通のコロプレスは線・点を重ねられない (2026-11-01 登録) |
| `QuestionMap` | `@/features/geo-questions/components/QuestionMap` | 問いのページの「どこの話か」を示す補助の地図。問いの組で塗り分け、離島を外して縮尺を決める (d3-geo の SVG。2026-11-01 登録) |

> D3 と描画の土台の部品 (`@stats47/visualization/d3/<部品>`。遅延読み込みを含む) を直接 import してよいのは、共通の部品 (`components/charts`・`components/stat-charts`) と上の表の feature だけ。
> `design-system:check` の `d3-only-in-registered-components` が止める (2026-11-01、描画の土台の部品は 2026-11-03 から)。型・定数 (`d3/constants/*`) の import は対象外。

> **地理コロプレスの方針**: 符号付き増減率コロプレスは **`DivergingChoroplethMap`**（`@stats47/visualization/d3`）を使う。
> feature 内に独自のコロプレス実装を追加してはならない (時系列再生付きの `TimelineChoroplethMap` は使い手が無く 2026-10-30 に削除した)。
> feature 内の `*ChoroplethSection` / `*ChoroplethMap` は「データ取得・レイアウト配置」のみを担い、描画は共有コンポーネントに委譲する。

---

## 3. 実装禁止パターン

```typescript
// ❌ ハードコードカラー（テーマ追従しない）
const BLUE = "#2563eb";
fill="#94a3b8"

// ❌ 独自カードラッパー（CardFrame 等）
function CardFrame({ label, value, children }) { ... }

// ❌ feature内インラインD3（2-Dの例外認定リスト外）
// features/xxx/components/MyChart.tsx に <svg> や from "d3" を直接書く

// ❌ useD3Tooltip を使わない独自tooltipDiv
const tooltipRef = useRef<HTMLDivElement>(null);
tooltip.style("left", ...).style("top", ...);  // ← useD3Tooltip を使う
```

---

## 4. 色・スタイル規約

### 色は CSS 変数のみ使用

| 用途 | CSS 変数 |
|---|---|
| 主系列・強調 | `hsl(var(--primary))` |
| 比較系列・補助 | `hsl(var(--muted-foreground))` |
| 背景 | `hsl(var(--card))` |
| ボーダー | `hsl(var(--border))` |
| 地図背景（データなし） | `hsl(var(--muted))` |
| 境界線（地図） | `hsl(var(--border))` |
| ホバー強調（地図） | `hsl(var(--foreground))` |
| 道路・特殊用途 | `hsl(var(--warning))` |

複数系列が必要な場合のみ、呼び出し元から `colors` プロップで渡す（コンポーネント内にハードコードしない）。

### shadcn UI の利用

- カードは必ず `Card` / `CardHeader` / `CardContent`（`@stats47/components/atoms/ui/card`）
- `cn()` は `@stats47/components` からインポート
- `shadow-lg` 禁止 → `shadow-sm` / `shadow-md`（hover）
- `rounded-xl` 禁止 → フラット（`--radius: 0`）

---

## 5. D3.js 利用規約

### ツールチップ

`useD3Tooltip` を必ず使う（`@stats47/visualization` からインポート）。独自ツールチップ実装禁止。

```typescript
import { useD3Tooltip } from "@stats47/visualization";
const { showTooltip, showStackedTooltip, hideTooltip, updateTooltipPosition } = useD3Tooltip();
```

### 数値軸と単位

- 数値軸は `compactAxisFormat` で短く表示し、完全値はツールチップに表示する
- 単位を持つ統計チャートは、設定値を優先し、未設定時は観測値の `unit` を引き継ぐ
- 解決した単位は単軸・複数軸を問わず描画プリミティブへ渡し、ツールチップにも表示する
- 単位の解決は `resolveChartUnit` を使い、各チャートに個別の fallback を書かない

### SVG サイズ

- ミニチャート: `viewBox="0 0 260 84"` を基準に `width="100%"` でレスポンシブ
- フルサイズ: `packages/visualization` の各 Props 型に従う
- 軸・軸タイトル・SVG 内凡例を描く D3 チャートは、描画 effect の末尾で `fitSvgViewBox(svg, width, height)`（`packages/visualization/src/d3/utils/fit-svg-viewbox.ts`）を必ず呼び、はみ出したテキスト分だけ viewBox を広げる。比率マージンの調整で見切れを直さない（契約テスト `fit-svg-viewbox.test.tsx` が未呼び出しを検出する）

### 文字の大きさ (縮小表示でも画面上で 10px 以上)

固定幅の viewBox を `w-full` で縮める図は、スマホの幅 (表示幅 約 293〜340px) で 12 の文字が約 5px になる。
SVG の中の文字 (軸の目盛り・単位・ラベル) は、画面上で 10px を下回らせない。

- 表示幅は `useReadableFontSize(図を囲む要素の ref, viewBox の幅, 等倍の文字サイズ)` (`@stats47/visualization`) で測り、返った文字サイズ (viewBox 単位) で描く。下限は `MIN_READABLE_TEXT_PX` (11。`fitSvgViewBox` が viewBox を広げる分の余裕を含む)。固定の `font-size` を書かない
- 文字を大きくした分の余白は文字サイズから決める (`leftMarginForTickLabels` / `rightMarginForTickLabels` / `bottomMarginForTickLabels` / `topMarginForAxisUnit`)。上下の余白は viewBox を縦に伸ばして足し、プロット領域の高さを削らない。左右は viewBox を広げず描画領域を詰める (広げると表示倍率が下がり文字が小さくなる)
- 時系列の横軸の目盛りは `fitCategoryAxis` で選ぶ。5 年ごとを基本に、ラベルの幅と位置から重なるときは 10 年・20 年と等間隔のまま広げ、両端の年ラベルがはみ出すときは描画領域の左右を詰める。各チャートに「5 年ごと」の間引きを手書きしない
- 縦軸の頭には単位を出す (`text.axis-unit`)。目盛りの文字に単位が入っている 100% 積み上げだけは出さない
- 対応済み: `LineChart` / `StackedAreaChart` / `MixedChart` / `DistributionHistogram` / `HubSankey` (狭い幅では名前と値を 2 行に分ける) / `HorizontalDivergingBarChart` (行の高さと左右の余白を文字サイズから決める) / `CategoryHeatmap` (年の目盛りは重なる分を等間隔に間引き、セルに値が入らない幅ではツールチップに任せる)。viewBox を表示幅に合わせて等倍で描く `MiniCharts` の棒は年のラベルを 10px で描く (折れ線 `TrendChart` の `axis="none"` は年の目盛りも各年の点も描かず、年と値はホバーのツールチップで読む)。契約テストは `readable-axis-text.test.tsx` (visualization) と `readable-chart-text.test.tsx` (web)

### アクセシビリティ

- SVG に必ず `role="img"` と `aria-label` を付与

---

## 6. 新規チャート追加フロー

```
1. カタログ確認（本ファイル §2）→ 既存で対応可能か？
   ├─ YES → 既存を使う
   └─ NO  → 2 へ

2. chart-component-builder agent に設計を依頼
   - 必要なprops・色・インタラクションを伝える
   - agentがカタログ（本ファイル）を更新する

3. 実装
   - Layer 2（e-Stat連携あり）→ @/components/stat-charts/components/charts/
   - Layer 3（UIのみ・データなし）→ @/components/charts/
   - CSS変数カラーのみ使用
   - useD3Tooltip を使用（D3インタラクティブの場合）
   - role="img" + aria-label を付与

4. /audit-chart-components スキルで違反ゼロを確認
5. 本カタログ（§2）を更新してSSoTを維持
```

---

## 7. 監査チェックリスト（`/audit-chart-components`）

| 項目 | NGパターン | 検出方法 |
|---|---|---|
| A. ハードコード色 | `#[0-9a-fA-F]{3,6}` が fill/stroke に直書き | grep |
| B. 未認定feature-scopeチャート | §2-D以外の`features/*/components/*.tsx`にSVG/D3 | grep |
| C. 独自カードラッパー | `features/`配下にcard/frame様の独自ラッパー | grep |
| D. useD3Tooltip未使用 | D3使用ファイルに`useD3Tooltip`なし | grep |
| E. shadcn Card未使用 | カード形状なのに`Card`インポートなし | grep |
| F. 単位の受け渡し漏れ | 単位対応プリミティブに `unit` がない | `design-system:check` |
| G. 軸ラベルのはみ出し | 数値軸で `toLocaleString()` を直接使用 | `design-system:check` |
| H. 独自ツールチップDOM | chart内の `createElement("div")` / `innerHTML` | `design-system:check` |
| I. SVGの説明不足 | `role="img"` / `aria-label` のないチャートSVG | `design-system:check` |

§2-D の例外認定リストに載っているものはB・Dの対象外とする。

---

## 8. 変更履歴

| 日付 | 変更内容 |
|---|---|
| 2026-11-14 | 縮小表示でも画面上で 10px 以上にする文字サイズの契約 (`useReadableFontSize`・`fitCategoryAxis`・縦軸の単位) を追加 |
| 2026-09-15 | 単位解決・短縮軸・共通ツールチップの表示契約と機械検査を追加 |
| 2026-06-17 | 全コンポーネントをカタログ化（3層構造・SSoT確立）。`features/stat-charts/` → `components/stat-charts/` 移行記録 |
| 2026-06 | 初版作成（MiniCharts・ChartCard・基本ルール） |

---

## 関連

- エージェント: `.claude/agents/chart-component-builder.md`
- スキル: `.claude/skills/ui/audit-chart-components/SKILL.md`
- shadcn UI 規約: `.claude/rules/ui-components.md`
- D3プリミティブ: `packages/visualization/src/d3/`
- 共有エンジン: `apps/web/src/components/stat-charts/`（2026-06移行後）
- UIミニチャート: `apps/web/src/components/charts/`
