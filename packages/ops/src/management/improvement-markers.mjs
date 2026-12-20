/**
 * 改善施策の台帳 (improvements) の行に書く記法のうち、複数の読み手が同じ判定を使うもの。
 * 計測サイクルの adapter と、領域と構えの検査 (strategy-lanes.cjs) が共有する (別に正規表現を書くと片方だけ変わる)。
 */

/** 機械判定から外した行の記法 (理由と代わりの判定手順を同じ行に書く) */
export const OUT_OF_SCOPE_MARKER = /効果判定エンジン対象外\*{0,2}\s*[:：]\s*\S/;

const KPI_MARKER = /\[kpi:\s*([^\]]+)\]/i;
const TARGET_MARKER = /\[target:\s*[^\]]+\]/i;
/** improvements.md のタイトルにある `[kpi: a, b]` の id 列。目印が無ければ null。 */
export function parseKpiMarker(title) {
  const m = String(title ?? '').match(KPI_MARKER);
  return m ? m[1].split(',').map((id) => id.trim().toLowerCase()).filter(Boolean) : null;
}

/** improvements.md の 6 列表から ID・タイトル・Status・Metric を取る。 */
export function parseImprovementRows(text) {
  const out = [];
  let tierLabel = "";
  String(text ?? '').replace(/\r\n/g, '\n').split('\n').forEach((ln, i) => {
    if (/^## /.test(ln)) tierLabel = /^## Tier /.test(ln) ? ln.slice(3) : "";
    if (!tierLabel || !ln.startsWith('|')) return;
    const cells = ln.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length !== 6 || cells[0] === 'ID' || /^[-:\s]+$/.test(cells[0])) return;
    out.push({
      tierLabel, owner: cells[4], id: cells[0],
      title: cells[1],
      status: cells[2],
      due: cells[3],
      metric: cells[5],
      kpis: parseKpiMarker(cells[1]),
      hasTarget: TARGET_MARKER.test(cells[1]),
      outOfScope: OUT_OF_SCOPE_MARKER.test(cells[1]),
      line: i + 1,
    });
  });
  return out;
}
