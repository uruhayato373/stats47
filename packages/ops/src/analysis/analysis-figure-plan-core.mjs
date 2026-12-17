/**
 * 図の割り当て (--plan-figures) の単位を決める純粋関数。モデルを呼ばない。
 * 単位は「主張」ではなく「読者が 1 枚で読む比較」。同じ結果の配列を根にする主張は 1 つの比較にまとめ、
 * 頑健性の確認 (人口の下限を変えた何通りか) も 1 つの比較として 1 枚で読ませる。
 * 図の割り当てはこの比較の数を超えず、1 枚の図は複数の主張を支えてよい (台帳の figures[].supports)。
 */
import { figureShapeErrors } from "./analysis-cycle-core.mjs";

const root = (path) => String(path ?? "").split(".")[0];
export const ROBUSTNESS_KEY = "robustness";

/** 結果の根の値が描く値の数。配列は行の数、オブジェクトは項目の数 */
function sizeOf(value) {
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") return Object.keys(value).length;
  return value === undefined ? 0 : 1;
}

/**
 * 主張と頑健性の視点から、比較の一覧を作る。
 * @returns {{ key: string, rows: string, claims: string[], values: number, robustness: boolean }[]}
 */
export function figureComparisons({ analysis, summary }) {
  const byRoot = new Map();
  const add = (rows, claim, robustness) => {
    const entry = byRoot.get(rows) ?? { key: rows, rows, claims: [], values: sizeOf(summary?.[rows]), robustness: false };
    if (claim) entry.claims.push(claim);
    entry.robustness ||= robustness;
    byRoot.set(rows, entry);
  };
  for (const claim of analysis.claims ?? []) add(root(claim.value), claim.value, false);
  const robustness = (analysis.viewpoints ?? []).find((row) => row.layer === ROBUSTNESS_KEY && row.status !== "na");
  if (robustness?.evidence) add(root(robustness.evidence), null, true);
  return [...byRoot.values()];
}

/**
 * Codex が返した図の割り当てを台帳へ入れる前に止める。
 * - 図は比較の数まで (1 つの比較を複数の図に割らない)
 * - 頑健性の確認は 1 枚
 * - 値が 1 つだけの棒・同じ行を分けた棒は図の検査 (FIG-SINGLE-VALUE・FIG-SPLIT-ROWS) と同じ規則で止める
 */
export function planFigureErrors({ planned, comparisons, summary, analysis }) {
  const errors = [];
  if (planned.length > comparisons.length) errors.push(`FIG-TOO-MANY: 図 ${planned.length} 枚が比較の数 ${comparisons.length} を超える。読者が 1 枚で読む比較ごとに 1 枚にする`);
  const robustRows = new Set(comparisons.filter((c) => c.robustness).map((c) => c.rows));
  const robustFigures = planned.filter((figure) => robustRows.has(figure.chart?.rows));
  if (robustFigures.length > 1) errors.push(`FIG-ROBUSTNESS-SPLIT: 頑健性の確認が ${robustFigures.length} 枚に割れている (1 枚にまとめる): ${robustFigures.map((f) => f.id).join("・")}`);
  const values = new Set((analysis.claims ?? []).map((claim) => claim.value));
  for (const figure of planned) {
    if (!figure.chart) errors.push(`FIG-NO-CHART: chart が無い: ${figure.id}`);
    for (const support of figure.supports ?? []) if (!values.has(support)) errors.push(`FIG-UNKNOWN-CLAIM: supports が主張に無い (${support}): ${figure.id}`);
  }
  errors.push(...figureShapeErrors({ figures: planned.map((figure) => ({ ...figure, analysis: analysis.id })), summary }));
  return errors;
}
