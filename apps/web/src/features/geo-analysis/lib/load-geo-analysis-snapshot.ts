import 'server-only';

import { PREFECTURE_AREA_CODE_RE } from '@stats47/area';
import { PREFECTURE_COUNT } from '@stats47/area/area-code';
import { SNOW_DESIGNATION_SOURCE } from '@stats47/data-configs/theme-catalog';
import {
  DISTRICT_CHANGE_DATA_VERSION,
  DISTRICT_CHANGE_PRIMARY_METRIC_KEY,
  FLOOD_ARCHIVES,
  LOW_ELEVATION_DATA_VERSION,
  LOW_ELEVATION_PRIMARY_METRIC_KEY,
  parseGeoLandslideSnapshot,
  type GeoAnalysisEvidenceManifest,
} from '@stats47/gis';
import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import {
  GEO_CROSS_ANALYSIS_CONFIGS,
  type GeoAnalysisSnapshot,
  type GeoCrossAnalysisSlug,
} from './geo-cross-analysis';
import { validPublicFacilityRows } from './geo-public-facility-evidence';
import {
  GEO_AREA_CODES,
  isTimestamp,
  matchesGeoArtifact,
} from './geo-runtime-contract';
import { loadGeoAnalysisManifest } from './load-geo-analysis-evidence';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

