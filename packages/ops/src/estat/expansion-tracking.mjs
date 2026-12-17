// 週次の候補列挙は採用済み項目を除く。生成済みの組だけは元のキューから復元して追跡する。
export function keepTrackedCandidates(candidates, previous, pairToKey) {
  const ids = new Set(candidates.map(c => c.statsDataId + "|" + c.cdCat01));
  return candidates.concat(previous.flatMap(e => {
    if (ids.has(e.id) || !pairToKey.has(e.id)) return [];
    return [{ statsDataId: e.statsDataId, cdCat01: e.cdCat01, name: e.title, unit: e.unit }];
  }));
}

// 市区町村版・県内版・クエリ付き URL の実績を都道府県版の正規 URL に混ぜない。
export function prefectureRankingKey(url) {
  return /^https:\/\/stats47\.jp\/ranking\/([a-z0-9-]+)\/?$/.exec(url)?.[1] ?? null;
}

// 公開確認日を含まない、欠測のない確定28日窓だけで県と市を比較する。
export function completeWindow(period, days) {
  if (!period?.isFinalized || period.windowDays !== days ||
      period.coverage?.status !== "complete" || period.coverage.presentCount !== days ||
      period.coverage.missingDates?.length) return false;
  const { periodStart, periodEnd } = period;
  return [periodStart, periodEnd].every(d => /^\d{4}-\d{2}-\d{2}$/.test(d)) &&
    Date.parse(periodEnd) - Date.parse(periodStart) === (days - 1) * 86400000;
}

export function applyMeasurement(entry, period, week, result) {
  const eligible = entry.trackedSince && completeWindow(period, 28) && period.periodStart > entry.trackedSince;
  entry.gsc = eligible && result
    ? { ...result, week, periodStart: period.periodStart, periodEnd: period.periodEnd }
    : null;
  entry.status = entry.gsc ? "measured" : "published";
}

// 画面・設定案の出力・次バッチのすべてで同じ検査結果を参照する。
export function currentCheck(entry, audit, hashes) {
  const check = audit.checks[entry.id];
  const matches = id => hashes.has(id) && hashes.get(id) === audit.manifests[id];
  return check && check.cityKey === entry.cityMetricKey && matches(entry.statsDataId)
    && (!check.cityTable || matches(check.cityTable)) ? check : undefined;
}

export function verifiedProposal(check) {
  if (!check?.year || !check.testedYear || !check.cityTable) return false;
  if (!check.issues.length) return check.year === check.testedYear;
  return check.issues.length === 1 && check.issues[0] === "収録年と設定の差" &&
    check.extension?.status === "ok" && check.extension.added === 0;
}

// held: 例外の台帳で統合先あり・保留と判断した候補 ID (ssds-level-exceptions.mjs の excludedIds)
export function nextBatch(queue, audit, hashes, week, held = new Set()) {
  const categories = new Set(queue.filter(e => e.status === "measured" && e.gsc?.week === week &&
    e.gsc?.periodStart > e.trackedSince && e.gsc.impressions > 0).map(e => e.category));
  return queue.filter(e => {
    if (e.status !== "candidate" || e.fine || held.has(e.id) || !categories.has(e.category)) return false;
    const check = currentCheck(e, audit, hashes);
    return e.levelGap ? verifiedProposal(check) : !!check?.year && !check.issues.length;
  });
}
