/**
 * config (MetricConfig, git TS = SSOT) → RankingItem (R2 item.json の中身) を
 * 決定的に組み立てる純粋関数。
 *
 * 設計の核心: item.json を **入力にしない**。入力は config + values.json 由来の
 * 年集合のみ。これにより「config を変えれば item.json が決まる」不変条件を保証し、
 * DBレス移行で壊れた「item.json が de-facto SSOT」状態を解消する。
 *
 * tags は statsDataId から決定的導出不可な editorial データのため MetricConfig.tags を SSOT とする。
 * survey 紐付け (surveyIds/originalSurveys) は config.source から provenance 辞書で**決定的導出**して
 * 焼き込む (config.surveyId は手動オーバーライドとして優先)。正典: .claude/rules/survey-linkage-standards.md
 *
 * 関連: .claude/rules/data-storage.md (metrics = Reference/再生成),
 *       コミット 67168f54 が残した follow-up の完成。
 */
import { metricPresentation } from '@stats47/data-configs/color-policy';
import {
  isCapitalCityValueMetric,
  rankingHookAreaNoun,
  resolveAttribution,
  resolveMetricPrimaryProvenance,
  resolveMetricProvenance,
} from "@stats47/data-configs/provenance";
import { buildRecipe } from "@stats47/data-configs/recipe";
import type { MetricConfig, MetricRegistry, ProvenanceSurvey } from "@stats47/data-configs";
import {
  resolveRankingReaderLabel,
  resolveRankingHook,
} from "@stats47/data-configs/prominence";
import { assertKnownColorScheme, isAuthoredRatioOption, seriesOptionLabel, toRatioNormalizationOption } from "@stats47/types";
import type { AreaType } from "@stats47/types";

import surveysMaster from "../../../../data/surveys/master/surveys.json";

import type {
  CalculationConfig,
  FeaturedValue,
  NormalizationOption,
  RankingItem,
  SourceProvenance,
  ValueDisplayConfig,
  VisualizationConfig,
} from "../types/ranking-item";
import { buildRankingSeoText, type SeoValueRow } from "../utils/ranking-seo-text";

/** values.json (app/stats/<key>/values.json) から導出した、ビルドに必要な観測値メタ */
export interface ValuesContext {
  /** 観測がある年コード (4桁) の降順ユニーク配列 */
  yearCodes: string[];
  /** 最新年の「1位」(deriveFeaturedTop)。取れなければnull */
  latestTop?: FeaturedValue | null;
  /** 最新年の全県の行。題と説明文を値から作るのに使う (buildRankingSeoText) */
  latestRows?: SeoValueRow[];
}

export interface BuildContext {
  /** values.json 由来。観測が一つも無い (404 / calculated 等) なら null */
  values: ValuesContext | null;
  /** createdAt/updatedAt 用 ISO タイムスタンプ (注入で決定性を確保) */
  now: string;
  /** 既存 item.json があれば createdAt を保持する (任意) */
  existing?: { createdAt?: string };
  /** calculated metric の分子/分母から survey を辿るための registry (任意) */
  registry?: MetricRegistry;
}

/** surveys.json に実在する id (合成 id や辞書の stale id を配信に出さないための照合集合) */
const SURVEY_MASTER_IDS = new Set(
  (surveysMaster as Array<{ id: string }>).map((s) => s.id),
);

/**
 * 分母の原典 (国勢調査・人口推計など) は調査マスタにあるのに、主出典 (計算式の分子の原典) が 1 つも無い指標か。
 * 該当する指標は未分類になる。原典を調査マスタへ登録するか対応表へ足すと外れる。
 */
export function hasUnregisteredPrimarySource(config: MetricConfig, registry?: MetricRegistry): boolean {
  const inMaster = (s: ProvenanceSurvey) => SURVEY_MASTER_IDS.has(s.id);
  return (
    !resolveMetricPrimaryProvenance(config, registry).some(inMaster) &&
    resolveMetricProvenance(config, registry).some(inMaster)
  );
}

/**
 * config.source → surveys マスタ実在の調査群を決定的導出する。
 * 優先順位: config.surveyId (手動オーバーライド) > provenance 辞書導出 > 空 (未分類)。
 * 合成 id (`ssds-src:` / `src:`) とマスタ非実在 id は配信に出さない。
 *
 * 辞書導出は主出典 (割り算の指標は分子の原典) だけを使う。人口や面積で割っただけの指標を、分母の調査
 * (国勢調査・人口推計・面積調) のページへ並べない (2026-11-14 SURVEY-PAGES-01)。出典の表記 (attribution) は
 * 分母も含めた全原典のまま。主出典がマスタに無い指標は、分母の調査へ結ばず未分類にする
 * (2026-11-30 オーナー判断。`hasUnregisteredPrimarySource`。対象の指標はテストが列挙して固定する)。
 */
