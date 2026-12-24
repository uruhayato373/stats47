import { REGIONS, fetchPrefectures } from "@stats47/area";

export interface RegionRankRow {
  rank: number;
  areaName: string;
}

/**
 * 地方の中の位置を言葉にする。7 県中 4 番目を「中ほどより上」と書く誤りが 2026-12-08 の一括生成で
 * 約 15 件差し戻されたので、数えさせずに言葉で渡す。ちょうど真ん中は上にも下にも入れない。
 */
export function regionPositionLabel(position: number, size: number, last: number = position): string {
  if (size <= 1) return "地方で唯一";
  if (position === 1 && last === size) return "地方内はすべて同値";
  if (position === 1) return "最上位";
  if (last === size) return "最下位";
  // 同値の県は並び順で上下に分けない。同値のまとまりの中心で位置を決める (2026-12-08 に同値の 2 県が
  // 「上半分」と「下半分」に分かれた解説が 4 件差し戻された)
  const center = (position + last) / 2;
  const middle = (size + 1) / 2;
  if (center === middle) return "ちょうど真ん中";
  return center < middle ? "上半分" : "下半分";
}

/**
 * 地方ごとに順位の良い順で並べた表 (プロンプト埋め込み用)。
 * 「地方内で最も高い/低い」の主張が同じ地方の 2 県で矛盾する誤りを、モデルの記憶ではなく提供データで防ぐ
 * (2026-09-05 batch2 で critic が検出した事実誤り)。括弧を使わない (paren-number を実演しない)。
 * 県名の対応付けが 9 割未満なら空文字を返し、誤った表を出さない。
 */
export function buildRegionRankText(rows: readonly RegionRankRow[]): string {
  const prefectures = fetchPrefectures();
  const codeToName = new Map(prefectures.map((p) => [p.prefCode, p.prefName]));
  const byName = new Map(rows.map((r) => [r.areaName, r]));
  let matched = 0;
  const lines = REGIONS.map((region) => {
    const members = region.prefectures
      .map((code) => byName.get(codeToName.get(code) ?? ""))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .sort((a, b) => a.rank - b.rank);
    matched += members.length;
    const n = members.length;
    const describe = (r: RegionRankRow): string => {
      const first = 1 + members.filter((m) => m.rank < r.rank).length;
      const last = members.filter((m) => m.rank <= r.rank).length;
      const order = first === last ? `${first}番目` : `${first}〜${last}番目に同値${last - first + 1}県`;
      return `${r.areaName} ${r.rank}位 ${n}県中${order} ${regionPositionLabel(first, n, last)}`;
    };
    return `- ${region.regionName}: ${members.map(describe).join(", ") || "該当県なし"}`;
  });
  if (rows.length === 0 || matched < rows.length * 0.9) return "";
  return lines.join("\n");
}

/**
 * 地方ごとに、比較の基準値を上回る県と下回る県を並べた表 (生成と意味レビューの両方に渡す)。
 * 2026-12-24 の 6 件の突き合わせで、東北 6 県のうち 3 県が平均を上回るのに「下回る県が目立つ」、5 県すべてが
 * 下回るのに「下回る県が多い」と書いた解説が審査を通っていた。数えさせず、審査にも同じ表で照合させる。
 */
export function buildRegionAverageText(
  rows: readonly { areaName: string; value: number }[],
  average: number,
): string {
  const codeToName = new Map(fetchPrefectures().map((p) => [p.prefCode, p.prefName]));
  const byName = new Map(rows.map((r) => [r.areaName, r]));
  return REGIONS.flatMap((region) => {
    const members = region.prefectures
      .map((code) => byName.get(codeToName.get(code) ?? ""))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
    if (members.length === 0) return [];
    const list = (hit: typeof members) =>
      hit.length === 0 ? "なし" : `${hit.map((r) => r.areaName).join("・")}の${hit.length}`;
    const above = members.filter((r) => r.value > average);
    const below = members.filter((r) => r.value < average);
    return [`  - ${region.regionName} 全${members.length}: 上回る=${list(above)} / 下回る=${list(below)}`];
  }).join("\n");
}
