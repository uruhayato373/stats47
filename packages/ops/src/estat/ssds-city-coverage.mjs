/**
 * 市区町村の表の未対応項目と採否の台帳 (estat.ssds-city-coverage) のずれを返す。無ければ空配列。
 * @param {{表ID: string, コード: string, 指標: string}[]} pending 公開指標と対応しない行
 * @param {Record<string, {title: string}>} items
 */
export function findCoverageDrift(pending, items) {
  const ids = pending.map(r => `${r.表ID}|${r.コード}`);
  const seen = new Set();
  const errors = [];
  pending.forEach((r, i) => {
    if (seen.has(ids[i])) errors.push(`重複: ${ids[i]}`);
    seen.add(ids[i]);
    if (!items[ids[i]]) errors.push(`未分類: ${ids[i]} ${r.指標}`);
    else if (items[ids[i]].title !== r.指標) errors.push(`題が変わった: ${ids[i]} ${items[ids[i]].title} → ${r.指標}`);
  });
  for (const id of Object.keys(items)) if (!seen.has(id)) errors.push(`公開済みか表から消えた: ${id} ${items[id].title} (台帳から外す)`);
  return errors;
}
