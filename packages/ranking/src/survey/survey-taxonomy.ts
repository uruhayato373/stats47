/**
 * survey taxonomy の横断解決 core。
 *
 * ranking / theme chart / blog chart は surveyId を個別に持たない。
 * それぞれが持つ metricKey または e-Stat param を、この core から既存の
 * `resolveSurveyLinkage` / `resolveProvenanceByParams` へ渡して派生する。
 *
 * 正典: `.claude/rules/survey-linkage-standards.md`
 */
import { canonicalSurveyHubKey } from '@stats47/data-configs/content/href';
import { resolveProvenanceByParams } from '@stats47/data-configs/provenance';
import { resolveSurveyId as resolveSurveyIdBySourceName } from '@stats47/data-configs/source-name-to-survey';
import type { MetricRegistry, ProvenanceSurvey } from '@stats47/data-configs';
import type { ThemeCatalog } from '@stats47/data-configs/theme-catalog';
import { collectChartDependencies } from '@stats47/data-configs/theme-catalog/registry-checks';

import surveysMaster from '../../../../data/surveys/master/surveys.json';
import { resolveSurveyLinkage } from '../builders/build-ranking-item-from-metric';

export interface SurveyEstatReference {
  statsDataId: string;
  cdCat01?: string;
}

export interface SurveyTaxonomyInput {
  metricKeys?: readonly string[];
  estatReferences?: readonly SurveyEstatReference[];
  sourceNames?: readonly string[];
}

export interface SurveyTaxonomyResolution {
  surveys: ProvenanceSurvey[];
  resolvedMetricKeys: string[];
  unresolvedMetricKeys: string[];
  notApplicableMetricKeys: string[];
  resolvedEstatReferences: SurveyEstatReference[];
  unresolvedEstatReferences: SurveyEstatReference[];
  resolvedSourceNames: string[];
  unresolvedSourceNames: string[];
}

export type SurveySurfaceStatus =
  'resolved' | 'unresolved' | 'not-applicable' | 'missing-lineage';

export interface ThemeChartSurveyTaxonomy {
  componentKey: string;
  componentType: string;
  status: SurveySurfaceStatus;
  surveys: ProvenanceSurvey[];
  metricKeys: string[];
  estatReferences: SurveyEstatReference[];
  unresolvedMetricKeys: string[];
  unresolvedEstatReferences: SurveyEstatReference[];
}

export interface ThemeSurveyTaxonomy {
  themeKey: string;
  surveys: ProvenanceSurvey[];
  metrics: SurveyTaxonomyResolution;
  charts: ThemeChartSurveyTaxonomy[];
  metricGroups: ThemeChartSurveyTaxonomy[];
}

export interface BlogChartSourceReferences {
  rankingKeys: string[];
  statsDataIds: string[];
  estatReferences: SurveyEstatReference[];
  sourceNames: string[];
}

export interface BlogChartSurveyTaxonomy {
  kind: string | null;
  status: SurveySurfaceStatus;
  surveys: ProvenanceSurvey[];
  references: BlogChartSourceReferences;
  unresolvedMetricKeys: string[];
  unresolvedEstatReferences: SurveyEstatReference[];
  unresolvedSourceNames: string[];
}

const MASTER_BY_ID = new Map(
  (surveysMaster as Array<{ id: string; name: string }>).map((survey) => [
    survey.id,
    survey,
  ])
);
const MASTER_IDS = new Set(MASTER_BY_ID.keys());

const NON_SURVEY_BLOG_KINDS = new Set(['authored']);

