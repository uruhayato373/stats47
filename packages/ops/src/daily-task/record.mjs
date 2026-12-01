/**
 * 日次タスク (daily-task.mjs) の記録の置き場。1 回の実行で 1 行を足す (JSON Lines)。
 * 管理画面 apps/admin (/ops/mac-schedule) もこれを import するので、node の API を持たない。
 *
 * 1 行の形:
 *   { schemaVersion, at, finishedAt, mode: 'auto' | 'manual', slots: [{ id, occurrence }],
 *     steps: [{ id, label, ok, rc, detail, seconds }], notices: string[], summary: object | null, ok, notification, error? }
 */
export const RECORD_DIR = '.local/daily-task';
export const RECORD_FILE = `${RECORD_DIR}/runs.jsonl`;
