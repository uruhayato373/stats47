/**
 * ThemeCatalog — テーマページの「指標 × チャート」統合 SSOT 型
 *
 * 規約の正典: `.claude/rules/theme-catalog-standards.md`
 *
 * 従来はテーマの (a) 指標選定 = `packages/types/src/indicator-sets/<theme>.ts` と
 * (b) チャート定義 = `apps/web/scripts/data/page-components/theme/<theme>.json` が
 * 独立編集され突合の仕組みが無かった。ThemeCatalog はこの 2 つを 1 ファイルに統合し、
 * 選定根拠 (どの白書・調査に基づくか) も selection として保持する。
 *
 * 実体は `data/themes/catalogs/<key>.json` (2026-10-06 に TS から移した)。この型が JSON の形の正典で、
 * `data/themes/schema/theme-catalog.schema.json` はこの型に合わせる (項目を足すときは両方を同じ差分で変える)。
 *
 * カタログは生成の SSOT で、以下 2 つは生成物 (手編集禁止):
 *   - IndicatorSet TS  (`packages/types/src/indicator-sets/<theme>.ts`) … codegen
 *   - page-components JSON (`apps/web/scripts/data/page-components/theme/<theme>.json`) … R2 verbatim export 用
 *
 * generator: `packages/data-configs/scripts/generate-theme-catalog.ts`
 * validator: `packages/data-configs/scripts/validate-theme-catalog.ts`
 */
import type { IndicatorSetCategory, IndicatorSetUsage } from '@stats47/types';

import type { EvidenceLensKey, EvidenceSourceKey } from './evidence-lenses';

/**
 * テーマページ (`/themes/*`) で有効な componentType の文字列 union。
 *
 * ⚠️ テーマページは `ThemeDbChartRenderer`
 * (`apps/web/src/features/theme-dashboard/`) で描画され、これは stat-charts の
 * `DashboardComponentRenderer` (area 系) とは**別の renderer / 別の型集合**。
 * チャート型の正典は `ThemeDbChartComponentProps`
 * (`apps/web/src/features/theme-dashboard/actions/theme-chart-props.ts`、6 種) +
 * 非チャート (`kpi-card` / `markdown-section` / `pyramid-chart`)。
 * app 層へ import できないためここに複製し、drift は app 側の型アサーション
 * (`theme-chart-props.ts` 末尾の `_ThemeChartTypeDriftGuard`: ThemeDbChartComponentProps の型 ⊆ CatalogComponentType) が検知する。
 */
export const CATALOG_COMPONENT_TYPES = [
  // ThemeDbChartComponentProps (チャート 6 種)
  'line-chart',
  'mixed-chart',
  'composition-chart',
  'donut-chart',
  'cpi-profile',
  'cpi-heatmap',
  // 非チャート (ThemeMetricsDashboard で個別描画)
  'kpi-card',
  'markdown-section',
  'pyramid-chart',
] as const;

export type CatalogComponentType = (typeof CATALOG_COMPONENT_TYPES)[number];

/**
 * 指標の採用基準 (代表性・比較可能性・補完性・データ品質・読者への有用性)。
 * `.claude/rules/theme-catalog-standards.md` §4 の採用基準に対応する controlled vocabulary。
 * 定型文で埋めず、実際に満たす基準だけを列挙する (満たさない基準を書かない)。
 */
export const ADOPTION_CRITERIA = [
  'representativeness', // 代表性: テーマの主要な問いを直接表す
  'comparability', // 比較可能性: 都道府県間・時系列で同一基準で比較できる
  'complementarity', // 補完性: 他の採用指標と異なる角度を補う
  'dataQuality', // データ品質: 欠損・改定が少なく信頼できる
  'readerValue', // 読者への有用性: 読者の意思決定に直接役立つ
] as const;

export type AdoptionCriterion = (typeof ADOPTION_CRITERIA)[number];

/**
 * 選定根拠 (selection) の定型文。`adoptionCriteria` を付けた = 「一次資料で裏付けた」と主張する
 * エントリの rationale / proposedBy にこれらが残っていたら validator error (`[selection-boilerplate]`)。
 * 2026-09-08 の全テーマ構成監査・2026-09-09 の 128 テーマ展開が機械的に埋めた文言で、
 * 白書・統計を実際に読んで書いた根拠には現れない。夜間 backfill (THEME-SELECTION-BACKFILL-01) の
 * gate と validator が同じ一覧を読む。
 */
