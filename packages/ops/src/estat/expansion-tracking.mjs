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
