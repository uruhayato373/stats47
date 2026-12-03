/** audit-ai-content.mjs の型 (TS のテストから読むため。使う関数だけ) */
export interface AuditFinding {
  level: "blocker" | "warn";
  code: string;
  msg: string;
}
export function auditRow(
  row: Record<string, unknown>,
  options?: { hasPublishedNational?: boolean; valueContext?: unknown },
): { rankingKey: string; blockers: AuditFinding[]; warns: AuditFinding[]; ok: boolean };