export const SELECTION_BOILERPLATE_PHRASES = [
  '詳細索引に保持し',
  '実値として比較する',
  '独立章へ追加する',
  '冒頭の要約へ重ねない',
  '見出し指標として残す',
  '補足指標への導線を保持する',
  '全テーマ構成監査',
  '128テーマ実現性調査',
  '128テーマ全体展開',
] as const;

/**
 * rationale 等に書かれた社会生活統計指標コード (`#A03503` / `#A0191001` 等)。
 * validator は metric config の `source.cdCat01` と一致しないものを error にする
 * (2026-09-16 の受け入れ検証で agent が 7 件中 2 件誤記したのを捕捉した再発防止)。
 */
export const SELECTION_STAT_CODE_RE = /#[A-Z]\d{5,}/g;

/** 指標選定の根拠 (白書・調査由来)。新規追加指標では必須 (validator warn)。 */
export interface MetricSelection {
  /** 提案元 (白書名 / 調査名 / 競合ダッシュボード名) */
  proposedBy: string;
  /** 出典 URL (公式ドキュメント / 白書 PDF 等) */
  sourceUrl?: string;
  /** 調査日 (ISO date, 例 "2026-07-04") */
  surveyedAt: string;
  /** 採用理由 (なぜこのテーマにこの指標が要るか) */
  rationale: string;
  /**
   * この指標が満たす採用基準 (複数可)。根拠不足なら書かず採用を保留する
   * (validator は空でも error にしない。定型的に全項目を埋めることを防ぐため warn に留める)。
   */
  adoptionCriteria?: AdoptionCriterion[];
  /** 読者がこの指標に尋ねる具体的な問い (section/evidenceTopics の問いより指標1件に絞った粒度)。 */
  readerQuestion?: string;
  /** 対象読者、またはこの指標が支える意思決定 (例: "地方移住を検討する読者の家計試算")。 */
  targetReaderOrDecision?: string;
}

/** カタログ内の 1 指標。IndicatorSet.metrics の 1 エントリに対応。 */
export interface CatalogMetric {
  /** METRICS_REGISTRY のキー (validator が実在照合) */
  rankingKey: string;
  /** 短縮ラベル (タブ・凡例・比較表示用) */
  shortLabel: string;
  /** テーマ内での役割 */
  role: 'primary' | 'secondary' | 'context';
  /** 選定根拠 (移行時は省略可) */
  selection?: MetricSelection;
}

/** カタログ内の 1 チャート。page-components の PageComponent 1 行に対応。 */
export interface CatalogChart {
  /** 一意キー (テーマ内 + 全テーマ横断で重複禁止) */
  componentKey: string;
  componentType: CatalogComponentType;
  title: string;
  /**
   * この可視化に固有の誤読防止注釈（対象期間の差、系列断絶、比較不能条件など）。
   * generator が既存 page-component 契約の componentProps.annotation へ出力する。
   * 指標一般の定義・単位・算出式は ranking の指標ハブへ置き、ここには複製しない。
   */
  annotation?: string;
  /** チャート固有 props (estatParams 等)。型は app 層 DashboardConfigMap で担保。 */
  componentProps: Record<string, unknown>;
  /**
   * このコンポーネントが扱う指標の rankingKey。
   * markdown-section 以外は validator が 1 件以上を必須化し、先頭を主導線に使う。
   */
  relatedRankingKeys?: string[];
  sourceName?: string | null;
  sourceLink?: string | null;
  gridColumnSpan?: number;
  gridColumnSpanTablet?: number | null;
  gridColumnSpanSm?: number | null;
  dataSource?: string | null;
  /**
   * 所属する CatalogSection.key (生成物の section にも保持)。
   * テーマの章順・図順は ThemeCatalog.sections の参照配列が決める。
   */
  section?: string | null;
  sortOrder: number;
  /**
   * 何と比べる可視化か (例: "全国平均との差", "前年との時系列推移", "他都道府県との横断比較")。
   * `annotation` (誤読防止の注釈) とは役割が異なり、比較対象そのものを短く記録する。
   * area-databook の `compareNationalAvg` (boolean) と違い、テーマのチャートは比較対象が
   * 多様なため自由記述にする。省略可 (単一指標の単純表示など比較が無いチャートもある)。
   */
  comparisonBasis?: string;
  /**
   * なぜこの componentType / レイアウトを選んだか (社内向け根拠・監査用)。
   * ★読者向け UI には絶対に描画しない (componentType から説明文を自動生成しない、という
   * 既存禁止パターンと対になる内部フィールド)。admin のカタログ監査画面だけが表示する。
   */
  visualizationRationale?: string;
}

