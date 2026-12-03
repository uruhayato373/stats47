/**
 * 行政向け商品の聞き取りの件数を、聞き取り台帳 data/products/admin-stat-interviews.json だけから導く。
 * ファイルは読まない (読むのは lib/server/strategy-gates.ts)。
 *
 * 行政向け商品の検証 (4 段階の検証順序) は 2026-11-14 のオーナー決定で廃止し、事業戦略の文書の表も消した。
 * 聞き取りは開始の条件ではないので、ここが出すのは聞き取りの件数と上限に達したかだけで、段階は出さない。
 * 台帳から導けない値は「未記録」と出し、0 に読み替えない。
 */

export const UNRECORDED = "未記録";

export interface AdminStatPilotProgress {
  /** 聞き取り件数 / 上限 (例: 0/3 件) */
  interviewCount: string;
  /** 次に聞き取りの扱いを決める時点 */
  nextDecision: string;
  /** 台帳の欠け (読めない・欄が無い・数えなかった記録) */
  gaps: string[];
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isFilled = (v: unknown): boolean => typeof v === "string" && v.trim() !== "";

const unrecorded = (gap: string): AdminStatPilotProgress => ({
  interviewCount: UNRECORDED,
  nextDecision: UNRECORDED,
  gaps: [gap],
});

/** @param ledger 聞き取り台帳の JSON。読めなければ null */
export function adminStatPilotProgress(ledger: unknown): AdminStatPilotProgress {
  if (!isRecord(ledger)) return unrecorded("聞き取り台帳を読めない");
  if (!Array.isArray(ledger.interviews)) return unrecorded("聞き取り台帳に interviews の配列が無い");

  const count = ledger.interviews.filter((i) => isRecord(i) && isFilled(i.interviewId) && isFilled(i.interviewedAt)).length;
  const dropped = ledger.interviews.length - count;
  const rawTarget = isRecord(ledger.gate) ? ledger.gate.targetInterviewCount : undefined;
  const target = typeof rawTarget === "number" && Number.isInteger(rawTarget) && rawTarget > 0 ? rawTarget : null;

  const nextDecision =
    target === null
      ? UNRECORDED
      : count >= target
        ? `聞き取りは上限の ${target} 件に達した。続けるかを決める`
        : `聞き取りが ${target} 件に達した時点で続けるかを決める (残り ${target - count} 件)`;

  return {
    interviewCount: target === null ? `${count} 件 (上限は${UNRECORDED})` : `${count}/${target} 件`,
    nextDecision,
    gaps: [
      ...(dropped ? [`ID か実施日が欠けた記録 ${dropped} 件は聞き取りに数えていない`] : []),
      ...(target === null ? ["聞き取りの上限 (gate.targetInterviewCount) が台帳に無い"] : []),
    ],
  };
}
