import type {
  GeoAnalysis,
  GeoContentLifecycle,
  GeoContentSurfaceStatus,
  GeoLaunchPlan,
  GeoLaunchRole,
  GeoNoteProduct,
} from '../geo/types';

/** 旧名の別名 (移行用。読み手を新名へ付け替えたら消す)。 */
export type BusinessPlanGeoContentSurfaceStatus = GeoContentSurfaceStatus;
export type BusinessPlanGeoLaunchRole = GeoLaunchRole;
export type BusinessPlanGeoLaunchPlan = GeoLaunchPlan;
export type BusinessPlanGeoContentLifecycle = GeoContentLifecycle;
export type BusinessPlanM1Analysis = GeoAnalysis;
export type BusinessPlanM1NoteProduct = GeoNoteProduct;

export const BUSINESS_PLAN_DECISION_STATUSES = [
  'adopted',
  'adapted',
  'deferred',
  'rejected',
] as const;

export type BusinessPlanDecisionStatus =
  (typeof BUSINESS_PLAN_DECISION_STATUSES)[number];

export const BUSINESS_PLAN_WORK_STATUSES = [
  'ready',
  'in-progress',
  'blocked',
  'gated',
  'candidate',
] as const;

export type BusinessPlanWorkStatus =
  (typeof BUSINESS_PLAN_WORK_STATUSES)[number];

export const BUSINESS_PLAN_MEASUREMENT_STATUSES = [
  'measured',
  'partially-measured',
  'not-instrumented',
  'manual',
] as const;

export type BusinessPlanMeasurementStatus =
  (typeof BUSINESS_PLAN_MEASUREMENT_STATUSES)[number];

export interface BusinessPlanSource {
  readonly title: string;
  readonly subtitle: string;
  readonly sourcePath: string;
  readonly sourceSha256: string;
  readonly sourcePages: number;
  readonly sourceCheckedAt: string;
  readonly planPeriod: string;
  readonly note: string;
}

export interface BusinessPlanDecision {
  readonly chapter: number;
  readonly title: string;
  readonly status: BusinessPlanDecisionStatus;
  readonly summary: string;
  readonly rationale: string;
  readonly canonicalPaths: readonly string[];
  readonly owners: readonly string[];
  readonly skills: readonly string[];
  readonly metricIds: readonly string[];
}

export interface BusinessPlanDocument {
  readonly id: string;
  readonly title: string;
  readonly path: string;
  readonly role: string;
  readonly owner: string;
}

/**
 * 計測→記録→改善サイクルで舵取りに使う KPI ツリーの階層。
 * nsm は月次で見る最終成果、driver は週次で動かす駆動 KPI、guardrail は悪化させてはいけない守りの指標。
 * 施策 (.claude/todo/improvements.md の `[kpi: id]`) と戦略レーン表の KPI 列は kpiTier を持つ metric だけを参照できる。
 */
export const BUSINESS_PLAN_KPI_TIERS = ['nsm', 'driver', 'guardrail'] as const;

export type BusinessPlanKpiTier = (typeof BUSINESS_PLAN_KPI_TIERS)[number];

export interface BusinessPlanMetric {
  readonly id: string;
  readonly label: string;
  readonly role: 'north-star' | 'input' | 'guardrail' | 'hypothesis';
  /** KPI ツリーに載せる metric だけが持つ。無いものは事業計画上の仮説・参考指標 */
  readonly kpiTier?: BusinessPlanKpiTier;
  readonly cadence: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  readonly source: string;
  readonly measurementStatus: BusinessPlanMeasurementStatus;
  readonly targetM3?: number;
  readonly targetM6?: number;
  readonly targetM12?: number;
  /**
   * 週次 KPI 表に出す目標。期日 (ISO 週) と根拠の計算式を必ず持つ (evidence-based-judgment 状況4)。
   * 根拠が揃わない KPI は持たない。M3/M6/M12 は起点が定義されていないので KPI 表には使わない。
   */
  readonly kpiTarget?: { readonly value: number; readonly dueWeek: string; readonly basis: string };
  readonly unit: string;
  readonly note: string;
}

export interface BusinessPlanEvent {
  readonly id: string;
  readonly label: string;
  readonly canonicalEvent: string | null;
  readonly status: BusinessPlanMeasurementStatus;
  readonly owner: string;
  readonly implementationPath: string;
  readonly note: string;
}

export interface BusinessPlanInitiative {
  readonly id: string;
  readonly title: string;
  readonly wave: 'foundation' | 'pilot' | 'scale' | 'demand-gated';
  readonly status: BusinessPlanWorkStatus;
  readonly owner: string;
  readonly skills: readonly string[];
  readonly deliverables: readonly string[];
  readonly readinessGate: string;
  readonly metricIds: readonly string[];
}

