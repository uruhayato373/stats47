export const BUSINESS_PLAN_MEASUREMENT_STATUSES = [
  'measured',
  'partially-measured',
  'not-instrumented',
  'manual',
] as const;

export type BusinessPlanMeasurementStatus =
  (typeof BUSINESS_PLAN_MEASUREMENT_STATUSES)[number];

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
