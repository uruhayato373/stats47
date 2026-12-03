/**
 * 日次生成 (`build-ai-content-queue.mjs --next`) で、作り直しのうちどれを先に回すかを決める (純関数)。
 *
 * 解説が無いページ (reason `missing`) を、年が古いだけのページ (`stale-year`) より先にする。
 * 年が古いページには解説が付いているが、解説の無いページには何も付いていないため。
 * 同じ理由のなかは表示回数の多い順 (キュー全体の並びと同じ)。
 * 2026-12-03 時点で、表示回数の順だけで並べると missing 454 件が 2 週間減らなかった。
 */

const REASON_PRIORITY = { missing: 0 };

/**
 * @param {Array<{ reason?: string; impressions?: number }>} entries needs-regen のエントリ
 * @returns 並べ替えた新しい配列 (元の配列は変えない)
 */
export function orderForGeneration(entries) {
  return [...entries].sort((a, b) => {
    const pa = REASON_PRIORITY[a.reason] ?? 1;
    const pb = REASON_PRIORITY[b.reason] ?? 1;
    if (pa !== pb) return pa - pb;
    return (b.impressions ?? 0) - (a.impressions ?? 0);
  });
}
