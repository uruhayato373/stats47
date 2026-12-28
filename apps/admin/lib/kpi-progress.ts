/** KPI の値の読み方。「計測できているか (status)」と「目標・前の期間に対してどうか」を別々に出すための純関数 */

type KpiValue = { value: string | null; previous: string | null; target: { value: number } | null };

/** 比べた相手からの増減率 (%)。どちらかが数値でなければ null */
export function kpiChange(n: Pick<KpiValue, "value" | "previous">): number | null {
  const now = Number.parseFloat(n.value ?? "");
  const prev = Number.parseFloat(n.previous ?? "");
  if (!Number.isFinite(now) || !Number.isFinite(prev) || prev === 0) return null;
  return ((now - prev) / Math.abs(prev)) * 100;
}

/** 目標に対する達成率 (%、切り捨て。99.9% を達成と読ませない)。目標か値が無ければ null */
export function targetRate(n: Pick<KpiValue, "value" | "target">): number | null {
  const now = Number.parseFloat(n.value ?? "");
  if (!n.target || n.target.value <= 0 || !Number.isFinite(now)) return null;
  return Math.floor((now / n.target.value) * 100);
}

export const signedPercent = (pct: number) => `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