export function resolveSurveyLinkage(
  config: MetricConfig,
  registry?: MetricRegistry,
): { surveyIds: string[]; originalSurveys: ProvenanceSurvey[] } {
  const resolved = resolveMetricPrimaryProvenance(config, registry).filter((s) => SURVEY_MASTER_IDS.has(s.id));
  if (config.surveyId && SURVEY_MASTER_IDS.has(config.surveyId)) {
    // 手動オーバーライドを先頭にし、辞書導出の残り (SSDS 複数原典) を後続に保つ
    const rest = resolved.filter((s) => s.id !== config.surveyId);
    const master = (surveysMaster as Array<{ id: string; name: string }>).find(
      (s) => s.id === config.surveyId,
    );
    const head: ProvenanceSurvey = { id: config.surveyId, name: master?.name ?? config.surveyId };
    const originalSurveys = [head, ...rest];
    return { surveyIds: originalSurveys.map((s) => s.id), originalSurveys };
  }
  return { surveyIds: resolved.map((s) => s.id), originalSurveys: resolved };
}

/** config.yearFormat に応じた yearName ("YYYY年度" / "YYYY年")。page-data-batch と同一規約 */
export function yearNameOf(yearCode: string, yearFormat: MetricConfig["yearFormat"]): string {
  return yearFormat === "fiscal" ? `${yearCode}年度` : `${yearCode}年`;
}

function buildYears(
  config: MetricConfig,
  values: ValuesContext | null,
): Pick<RankingItem, "latestYear" | "availableYears"> {
  if (!values || values.yearCodes.length === 0) {
    return { latestYear: null, availableYears: null };
  }
  const availableYears = values.yearCodes.map((yearCode) => ({
    yearCode,
    yearName: yearNameOf(yearCode, config.yearFormat),
  }));
  return { latestYear: availableYears[0], availableYears };
}

/**
 * 題に使う指標の名前。同じ名前 (title) の有効な指標が別にあるときだけ、副題を付けて区別する
 * (酒類の販売量の 6 指標は title が同じで副題だけが違い、名前だけでは題が同じになる)。
 */
function seoNameOf(config: MetricConfig, registry?: MetricRegistry): string {
  if (!config.subtitle || !registry) return config.title;
  const shared = Object.values(registry).some(
    (other) => other.key !== config.key && other.isActive !== false && other.title === config.title,
  );
  return shared ? `${config.title}（${config.subtitle}）` : config.title;
}

function buildValueDisplay(config: MetricConfig): ValueDisplayConfig {
  const d = config.display;
  return {
    conversionFactor: d?.conversionFactor ?? 1,
    decimalPlaces: d?.decimalPlaces ?? 0,
    ...(d?.displayUnit ? { displayUnit: d.displayUnit } : {}),
  };
}

function buildVisualization(config: MetricConfig): VisualizationConfig {
  // Authored presentation is complete and validated before snapshot generation.
  assertKnownColorScheme(config.visualization.colorScheme, `build-ranking-item(${config.key})`);
  return metricPresentation(config);
}

/** config が持つ複数の命名ゆれから計算種別を 1 つに正規化する */
const CALCULATION_TYPES = new Set(["ratio", "per_capita", "subtraction"]);

function resolveCalculationType(
  c: MetricConfig["calculation"],
): CalculationConfig["type"] | undefined {
  // 計算の種類は指標定義の type で決まる。
  const raw = c?.type;
  return raw && CALCULATION_TYPES.has(raw) ? (raw as CalculationConfig["type"]) : undefined;
}

/**
 * 計算方法の選択肢を配信の形にする。series (別の指標の公表値を出す見方) は、その指標の定義から単位・桁・色・名前を焼く
 * (定義には指標だけを書く。2 か所に書くとずれるため)。指標が registry に無い・名前が決まらなければ例外にする。
 * 公表値の名前がサイトで割った選択肢と同じ分母になる (値は比例しない) ときは「・公表値」を付けて見分ける。
 */
