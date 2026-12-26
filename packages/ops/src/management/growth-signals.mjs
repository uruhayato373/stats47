/**
 * レビューが次の優先工程を選ぶための、工程ごとの残り件数と効果判定の集計。
 * 件数と記録日だけを出し、優先順位・原因・効果の大きさは決めない (選ぶのは週次・月次レビュー)。
 * 読めない・形が違う入力は「未取得」と出す。0 件と混同すると、壊れた監査を「残り無し」と読んでしまう。
 */
const count = (list, pick = () => true) => {
  if (!Array.isArray(list)) throw Error("一覧が無い");
  return list.filter(pick).length;
};

/** id = 工程、dataset + file = 記録の置き場 (config/datasets.mjs の ID)、source = その場で計算する入力、pick = 残り件数。 */
export const signals = [
  { id: "A1", dataset: "search-growth.state", file: "candidates.json", label: "CTR改善候補の未判断", pick: d => count(d.candidates, c => c.type === "ctr-opportunity" && c.status === "pending") },
  { id: "A2", dataset: "blog.operations", file: "stale-data-years.json", label: "図の年が古い記事", pick: d => count(d.stale) },
  { id: "A4", dataset: "blog.operations", file: "remediation-queue.json", label: "必ず直す記事の残り", pick: d => d.summary.mustFixPending },
  { id: "A5", source: "query-overlap", label: "同じ検索語で重なる記事の組", pick: d => count(d.pairs, p => p.kind === "blog どうし") },
  { id: "B1", dataset: "blog.operations", file: "internal-link-audit.json", label: "切れた内部リンク", pick: d => count(d.broken) },
  { id: "C3", dataset: "estat.expansion-queue", file: "expansion-queue.json", label: "未生成の指標候補", pick: d => count(d.queue, q => q.status === "candidate") },
];

export function readSignals(load) {
  return signals.map(signal => {
    try {
      const data = load(signal);
      const n = signal.pick(data);
      if (!Number.isInteger(n) || !data.generatedAt) throw Error("形が違う");
      return { id: signal.id, label: signal.label, count: n, at: data.generatedAt.slice(0, 10) };
    } catch {
      return { id: signal.id, label: signal.label, count: null, at: null };
    }
  });
}

/** 効果判定をラベルごとに数え、動いた施策の ID を出す。判定が無い週は null (0 件とは別)。 */
export function summarizeVerdicts(file) {
  if (!Array.isArray(file?.verdicts)) return null;
  const labels = {};
  for (const v of file.verdicts) (labels[v.label] ??= []).push(v.subjectId);
  return Object.entries(labels).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([label, ids]) => ({ label, count: ids.length, ids: label === "effect/pending" ? [] : ids }));
}