function unique(values: readonly string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

function dedupeSurveys(
  surveys: readonly ProvenanceSurvey[]
): ProvenanceSurvey[] {
  const byId = new Map<string, ProvenanceSurvey>();
  for (const survey of surveys) {
    if (!MASTER_IDS.has(survey.id) || byId.has(survey.id)) continue;
    const master = MASTER_BY_ID.get(survey.id);
    byId.set(survey.id, { id: survey.id, name: master?.name ?? survey.name });
  }
  return [...byId.values()];
}

/** master に実在する survey id だけを名称付きで返す。snapshot の id 復元用。 */
export function getSurveyTaxonomyEntries(
  ids: readonly string[]
): ProvenanceSurvey[] {
  // 同じ調査の別 ID は表示するハブへ寄せてから重複を除く (家計調査の 2 つの ID が「家計調査」を 2 回並べていた。2026-11-02)
  return unique(ids.map(canonicalSurveyHubKey)).flatMap((id) => {
    const survey = MASTER_BY_ID.get(id);
    return survey ? [{ id: survey.id, name: survey.name }] : [];
  });
}

/**
 * metricKey / e-Stat param を master 実在 survey へ解決する唯一の横断入口。
 * 未解決を空に丸めず参照単位で返し、audit が取りこぼしを可視化できるようにする。
 */
export function resolveSurveyTaxonomy(
  input: SurveyTaxonomyInput,
  registry: MetricRegistry
): SurveyTaxonomyResolution {
  const surveys: ProvenanceSurvey[] = [];
  const resolvedMetricKeys: string[] = [];
  const unresolvedMetricKeys: string[] = [];
  const notApplicableMetricKeys: string[] = [];
  const resolvedEstatReferences: SurveyEstatReference[] = [];
  const unresolvedEstatReferences: SurveyEstatReference[] = [];
  const resolvedSourceNames: string[] = [];
  const unresolvedSourceNames: string[] = [];

  for (const key of unique(input.metricKeys ?? [])) {
    const metric = registry[key];
    if (!metric) {
      unresolvedMetricKeys.push(key);
      continue;
    }
    if (metric.surveyScope === 'not-applicable') {
      notApplicableMetricKeys.push(key);
      continue;
    }
    const resolved = resolveSurveyLinkage(metric, registry).originalSurveys;
    const valid = dedupeSurveys(resolved);
    if (valid.length === 0) unresolvedMetricKeys.push(key);
    else {
      resolvedMetricKeys.push(key);
      surveys.push(...valid);
    }
  }

  const seenEstat = new Set<string>();
  for (const reference of input.estatReferences ?? []) {
    if (!reference.statsDataId) continue;
    const identity = `${reference.statsDataId}::${reference.cdCat01 ?? ''}`;
    if (seenEstat.has(identity)) continue;
    seenEstat.add(identity);
    const resolved = dedupeSurveys(
      resolveProvenanceByParams(reference.statsDataId, reference.cdCat01)
    );
    if (resolved.length === 0) unresolvedEstatReferences.push(reference);
    else {
      resolvedEstatReferences.push(reference);
      surveys.push(...resolved);
    }
  }

  for (const sourceName of unique(input.sourceNames ?? [])) {
    const surveyId = resolveSurveyIdBySourceName(sourceName);
    const entries = surveyId ? getSurveyTaxonomyEntries([surveyId]) : [];
    if (entries.length === 0) unresolvedSourceNames.push(sourceName);
    else {
      resolvedSourceNames.push(sourceName);
      surveys.push(...entries);
    }
  }

  return {
    surveys: dedupeSurveys(surveys),
    resolvedMetricKeys,
    unresolvedMetricKeys,
    notApplicableMetricKeys,
    resolvedEstatReferences,
    unresolvedEstatReferences,
    resolvedSourceNames,
    unresolvedSourceNames,
  };
}

function chartMetricKeys(chart: ThemeCatalog['charts'][number]): string[] {
  return unique(chart.relatedRankingKeys ?? []);
}

/** ThemeCatalog の metric と全 chart を survey taxonomy へ決定的に接続する。 */
export function resolveThemeSurveyTaxonomy(
  catalog: ThemeCatalog,
  registry: MetricRegistry
): ThemeSurveyTaxonomy {
  const metrics = resolveSurveyTaxonomy(
    { metricKeys: catalog.metrics.map((metric) => metric.rankingKey) },
    registry
  );
  const charts = catalog.charts.map((chart): ThemeChartSurveyTaxonomy => {
    if (chart.componentType === 'markdown-section') {
      return {
        componentKey: chart.componentKey,
        componentType: chart.componentType,
        status: 'not-applicable',
        surveys: [],
        metricKeys: [],
        estatReferences: [],
        unresolvedMetricKeys: [],
        unresolvedEstatReferences: [],
      };
    }

    const metricKeys = unique([...chartMetricKeys(chart), ...collectChartDependencies(chart).metricRefs.map(ref => ref.metricKey)]);
    // Source surveys are resolved through each metric recipe, never chart-local API coordinates.
    const estatReferences: SurveyEstatReference[] = [];
    const resolution = resolveSurveyTaxonomy(
      { metricKeys, estatReferences },
      registry
    );
    const hasReferences = metricKeys.length > 0 || estatReferences.length > 0;
    const onlyNotApplicable =
      resolution.notApplicableMetricKeys.length > 0 &&
      resolution.notApplicableMetricKeys.length === metricKeys.length &&
      estatReferences.length === 0;

    return {
      componentKey: chart.componentKey,
      componentType: chart.componentType,
      status:
        resolution.surveys.length > 0
          ? 'resolved'
          : onlyNotApplicable
            ? 'not-applicable'
            : hasReferences
              ? 'unresolved'
              : 'missing-lineage',
      surveys: resolution.surveys,
      metricKeys,
      estatReferences,
      unresolvedMetricKeys: resolution.unresolvedMetricKeys,
      unresolvedEstatReferences: resolution.unresolvedEstatReferences,
    };
  });

  const metricGroups = (catalog.metricGroups ?? []).map((group): ThemeChartSurveyTaxonomy => {
    const metricKeys = unique(group.rankingKeys);
    const resolution = resolveSurveyTaxonomy({ metricKeys }, registry);
    return {
      componentKey: group.key,
      componentType: 'metric-group',
      status: metricKeys.length === 0
        ? 'missing-lineage'
        : resolution.unresolvedMetricKeys.length > 0
          ? 'unresolved'
          : resolution.surveys.length > 0 ? 'resolved' : 'not-applicable',
      surveys: resolution.surveys,
      metricKeys,
      estatReferences: [],
      unresolvedMetricKeys: resolution.unresolvedMetricKeys,
      unresolvedEstatReferences: [],
    };
  });

  return {
    themeKey: catalog.key,
    surveys: dedupeSurveys([
      ...metrics.surveys,
      ...charts.flatMap((chart) => chart.surveys),
      ...metricGroups.flatMap((group) => group.surveys),
    ]),
    metrics,
    charts,
    metricGroups,
  };
}

function splitReferenceValues(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(splitReferenceValues);
  if (typeof value !== 'string') return [];
  return value
    .split(/[+|,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function splitStatsDataIds(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(splitStatsDataIds);
  if (typeof value !== 'string') return [];
  return value
    .split(/[/+|,]/)
    .map((item) => item.trim())
    .filter((item) => /^\d{10,}$/.test(item));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function nestedRecords(
  source: Record<string, unknown>
): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (!isRecord(value)) return;
    records.push(value);
    for (const child of Object.values(value)) visit(child);
  };
  visit(source);
  return records;
}

/** blog chart source.json から taxonomy が読む参照だけを決定的に抽出する。 */
export function extractBlogChartSourceReferences(
  sourceData: unknown
): BlogChartSourceReferences {
  if (!isRecord(sourceData)) {
    return {
      rankingKeys: [],
      statsDataIds: [],
      estatReferences: [],
      sourceNames: [],
    };
  }

  const nested = nestedRecords(sourceData);
  const rankingKeys = unique([
    ...nested.flatMap((item) => splitReferenceValues(item.metricKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.metricKeys)),
    ...nested.flatMap((item) => splitReferenceValues(item.rankingKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.rankingKeys)),
    ...nested.flatMap((item) => splitReferenceValues(item.xKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.yKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.xRankingKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.yRankingKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.secondaryRankingKey)),
    ...nested.flatMap((item) => splitReferenceValues(item.base)),
    ...nested.flatMap((item) => splitReferenceValues(item.pair)),
    ...nested.flatMap((item) =>
      isRecord(item.constituents)
        ? Object.values(item.constituents).flatMap(splitReferenceValues)
        : []
    ),
    ...nested.flatMap((item) => splitReferenceValues(item.derivedFrom)),
    ...[
      ...JSON.stringify(sourceData).matchAll(
        /(?:r2:)?app\/ranking\/([^/"\s{}]+)\//g
      ),
    ].map((match) => match[1]),
    ...[
      ...JSON.stringify(sourceData).matchAll(
        /(?:r2:)?app\/stats\/([^/"\s{}]+)\//g
      ),
    ].map((match) => match[1]),
  ]).filter((item) => !item.includes('/') && !item.includes(':'));

  const estatReferences: SurveyEstatReference[] = [];
  for (const item of nested) {
    const ids = [...splitStatsDataIds(item.statsDataId), ...splitStatsDataIds(item.statsDataIds)];
    const params = isRecord(item.params) ? item.params : null;
    const cdCat01 =
      typeof item.cdCat01 === 'string'
        ? item.cdCat01
        : typeof params?.cdCat01 === 'string'
          ? params.cdCat01
          : undefined;
    for (const statsDataId of ids) {
      estatReferences.push({ statsDataId, ...(cdCat01 ? { cdCat01 } : {}) });
    }
  }
  const statsDataIds = unique(
    estatReferences.map((reference) => reference.statsDataId)
  );
  const sourceNames = unique(
    nested.flatMap((item) => splitReferenceValues(item.sourceName))
  );

  return { rankingKeys, statsDataIds, estatReferences, sourceNames };
}

/**
 * 図の記録が調査そのものを名指ししている `displaySources` (記事末尾の出典と同じ欄) を master の調査へ解く。
 * `surveyId` を優先し、無い行は原典名の辞書、その次に master の調査名との完全一致で引く。
 */
function displaySourceSurveys(sourceData: Record<string, unknown>): ProvenanceSurvey[] {
  if (!Array.isArray(sourceData.displaySources)) return [];
  return sourceData.displaySources.filter(isRecord).flatMap(({ surveyId, label }) => {
    if (typeof surveyId === 'string') return getSurveyTaxonomyEntries([surveyId]);
    if (typeof label !== 'string') return [];
    const id = resolveSurveyIdBySourceName(label) ?? [...MASTER_BY_ID.values()].find((survey) => survey.name === label)?.id;
    return id ? getSurveyTaxonomyEntries([id]) : [];
  });
}

/**
 * R2 のパスにまとめて書いた指標 (波括弧で並べた `{a,b}` と、市区町村ランキングの `<key>`) を registry の指標キーへ開く。
 * registry に無いものは返さない。`*-annual-income` のような書き方は別の調査の指標も拾うので開かず、
 * source.json の `displaySources` に調査を書く (`display-sources-backfill.json`)。
 */
function pathMetricKeys(sourceData: Record<string, unknown>, registry: MetricRegistry): string[] {
  const segments = [
    ...JSON.stringify(sourceData).matchAll(/app\/(?:municipalities\/ranking|ranking|stats)\/([^/"\s]+)\//g),
  ].map((match) => match[1]);
  return unique(
    segments.flatMap((segment) => {
      const names = /^\{.*\}$/.test(segment) ? segment.slice(1, -1).split(',') : [segment];
      return names.filter((name) => registry[name]);
    })
  );
}

/** blog chart source.json 1 件を survey taxonomy へ接続する。 */
export function resolveBlogChartSurveyTaxonomy(
  sourceData: unknown,
  registry: MetricRegistry
): BlogChartSurveyTaxonomy {
  if (!isRecord(sourceData)) {
    return {
      kind: null,
      status: 'missing-lineage',
      surveys: [],
      references: {
        rankingKeys: [],
        statsDataIds: [],
        estatReferences: [],
        sourceNames: [],
      },
      unresolvedMetricKeys: [],
      unresolvedEstatReferences: [],
      unresolvedSourceNames: [],
    };
  }
  const kind = typeof sourceData.kind === 'string' ? sourceData.kind : null;
  const references = extractBlogChartSourceReferences(sourceData);
  if (
    sourceData.surveyScope === 'not-applicable' &&
    typeof sourceData.surveyScopeReason === 'string' &&
    sourceData.surveyScopeReason.trim().length >= 10
  ) {
    return {
      kind,
      status: 'not-applicable',
      surveys: [],
      references,
      unresolvedMetricKeys: [],
      unresolvedEstatReferences: [],
      unresolvedSourceNames: [],
    };
  }
  if (kind && NON_SURVEY_BLOG_KINDS.has(kind)) {
    return {
      kind,
      status: 'not-applicable',
      surveys: [],
      references,
      unresolvedMetricKeys: [],
      unresolvedEstatReferences: [],
      unresolvedSourceNames: [],
    };
  }
  if (kind === 'manual' && references.sourceNames.length === 0) {
    return {
      kind,
      status: 'not-applicable',
      surveys: [],
      references,
      unresolvedMetricKeys: [],
      unresolvedEstatReferences: [],
      unresolvedSourceNames: [],
    };
  }
  const resolution = resolveSurveyTaxonomy(
    {
      metricKeys: references.rankingKeys,
      estatReferences: references.estatReferences,
      sourceNames: references.sourceNames,
    },
    registry
  );
  const hasReferences =
    references.rankingKeys.length > 0 ||
    references.estatReferences.length > 0 ||
    references.sourceNames.length > 0;
  // 指標が「統計調査ではない」と理由付きで宣言していれば、同じ指標の原典名が辞書に無くても対象外
  const onlyNotApplicable =
    resolution.notApplicableMetricKeys.length > 0 &&
    resolution.notApplicableMetricKeys.length ===
      references.rankingKeys.length &&
    references.estatReferences.length === 0;
  if (resolution.surveys.length === 0 && !onlyNotApplicable) {
    const named = displaySourceSurveys(sourceData);
    const surveys =
      named.length > 0
        ? dedupeSurveys(named)
        : resolveSurveyTaxonomy({ metricKeys: pathMetricKeys(sourceData, registry) }, registry).surveys;
    if (surveys.length > 0) {
      return {
        kind,
        status: 'resolved',
        surveys,
        references,
        unresolvedMetricKeys: [],
        unresolvedEstatReferences: [],
        unresolvedSourceNames: [],
      };
    }
  }
  return {
    kind,
    status:
      resolution.surveys.length > 0
        ? 'resolved'
        : onlyNotApplicable
          ? 'not-applicable'
          : hasReferences
            ? 'unresolved'
            : 'missing-lineage',
    surveys: resolution.surveys,
    references,
    unresolvedMetricKeys: resolution.unresolvedMetricKeys,
    unresolvedEstatReferences: resolution.unresolvedEstatReferences,
    unresolvedSourceNames: resolution.unresolvedSourceNames,
  };
}