export function buildNormalizationOptions(
  config: MetricConfig,
  registry?: MetricRegistry,
): NormalizationOption[] | undefined {
  const authored = config.calculation?.normalizationOptions;
  if (!authored) return undefined;
  const ratioLabels = new Set(authored.filter(isAuthoredRatioOption).map((option) => toRatioNormalizationOption(option).label));
  return authored.map((option): NormalizationOption => {
    if (isAuthoredRatioOption(option)) return toRatioNormalizationOption(option);
    const target = registry?.[option.metric];
    if (!target) {
      throw new Error(`build-ranking-item(${config.key}): series の指標 ${option.metric} が registry に無い`);
    }
    const label = seriesOptionLabel(option, target.denominator);
    if (!label) {
      throw new Error(`build-ranking-item(${config.key}): series ${option.metric} の名前が決まらない (指標に分母の型も label も無い)`);
    }
    return {
      type: "series",
      metric: option.metric,
      label: ratioLabels.has(label) ? `${label}・公表値` : label,
      unit: target.display?.displayUnit ?? target.unit,
      valueDisplay: buildValueDisplay(target),
      visualization: buildVisualization(target),
    };
  });
}

function buildCalculation(config: MetricConfig, registry?: MetricRegistry): CalculationConfig | null {
  const c = config.calculation;
  // 正規化も calculation の型付き定義から生成する。
  const normalizationOptions = buildNormalizationOptions(config, registry);
  if (!c && !normalizationOptions) return null;

  // ★`type` を焼く。焼かないと calculate-ranking-values.ts の
  //   `if (!calculation?.isCalculated || !calculation.type) return []` に必ず引っかかり、
  //   計算型 metric のオンデマンド取得が**全件空**になる (2026-07-30 に発見)。
  const type = resolveCalculationType(c);
  // 分子・分母キーも命名ゆれ (numeratorKey / numerator / numeratorRankingKey) を吸収する
  const numeratorKey = c?.numeratorKey;
  const denominatorKey = c?.denominatorKey;

  return {
    isCalculated: c?.isCalculated ?? false,
    ...(type ? { type } : {}),
    ...(numeratorKey ? { numeratorKey } : {}),
    ...(denominatorKey ? { denominatorKey } : {}),
    // ★期間換算とスケールも焼く。焼かないとランタイムの on-demand 計算だけが
    //   換算なしの生値を返し、正典 (app/stats) と食い違う。
    ...(c?.periodAlign ? { periodAlign: c.periodAlign } : {}),
    ...(typeof c?.scaleFactor === "number" ? { scaleFactor: c.scaleFactor } : {}),
    // ★`formula` (自由文字列) は焼かない。repo 全体で読むコードが 1 つも無く、
    //   実行と結びついていないため実装と乖離しうる。正確で実行可能な表現は
    //   sourceConfig.recipe が持つ (tabCombination / axisRatio / axisSum)。
    ...(normalizationOptions ? { normalizationOptions } : {}),
  };
}

/** Generate provenance from the same recipe used for ingestion and audits. */
function buildSourceProvenance(config: MetricConfig): SourceProvenance | null {
  const s = config.source;
  if (!s) return null;
  const recipe = buildRecipe(config);
  const name = "displayName" in s ? s.displayName : undefined;
  const url = "url" in s ? s.url : undefined;

  const provenance: SourceProvenance = { recipe };
  if (name || url) {
    provenance.source = { ...(name ? { name } : {}), ...(url ? { url } : {}) };
  }
  return provenance;
}

/**
 * RankingItem の各項目を、誰が書くかで分類した表。
 * `satisfies Record<keyof RankingItem, …>` により、型に項目を足したのにここへ書き忘れる (= 誰も書かない項目が
 * 残る) とコンパイルが落ちる。実際に builder が書く項目との一致はテストで固定する。
 * - builder: buildRankingItemFromMetric が必ず書く
 * - optional-builder: 条件つきで書く (定義に値があるときだけ)
 * - other-writer: builder は書かない。別の書き手 (geo 横断分析の合成 item など) だけが書く。書き手のいない項目は型から消す
 */
export const RANKING_ITEM_FIELD_ORIGIN = {
  rankingKey: "builder",
  areaType: "builder",
  rankingName: "builder",
  title: "builder",
  readerLabel: "builder",
  subtitle: "optional-builder",
  unit: "builder",
  categoryKey: "builder",
  additionalCategories: "builder",
  groupKey: "optional-builder",
  annotation: "optional-builder",
  description: "optional-builder",
  latestYear: "builder",
  availableYears: "builder",
  isActive: "builder",
  valueDisplay: "builder",
  visualization: "builder",
  calculation: "builder",
  surveyId: "builder",
  surveyIds: "builder",
  originalSurveys: "builder",
  dataSourceId: "builder",
  sourceConfig: "builder",
  source: "other-writer",
  attribution: "builder",
  seoTitle: "builder",
  seoDescription: "builder",
  hook: "builder",
  tags: "builder",
  latestTop: "builder",
  createdAt: "builder",
  updatedAt: "builder",
} as const satisfies Record<keyof RankingItem, "builder" | "optional-builder" | "other-writer">;

