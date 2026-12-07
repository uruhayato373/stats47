import "server-only";

import {
  GEO_CONTENT_LIFECYCLE,
  GEO_LIFECYCLE_ALL_ANALYSES,
  type GeoWorkStatus,
} from "@stats47/data-configs/geo";
import { NOTE_ARTICLES } from "@stats47/ops/note/catalog";

import { fileExists, readJson, wrap, type Wrapped } from "./state-io";

export interface GisCatalogState {
  generatedAt: string;
  summary: {
    candidateCatalog: number;
    unionCatalog: number;
    registered: number;
    r2Acquired: number;
    registeredMissingR2: number;
    analysisSources: number;
    readyToAcquire: number;
    licenseReview: number;
    localOnly: number;
    sourceUrlComplete: number;
    complianceMismatches: number;
    totalR2Bytes: number;
  };
  items: Array<{
    dataId: string;
    name: string;
    geometryType: string | null;
    coverage: string | null;
    license: string | null;
    registered: boolean;
    publicationPolicy: string;
    state: string;
    usedInAnalyses: string[];
    compliance: {
      publicMirrorPolicyMismatch: boolean;
    };
    r2: {
      versions: string[];
      fileCount: number;
      totalBytes: number;
    };
  }>;
}

interface GeoEvidenceManifestState {
  schemaVersion: number;
  stages: Array<{ id: string; label: string; role: string }>;
  quality: {
    detailAreas: number;
    conservationChecks: number;
    stationGroups: number;
    populatedMeshes: number;
    accessibleMeshes: number;
    maxDetailBytes: number;
  };
}

export interface GeoAnalysisView {
  id: string;
  slug: string;
  title: string;
  status: GeoWorkStatus;
  dataKey: string;
  dataKind: "ranking" | "geo-snapshot";
  localSnapshotReady: boolean;
  expectedObservationCount: number;
  evidenceCheckedAt: string;
  analysisKind: "baseline" | "spatial-cross";
  sourceLayers: Array<{
    id: string;
    label: string;
    geometry: string;
    role: "calculation-input" | "context-only";
    usedInCalculation: boolean;
  }>;
  spatialOperations: string[];
  metricKeys: string[];
  evidenceManifestReady: boolean;
  evidenceStages: Array<{ id: string; label: string; role: string }>;
  detailAreas: number;
  conservationChecks: number;
  maxDetailBytes: number;
}

export interface GeoCatalogData {
  analyses: GeoAnalysisView[];
  /** 公開ライフサイクル。paidHasBody は note の記事台帳に本文があるか */
  lifecycle: Array<(typeof GEO_CONTENT_LIFECYCLE)[number] & { paidHasBody: boolean }>;
}

/** /content/geo の読み込み口。Geo 分析 (data/geo/analyses/) と公開ライフサイクルを `@stats47/data-configs/geo` から読む。 */
export function geoCatalogData(): GeoCatalogData {
  const noteByKey = new Map(NOTE_ARTICLES.map((article) => [article.key, article]));
  const analyses = GEO_LIFECYCLE_ALL_ANALYSES.map((analysis) => {
    const manifestPath = analysis.evidenceManifestKey
      ? `.local/r2/${analysis.evidenceManifestKey}`
      : null;
    const manifest =
      manifestPath && fileExists(manifestPath)
        ? readJson<GeoEvidenceManifestState>(manifestPath)
        : null;
    return {
      id: analysis.id,
      slug: analysis.slug,
      title: analysis.title,
      status: analysis.status,
      dataKey: analysis.r2Key ?? analysis.rankingKey ?? "未設定",
      dataKind: analysis.r2Key ? ("geo-snapshot" as const) : ("ranking" as const),
      localSnapshotReady: analysis.r2Key
        ? fileExists(`.local/r2/${analysis.r2Key}`)
        : Boolean(analysis.rankingKey),
      expectedObservationCount: analysis.expectedObservationCount,
      evidenceCheckedAt: analysis.evidenceCheckedAt,
      analysisKind: analysis.analysisKind,
      sourceLayers: analysis.sourceLayers.map((layer) => ({ ...layer })),
      spatialOperations: [...analysis.spatialOperations],
      metricKeys: [...analysis.metricKeys],
      evidenceManifestReady: manifest !== null,
      evidenceStages: manifest?.stages ?? [],
      detailAreas: manifest?.quality.detailAreas ?? 0,
      conservationChecks: manifest?.quality.conservationChecks ?? 0,
      maxDetailBytes: manifest?.quality.maxDetailBytes ?? 0,
    };
  });
  const lifecycle = GEO_CONTENT_LIFECYCLE.map((content) => {
    const article = content.paid ? noteByKey.get(content.paid.articleKey) : undefined;
    return { ...content, paidHasBody: article !== undefined && article.r2Body !== false };
  });
  return { analyses, lifecycle };
}

/** /data/gis の読み込み口。GIS の取得状況とライセンスのカタログを、ローカルの R2 写しから読む。 */
export function gisCatalogData(): Wrapped<GisCatalogState> {
  return wrap(() => readJson<GisCatalogState>(".local/r2/app/geo/data-catalog/items.json"));
}

export const geoWorkLabels: Record<GeoWorkStatus, string> = {
  ready: "実行可能",
  "in-progress": "進行中",
  blocked: "停止",
  gated: "開始条件待ち",
  candidate: "候補",
};
