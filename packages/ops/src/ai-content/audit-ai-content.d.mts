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
/** 公開中 (または手元) の解説を 1 行読む */
export function loadRow(opts: { key: string; fromFile?: string }): Promise<Record<string, unknown>>;
/** 数値の照合に使う観測値の文脈。取れなければ null */
export function loadValueContext(opts: { key: string; yearCode: unknown }): Promise<unknown>;