/**
 * MetricConfig → RankingItem。areaType は常に "prefecture"。
 * 計算系・外部系 metric は values=null で latestYear/availableYears が null になる。
 */
export function buildRankingItemFromMetric(
  config: MetricConfig,
  ctx: BuildContext,
): RankingItem {
  const { latestYear, availableYears } = buildYears(config, ctx.values);
  const { surveyIds, originalSurveys } = resolveSurveyLinkage(config, ctx.registry);
  const sourceConfig = buildSourceProvenance(config);
  // 題と説明文は、定義に書いてあればそれ (年と値を含まない言い回しの上書き)、無ければ最新年の観測値から作る。
  // 定義に年と値を手で書くと、新しい年を取り込んでも題が古い年のまま残る (SEO-META-FROM-VALUES-01)
  const generatedSeo =
    latestYear && ctx.values?.latestRows && (!config.seoTitle || !config.seoDescription)
      ? buildRankingSeoText(
          { title: seoNameOf(config, ctx.registry), unit: config.unit, valueDisplay: buildValueDisplay(config) },
          latestYear.yearName,
          ctx.values.latestRows,
          { capitalCities: isCapitalCityValueMetric(config, ctx.registry), note: config.seoNote },
        )
      : null;

  return {
    rankingKey: config.key,
    areaType: "prefecture" as AreaType,
    rankingName: config.title,
    title: config.title,
    readerLabel: resolveRankingReaderLabel({
      rankingKey: config.key,
      title: config.title,
    }),
    ...(config.subtitle ? { subtitle: config.subtitle } : {}),
    unit: config.unit,
    categoryKey: config.category,
    additionalCategories: config.additionalCategories ?? null,
    ...(config.groupKey ? { groupKey: config.groupKey } : {}),
    ...(annotationOf(config) ? { annotation: annotationOf(config) } : {}),
    ...(config.description ? { description: config.description } : {}),
    latestYear,
    availableYears,
    latestTop: ctx.values?.latestTop ?? null,
    isActive: config.isActive ?? false,
    valueDisplay: buildValueDisplay(config),
    visualization: buildVisualization(config),
    calculation: buildCalculation(config, ctx.registry),
    surveyId: config.surveyId ?? surveyIds[0] ?? null,
    surveyIds,
    originalSurveys,
    dataSourceId: config.source?.kind ?? "estat",
    sourceConfig,
    // ★builder が attribution を焼く。以前は per-url exporter だけが焼いていたため、
    //   generator が後から走ると attribution が消えていた (書き手が 2 系統あった)。
    //   exporter 側は焼かれた値をそのまま尊重する。
    attribution: resolveAttribution(sourceConfig?.recipe.estatParams?.statsDataId ?? sourceConfig?.recipe.refetch?.statsDataId, sourceConfig?.recipe.estatParams?.cdCat01 ?? sourceConfig?.recipe.refetch?.cdCat01),
    seoTitle: config.seoTitle ?? generatedSeo?.seoTitle ?? null,
    seoDescription: config.seoDescription ?? generatedSeo?.seoDescription ?? null,
    hook: resolveRankingHook({
      rankingKey: config.key,
      title: config.title,
      unit: config.unit ?? "",
      areaNoun: rankingHookAreaNoun(config, ctx.registry),
    }),
    tags: (config.tags ?? []).map((tagKey) => ({ tagKey })),
    createdAt: ctx.existing?.createdAt ?? ctx.now,
    updatedAt: ctx.now,
  };
}

/**
 * データ注釈 = config.note と、系列が終わっていればその旨 (seriesEnd)。
 * 終わった系列を「最新」と誤読させない (2026-11-02。2007 年で止まった全世帯の費目が調査ハブに並んでいた)
 */
function annotationOf(config: MetricConfig): string | undefined {
  const end = config.seriesEnd
    ? `この系列は ${config.seriesEnd.lastYear} 年で終わっている (${config.seriesEnd.reason})。`
    : null;
  const text = [end, config.note].filter(Boolean).join(" ");
  return text || undefined;
}
