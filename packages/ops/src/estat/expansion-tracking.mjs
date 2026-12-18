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
// 計測の関門 (確定 28 日で表示が付いたカテゴリだけを通す) は 2026-12-18 のオーナー指示で外した。
// 値・年・単位・重複の検査 (currentCheck / verifiedProposal) は品質の検査なので残す。week は呼び出しの互換のために受けるだけ。
export function nextBatch(queue, audit, hashes, _week, held = new Set()) {
  return queue.filter(e => {
    if (e.status !== "candidate" || e.fine || held.has(e.id)) return false;
    const check = currentCheck(e, audit, hashes);
    return e.levelGap ? verifiedProposal(check) : !!check?.year && !check.issues.length;
  });
}

// 取り下げ台帳: 定義から外した候補の「かつての key と理由」を、キューの作り直しで失わないために残す。
// key は生成済みの定義の有無から毎回導かれるので、定義が消えると null に戻り、あとから照合できなくなる。
// items は { id, key, reason }。同じ id は新しい内容で置き換える (at は取り下げた日時)。
export function addWithdrawn(ledger, items, at) {
  const byId = new Map((ledger ?? []).map(w => [w.id, w]));
  for (const { id, key, reason } of items) {
    if (!/^[^|\s]+\|[^|\s]+$/.test(id ?? '')) throw new Error(`取り下げの id は「統計表ID|cdCat01」の形で書く: ${id}`);
    if (!key || !reason) throw new Error(`取り下げには key と理由が要る: ${id}`);
    byId.set(id, { id, key, reason, at });
  }
  return [...byId.values()];
}

export function withdrawnIds(ledger) {
  return new Set((ledger ?? []).map(w => w.id));
}

// 作り直しのとき、取り下げ済みで、いま定義に居ない候補を除外の行に回す。定義に居る (再生成された) ものは追跡を優先する。
export function withdrawnExclusion(ledger, id, title, generated) {
  const w = !generated && (ledger ?? []).find(x => x.id === id);
  return w ? { id, title, key: w.key, reason: `取り下げ済み: ${w.reason}`, against: null, withdrawnAt: w.at } : null;
}
