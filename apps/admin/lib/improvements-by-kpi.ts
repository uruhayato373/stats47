import { parseKpiMarker } from "@stats47/ops/management/improvement-markers.mjs";
/**
 * 効果の判定待ち (improvements.md の行) を KPI ごとに束ねる。React にもファイルにも依存しない純モジュール。
 * 所属は各行のタイトルの `[kpi: <id>]` から読む (台帳が正本・DG079 で必須)。週次の計測サイクルが持つ
 * 結線の写しは使わない (その週に足した行が、次の計測まで「未設定」に見えるのを避ける)。
 */

/** KPI ツリーに無い id・タグの無い行を入れるグループの id */
export const NO_KPI = "none";

export function kpiIdOf(title: string): string | null {
  return parseKpiMarker(title)?.[0] ?? null;
}

export interface KpiGroup<Row, Node> {
  /** KPI の id。未設定のグループは NO_KPI */
  id: string;
  /** KPI ツリーの node。未設定のグループは null */
  node: Node | null;
  rows: Row[];
}

/**
 * KPI ツリーの並び順でグループにする。行の無い KPI は出さない。
 * タグの無い行とツリーに無い id の行は、最後の未設定グループに入れる (行を落とさない)。
 */
export function groupImprovementsByKpi<Row extends { title: string }, Node extends { id: string }>(
  rows: readonly Row[],
  nodes: readonly Node[],
): KpiGroup<Row, Node>[] {
  const known = new Set(nodes.map((n) => n.id));
  const byId = new Map<string, Row[]>();
  for (const row of rows) {
    const id = kpiIdOf(row.title);
    const key = id && known.has(id) ? id : NO_KPI;
    byId.set(key, [...(byId.get(key) ?? []), row]);
  }
  const groups: KpiGroup<Row, Node>[] = nodes
    .filter((n) => byId.has(n.id))
    .map((n) => ({ id: n.id, node: n, rows: byId.get(n.id) ?? [] }));
  const rest = byId.get(NO_KPI);
  return rest ? [...groups, { id: NO_KPI, node: null, rows: rest }] : groups;
}
