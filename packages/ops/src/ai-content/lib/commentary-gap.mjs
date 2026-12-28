/**
 * 公開中の都道府県ランキングのうち、解説が無い・作り直し待ちのものを数える。
 *
 * 公開は解説より先に進むので、公開のたびに解説を作る手順が抜けると、解説の無いページが黙って増える
 * (2026-12-18〜24 に 2,900 件まで増えた)。是正キューは作り直すまで新しいキーを知らないため、
 * キューの件数ではなく公開中のキーの一覧と突き合わせる。
 *
 * @param {readonly string[]} publishedKeys 公開中のキー
 * @param {readonly { rankingKey: string, status: string }[]} entries 是正キューの行
 * @returns {string[]} 解説を作るべきキー
 */
export function findCommentaryGap(publishedKeys, entries) {
  const settled = new Set(entries.filter((e) => e.status === "done" || e.status === "not-eligible").map((e) => e.rankingKey));
  return publishedKeys.filter((key) => !settled.has(key));
}