export interface BusinessPlanPilotSpec {
  readonly id: string;
  readonly contentId: string;
  readonly question: string;
  readonly geography: string;
  readonly dataRefs: readonly {
    readonly kind: 'metric' | 'gis' | 'open-data';
    readonly id: string;
    readonly role: string;
  }[];
  readonly existingAssets: readonly string[];
  readonly method: readonly string[];
  readonly outputChannels: readonly string[];
  readonly qualityGates: readonly string[];
  readonly owner: string;
  readonly status: BusinessPlanWorkStatus;
}

export interface BusinessPlanContentOpportunity {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly geography: string;
  readonly primaryRevenue: string;
  readonly status: BusinessPlanWorkStatus;
  readonly pilotOrder?: number;
}

export interface BusinessPlanChannelIdea {
  readonly id: string;
  readonly title: string;
  readonly format: string;
  readonly linkPolicy: string;
  readonly status: BusinessPlanWorkStatus;
}

export interface BusinessPlanProductIdea {
  readonly id: string;
  readonly month: number;
  readonly title: string;
  readonly priceYen: number;
  readonly status: BusinessPlanWorkStatus;
}

export interface BusinessPlanM1Route {
  readonly path: string;
  readonly title: string;
  readonly status: BusinessPlanWorkStatus;
  readonly searchVisibility: 'noindex' | 'index-gated' | 'index';
  readonly acceptance: readonly string[];
}

export interface BusinessPlanM1XPost {
  readonly id: string;
  readonly contentKey: string;
  readonly title: string;
  /** 入口・複合分析・方法・意思決定を混在させない投稿クラス。 */
  readonly geoRole: 'baseline' | 'cross-analysis' | 'method' | 'decision';
  /** 投稿が根拠にする分析。複数指定は方法比較・横断導線だけに使う。 */
  readonly analysisIds: readonly string[];
  /** 地図の色と値パネルに使う、分析snapshot内の実在metric。 */
  readonly claimMetricKey: string;
  readonly template:
    | 'shock'
    | 'versus'
    | 'question'
    | 'paradox'
    | 'number'
    | 'angle-experience'
    | 'angle-howto';
  readonly caption: string;
  readonly scheduledAt: string;
  readonly canonicalUrl: string;
  readonly campaign: string;
  readonly imageKind: 'ranking-card' | 'tile-map' | 'geo-insight-card';
  readonly mediaKey: string;
  /** 投稿ごとに生成するローカルR2素材。register時はcatalog既定値より優先する。 */
  readonly mediaPath: string;
  readonly metricKeys: readonly string[];
  readonly visual: {
    readonly description: string;
    readonly mapMode:
      | 'baseline-choropleth'
      | 'derived-choropleth'
      | 'focus';
    readonly highlightAreaCodes: readonly string[];
    readonly panelKind:
      | 'selected-values'
      | 'statement'
      | 'method'
      | 'layers';
    readonly panelLabel: string;
    readonly panelItems?: readonly string[];
  };
  readonly status: BusinessPlanWorkStatus;
}

export interface BusinessPlanM1Task {
  readonly id: string;
  readonly workstream:
    'site' | 'data' | 'x' | 'note' | 'measurement' | 'release';
  readonly title: string;
  readonly status: BusinessPlanWorkStatus;
  readonly owner: string;
  readonly deliverablePath: string;
  readonly doneWhen: string;
}

export interface BusinessPlanM1ExecutionPlan {
  readonly month: '2026-09';
  readonly objective: string;
  readonly routes: readonly BusinessPlanM1Route[];
  /** 後方互換の初回分析。新規実装は analyses を参照する。 */
  readonly analysis: BusinessPlanM1Analysis;
  readonly analyses: readonly BusinessPlanM1Analysis[];
  readonly xPosts: readonly BusinessPlanM1XPost[];
  readonly noteProducts: readonly BusinessPlanM1NoteProduct[];
  readonly eventIds: readonly string[];
  readonly tasks: readonly BusinessPlanM1Task[];
  readonly releaseGates: readonly string[];
}

export interface BusinessPlanCatalog {
  readonly id: string;
  readonly version: string;
  readonly source: BusinessPlanSource;
  readonly vision: string;
  readonly tagline: string;
  readonly principles: readonly string[];
  readonly revenueLayers: readonly string[];
  readonly priorityThemes: readonly string[];
  readonly decisions: readonly BusinessPlanDecision[];
  readonly documents: readonly BusinessPlanDocument[];
  readonly metrics: readonly BusinessPlanMetric[];
  readonly events: readonly BusinessPlanEvent[];
  readonly initiatives: readonly BusinessPlanInitiative[];
  readonly pilotSpecs: readonly BusinessPlanPilotSpec[];
  readonly contentOpportunities: readonly BusinessPlanContentOpportunity[];
  readonly geoContentLifecycle: readonly BusinessPlanGeoContentLifecycle[];
  readonly xIdeas: readonly BusinessPlanChannelIdea[];
  readonly noteProducts: readonly BusinessPlanProductIdea[];
  readonly m1: BusinessPlanM1ExecutionPlan;
}
