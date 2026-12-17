/**
 * topic-queue-manual-core.mjs — 手で足した企画 (source: "manual") を topic-queue に出し入れする純粋関数。
 *
 * build-topic-queue.mjs は自動の候補で毎回キューを作り直し、候補に無い pending を消す。手で足した pending の企画が
 * 作り直しで消えないよう、正規の入口 (`--add-pending`) で source "manual" の行を作り、作り直しでは保持する。
 * 状態 (in-progress / done) は従来どおり別の経路で保持される。
 * テスト: packages/ops/src/blog/lib/__tests__/topic-queue-manual-core.test.mjs
 */

export const MANUAL_SOURCE = "manual";

/**
 * 手で足す企画の行を作る。
 * @param {{ topicKey?: string, label?: string, title?: string, archetype?: string, metricKeys?: string[], reason?: string }} input
 */
export function buildManualEntry(input) {
  const topicKey = String(input.topicKey ?? "").trim();
  if (!/^[a-z0-9][a-z0-9-]*$/.test(topicKey)) throw new Error(`topicKey は小文字英数とハイフンだけ: ${JSON.stringify(input.topicKey)}`);
  const title = String(input.title ?? "").trim();
  if (!title) throw new Error("title (記事の題案) が要る");
  const archetype = String(input.archetype ?? "").trim();
  if (!archetype) throw new Error("archetype (型) が要る");
  const reason = String(input.reason ?? "").trim();
  if (!reason) throw new Error("reason (なぜ手で足すか) が要る");
  const metricKeys = (input.metricKeys ?? []).map(String).filter(Boolean);
  return {
    topicKey,
    archetype,
    metricKeys,
    label: String(input.label ?? "").trim() || title,
    source: MANUAL_SOURCE,
    scores: { queryGap: 0, seasonality: 0, surprise: 0, competitionGap: 0 },
    evidence: { manualReason: reason },
    suggestedTitle: title,
    combinedScore: 0,
    lane: "opportunity",
    status: "pending",
    priority: null,
  };
}

/** キューに手で足した行を加える。同じ topicKey が既にあれば加えず null を返す */
export function addManualEntry(queue, entry) {
  if (queue.some((e) => e.topicKey === entry.topicKey)) return null;
  return [...queue, entry];
}

/** 作り直しで保持する手の pending の行 (自動の候補に同じ topicKey が現れたら自動側が勝つので含めない) */
export function manualPendingToKeep(prevQueue, candidateKeys) {
  return prevQueue.filter(
    (e) => e.source === MANUAL_SOURCE && e.status === "pending" && !candidateKeys.has(e.topicKey),
  );
}