/**
 * 指標カード 1 枚の編成 (2026-08-06 新設)。
 *
 * テーマページの「主要指標」パネルは 1 カード = 1 グループで描画され、カード内の
 * タイルをチェックすると系列がチャートに重なる (GSC のクリック数/表示回数と同じ形)。
 * 1 ページに複数カードが並ぶ。
 *
 * ★このフィールドは **codegen を通らない**。generator (transform.ts) は metrics/charts
 *   しか読まないので、ここを足しても生成物 (indicator-sets / page-components) は byte 不変。
 *   app 側は server component が THEME_CATALOGS を直読みする
 *   (前例: apps/web/src/features/theme-dashboard/components/ThemeIndicatorCatalogSection.tsx)。
 *   IndicatorSet は compare / Remotion と共有する型なので、theme 固有の UI 都合を持ち込まない。
 *
 * ★未定義のテーマ (カタログ未登録を含む) は UI 側が「非 context 指標を 1 グループ」へ
 *   フォールバックするので、全テーマに書く必要はない。
 */
export interface CatalogMetricGroup {
  /**
   * 見せ方の型 (2026-10-31)。省略時はデータの形で決まる (複数年 = 推移・単年 = 数値と 47 都道府県の中の位置)。
   * 47 都道府県を比べる図はテーマに置かず、ランキングのページが受け持つ (オーナー決定)。`sex` は rankingKeys を [男, 女] の 2 件にし、男女の色で重ねて比べる。
   * 問いの型との対応は theme-catalog-standards.md §3。
   * `tiles` は指標ごとの数値タイル + 小さな推移を格子に並べる (切り替えのチャートを使わない)。
   * `table` は項目の多いグループを、この地域の 1 行ずつの表 (値・全国順位・全国・全国との差) にする (2026-11-03)。
   */
  view?: 'sex' | 'tiles' | 'table';
  /** kebab-case。テーマ内で一意 (React key・計測ラベルに使う) */
  key: string;
  /** カード見出し (例 "賃金水準と格差") */
  title: string;
  /** カード内のタイル順。metrics の rankingKey の部分集合 */
  rankingKeys: string[];
  /**
   * 初期チェック (= 初期描画される系列)。rankingKeys の部分集合で 1 件以上。
   * ここに入れた分だけ mount 時に時系列を取りに行くので 3 件以内が目安 (validator warn)。
   */
  defaultCheckedKeys: string[];
}

/** 指標・追加図・地図を、同じ読者の問いでまとめるページ内の章。 */
export interface CatalogSection {
  /** テーマ内で一意な kebab-case。ページ内リンクにも使う。 */
  key: string;
  title: string;
  /** 図を読むための短い説明。内部の選定理由は selection に置く。 */
  description?: string;
  /**
   * この章が答える読者の悩み (1 文)。ページには出さない設計の記録 (2026-10-31)。章の title (問い) と見せ方は
   * この悩みから決める (theme-catalog-standards.md §3)
   */
  concern?: string;
  metricGroupKeys: string[];
  chartKeys?: string[];
  embeddedSectionKeys?: string[];
}

export interface CatalogEvidenceTopic {
  /** kebab-case。テーマ内で一意。計測 label と section anchor に使う。 */
  key: string;
  /** 横断的な読み方。台帳 themes.evidence-lenses の登録値だけを使う。 */
  lensKey: EvidenceLensKey;
  /** テーマ固有の論点名。 */
  title: string;
  /** 読者がデータへ尋ねる問い。 */
  question: string;
  /** 指標をどう読み分けるかの短い説明。資料本文の転載はしない。 */
  summary: string;
  /** 根拠にした白書・報告書・統計要覧。 */
  sourceKeys: EvidenceSourceKey[];
  /** 論点から直接たどれるランキング。ThemeCatalog.metrics 外も許容する。 */
  relatedRankingKeys?: string[];
  /** 同じテーマ内で論点を可視化する componentKey。 */
  relatedChartKeys?: string[];
  /** 論点を別の主語から深掘りできるテーマ。 */
  relatedThemeKeys?: string[];
  /** 関連記事一覧へ接続する tag key。 */
  relatedArticleTagKeys?: string[];
}