export function parseGeoAnalysisSnapshot(
  value: unknown,
  expectedSlug: GeoCrossAnalysisSlug
): GeoAnalysisSnapshot | null {
  if (expectedSlug === 'population-landslide-exposure') return parseGeoLandslideSnapshot(value);
  if (!isRecord(value)) return null;
  if (
    value.schemaVersion !== 1 ||
    value.slug !== expectedSlug ||
    value.geography !== 'prefecture' ||
    !isTimestamp(value.generatedAt) ||
    typeof value.dataVersion !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.question !== 'string' ||
    typeof value.primaryMetricKey !== 'string' ||
    !Array.isArray(value.metrics) ||
    !Array.isArray(value.rows) ||
    value.rows.length !== PREFECTURE_COUNT ||
    !isStringArray(value.method) ||
    value.method.length === 0 ||
    !Array.isArray(value.sources) ||
    value.sources.length === 0 ||
    !isStringArray(value.caveats) ||
    !isRecord(value.summary) ||
    !isRecord(value.dataQuality)
  ) {
    return null;
  }

  const metricsValid = value.metrics.every(
    (metric) =>
      isRecord(metric) &&
      typeof metric.key === 'string' &&
      typeof metric.label === 'string' &&
      typeof metric.unit === 'string' &&
      ['integer', 'decimal1', 'percent1', 'signedPercent1'].includes(
        String(metric.format)
      ) &&
      typeof metric.description === 'string'
  );
  const metricKeys = new Set(
    value.metrics
      .filter(isRecord)
      .map((metric) => metric.key)
      .filter((key): key is string => typeof key === 'string')
  );
  const areaCodes = new Set<string>();
  const rowsValid = value.rows.every((row) => {
    if (
      !isRecord(row) ||
      typeof row.areaCode !== 'string' ||
      !PREFECTURE_AREA_CODE_RE.test(row.areaCode) ||
      typeof row.areaName !== 'string' ||
      typeof row.rank !== 'number' ||
      !Number.isInteger(row.rank) ||
      row.rank < 1 ||
      row.rank > 47 ||
      !isRecord(row.values) ||
      areaCodes.has(row.areaCode)
    ) {
      return false;
    }
    areaCodes.add(row.areaCode);
    const rowValues = row.values;
    if (
      !Object.values(rowValues).every(
        (item) =>
          item === null || (typeof item === 'number' && Number.isFinite(item))
      )
    )
      return false;
    return [...metricKeys].every((key) => {
      const metricValue = rowValues[key];
      return (
        metricValue === null ||
        (typeof metricValue === 'number' && Number.isFinite(metricValue))
      );
    });
  });
  const sourcesValid = value.sources.every(
    (source) =>
      isRecord(source) &&
      typeof source.name === 'string' &&
      typeof source.url === 'string' &&
      typeof source.datasetId === 'string' &&
      typeof source.version === 'string' &&
      typeof source.license === 'string'
  );

  if (
    !metricsValid ||
    value.metrics.length === 0 ||
    metricKeys.size !== value.metrics.length ||
    !metricKeys.has(value.primaryMetricKey) ||
    !rowsValid ||
    !sourcesValid ||
    value.summary.observationCount !== PREFECTURE_COUNT ||
    value.dataQuality.expectedAreas !== PREFECTURE_COUNT ||
    value.dataQuality.actualAreas !== PREFECTURE_COUNT ||
    !Array.isArray(value.dataQuality.missingAreaCodes) ||
    value.dataQuality.missingAreaCodes.length !== 0
  ) {
    return null;
  }
  if (
    !Number.isFinite(value.summary.medianValue) ||
    ![value.summary.topAreaCodes, value.summary.bottomAreaCodes].every(
      (codes) =>
        isStringArray(codes) &&
        codes.length > 0 &&
        new Set(codes).size === codes.length &&
        codes.every((code) => GEO_AREA_CODES.includes(code))
    ) ||
    !isRecord(value.dataQuality.inputCounts) ||
    !Object.keys(value.dataQuality.inputCounts).length ||
    !Object.values(value.dataQuality.inputCounts).every(
      (count) =>
        typeof count === 'number' && Number.isSafeInteger(count) && count >= 0
    ) ||
    typeof value.dataQuality.coverageNote !== 'string'
  )
    return null;

  // 別分析や旧県別併置snapshotを新しい空間分析の説明と混ぜない。
  const primaryMetricKeys = {
    'population-snow-designation': 'designatedCenterPopulationShare',
    'population-land-price': 'risingDecliningPointShare',
    'population-flood-risk': 'floodExposureShare2050',
    'population-station-access': 'stationAccessShare2050',
    'population-public-facility-access': 'administrativeWithin1000mShare2020',
    'population-low-elevation': LOW_ELEVATION_PRIMARY_METRIC_KEY,
    'population-district-change': DISTRICT_CHANGE_PRIMARY_METRIC_KEY,
  };
  if (value.primaryMetricKey !== primaryMetricKeys[expectedSlug]) return null;
  // 旧94件は河川区分10が欠落。manifestを使わない比較・area/themeにも配信しない。
  if (
    expectedSlug === 'population-flood-risk' &&
    (!isRecord(value.dataQuality.inputCounts) ||
      value.dataQuality.inputCounts.floodZipFiles !== FLOOD_ARCHIVES.length)
  )
    return null;

  if (expectedSlug === 'population-snow-designation' && value.dataVersion !== SNOW_DESIGNATION_SOURCE.dataVersion) return null;
  if (expectedSlug === 'population-low-elevation' && value.dataVersion !== LOW_ELEVATION_DATA_VERSION) return null;
  if (expectedSlug === 'population-district-change' && value.dataVersion !== DISTRICT_CHANGE_DATA_VERSION) return null;
  const snapshot = value as unknown as GeoAnalysisSnapshot;
  if (
    expectedSlug === 'population-public-facility-access' &&
    !validPublicFacilityRows(snapshot.rows)
  )
    return null;
  return snapshot;
}

export async function loadGeoAnalysisBundle(
  slug: GeoCrossAnalysisSlug
): Promise<{
  snapshot: GeoAnalysisSnapshot;
  manifest: GeoAnalysisEvidenceManifest;
} | null> {
  const config = GEO_CROSS_ANALYSIS_CONFIGS[slug];
  try {
    const value = await fetchFromR2AsJson<unknown>(
      `app/geo/${config.slug}/item.json`
    );
    const snapshot = parseGeoAnalysisSnapshot(value, slug);
    const manifest = await loadGeoAnalysisManifest(slug);
    if (
      !manifest ||
      !snapshot ||
      snapshot.generatedAt !== manifest.generatedAt ||
      !(await matchesGeoArtifact(value, manifest.aggregate, true))
    )
      return null;
    return { snapshot, manifest };
  } catch {
    return null;
  }
}

export async function loadGeoAnalysisSnapshot(
  slug: GeoCrossAnalysisSlug
): Promise<GeoAnalysisSnapshot | null> {
  return (await loadGeoAnalysisBundle(slug))?.snapshot ?? null;
}
