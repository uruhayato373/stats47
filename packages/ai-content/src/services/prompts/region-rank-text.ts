import { REGIONS, fetchPrefectures } from "@stats47/area";

export interface RegionRankRow {
  rank: number;
  areaName: string;
}

/**
 * 地方の中の位置を言葉にする。7 県中 4 番目を「中ほどより上」と書く誤りが 2026-12-08 の一括生成で
 * 約 15 件差し戻されたので、数えさせずに言葉で渡す。ちょうど真ん中は上にも下にも入れない。
 */
export function regionPositionLabel(position: number, size: number): string {
  if (size <= 1) return "地方で唯一";
  if (position === 1) return "最上位";
  if (position === size) return "最下位";
  if (size % 2 === 1 && position === (size + 1) / 2) return "ちょうど真ん中";
  return position <= size / 2 ? "上半分" : "下半分";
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
    return `- ${region.regionName}: ${members.map((r, i) => `${r.areaName} ${r.rank}位 ${n}県中${i + 1}番目 ${regionPositionLabel(i + 1, n)}`).join(", ") || "該当県なし"}`;
  });
  if (rows.length === 0 || matched < rows.length * 0.9) return "";
  return lines.join("\n");
}