/**
 * 単位を「同じ Y 軸に載せてよいか」の判定キーへ正規化する。
 *
 * 揃えるのは**全角・半角などの互換文字だけ** (NFKC)。metric config には `%` と `％` が
 * 混在していて (gender-wage-gap が `%`、unemployment-rate が `％`)、素の文字列比較だと
 * 同じパーセントが 2 軸に分かれ、無関係なスケールで並ぶ嘘のグラフになる。
 *
 * ★意味的な正規化はしない。`円` と `千円` は桁が 1000 倍違うので別軸が正しく、
 *   まとめると誤読を生む (誤結合の方が危険)。
 *
 * validator (定義時の単位数チェック) と UI (実際の軸割当) が同じ判定を使うために
 * ここ 1 か所に置く。
 */
export function normalizeUnitForAxis(unit: string): string {
  return unit.normalize('NFKC').trim();
}

/**
 * HARM (Health / Ambition / Relation / Money)。共通事業方針の正本は Obsidian vault、
 * 配布版は `.claude/shared-policy/POLICY.md`、stats47 固有の適用は
 * `.claude/shared-policy/application.json`。定義自体はここに複製せず、軸の識別子だけを持つ。
 */
export const HARM_AXES = ['health', 'ambition', 'relation', 'money'] as const;

export type HarmAxis = (typeof HARM_AXES)[number];

/**
 * テーマが読者のどの悩み・目標に関係するか (企画・テーマ側で管理する任意メタデータ)。
 * 複数該当・該当なしを許容し、全テーマ・全指標に強制しない (POLICY.md の判断の問い #2 に対応)。
 * 「該当するだけで収益性がある」と判断しないための reason 必須 — 分類だけの記録を禁止する。
 */
export interface HarmRelevance {
  axis: HarmAxis;
  /** なぜこの軸に該当するか (読者の具体的な悩み・意思決定に紐づける。分類だけの記録は不可)。 */
  reason: string;
}

/** テーマ 1 件の統合カタログ (指標選定 + チャート割当 + 選定根拠)。 */
export interface ThemeCatalog {
  key: string;
  title: string;
  description: string;
  category: IndicatorSetCategory;
  usage: IndicatorSetUsage;
  /** 含まれる指標 (表示順) */
  metrics: CatalogMetric[];
  /** チャート定義 (page-components に生成) */
  charts: CatalogChart[];
  /**
   * 指標カードの編成 (省略時は UI が「非 context 指標を 1 グループ」にフォールバック)。
   * 1 グループ内の相異なる単位は 2 種まで (チャートの Y 軸が左右 2 本のため。validator error)。
   */
  metricGroups?: CatalogMetricGroup[];
  /** 読者の問いに沿う章順。参照先は同じテーマ内に限る。 */
  sections?: CatalogSection[];
  /** 白書等の論点を指標・チャート・周遊導線へ接続する Theme 従属メタデータ。 */
  evidenceTopics?: CatalogEvidenceTopic[];
  /** SEO キーワード */
  keywords?: string[];
  /** 関連記事のタグキー */
  relatedArticleTagKeys?: string[];
  /** 不採用にした候補指標の記録 (再調査防止) */
  rejectedCandidates?: Array<{ rankingKey: string; reason: string }>;
  /**
   * このテーマが関係する HARM 軸 (任意・複数可)。UI には描画しない — 企画側が
   * 「次に見せる自然な収益導線」を判断するための内部メタデータ (admin のカタログ監査画面が表示)。
   * `/themes/*` は収益化より深掘り導線を優先する面のため (事業戦略 §4.9)、ここでの分類が
   * 直接 UI の広告枠を増減させることはない。
   */
  harmRelevance?: HarmRelevance[];
}
