import { REGIONS, fetchPrefectures } from "@stats47/area";

/**
 * 地域別の解説 (regionalAnalysis) にある「平均との上下」「全国 N 位」「地方内の最上位・最下位」を観測値と照合する。
 *
 * 2026-12-24 の 6 件の突き合わせで、審査モデルが合格にした解説に、3 対 3 の東北を「平均を下回る県が目立つ」、
 * 5 県すべてが下回る中国を「下回る県が多い」と書いた文が残っていた。数え間違いはモデルでなくコードで見つける。
 * 言い回しが型に合わない文は判定しない (誤検知を出す検査は使われなくなるため、取りこぼしの側に倒す)。
 */
export interface RegionClaimRow {
  areaName: string;
  rank: number;
  value: number;
}

export interface RegionClaimError {
  region: string;
  /** 本文の該当箇所 */
  raw: string;
  /** 観測値ではどうか */
  fact: string;
}

const SIDE = "平均を[^、。]{0,10}?(上回|下回)(?!らな|りませ|らず|っていな|っていませ|るとは)";

export function findRegionClaimErrors(
  markdown: string | null | undefined,
  rows: readonly RegionClaimRow[],
  average: number,
): RegionClaimError[] {
  if (!markdown || rows.length === 0) return [];
  const codeToName = new Map(fetchPrefectures().map((p) => [p.prefCode, p.prefName]));
  const byName = new Map(rows.map((r) => [r.areaName, r]));
  const errors: RegionClaimError[] = [];

  for (const section of markdown.split(/^##\s*/m).slice(1)) {
    const [heading = "", ...rest] = section.split("\n");
    const region = REGIONS.find((r) => r.regionName === heading.trim());
    if (!region) continue;
    const members = region.prefectures.flatMap((code) => byName.get(codeToName.get(code) ?? "") ?? []);
    if (members.length === 0) continue;
    const isAbove = (side: string) => (r: RegionClaimRow) => (side === "上回" ? r.value > average : r.value < average);
    const names = (list: readonly RegionClaimRow[]) => list.map((r) => r.areaName).join("・") || "なし";
    const add = (raw: string, fact: string) => errors.push({ region: region.regionName, raw, fact });
    const NAME = `(?:${members.map((r) => r.areaName).join("|")})`;
    const LIST = `(${NAME}(?:(?:、|・|と|や|および|、そして)${NAME})*)`;
    const pick = (text: string) => members.filter((r) => text.includes(r.areaName));

    for (const sentence of rest.join("\n").split(/[。\n]/).filter(Boolean)) {
      const side = (s: string) => `平均を${s}る=${names(members.filter(isAbove(s)))} (全${members.length})`;

      // 「A県、B県は (いずれも) 平均を上回る」
      for (const m of sentence.matchAll(new RegExp(`${LIST}(?:は|が|も)(?:いずれも|すべて|ともに|やや|わずかに|大きく|47都道府県の単純|単純|全国|\\d+都道府県の単純|、)*${SIDE}`, "g"))) {
        const wrong = pick(m[1]).filter((r) => !isAbove(m[2])(r));
        if (wrong.length > 0) add(m[0], side(m[2]));
      }
      // 「すべて平均を下回る」(県名を挙げて「いずれも」と書く文は上で見る)
      const all = sentence.match(new RegExp(`(?:すべて|全て|全県|いずれ|全\\d+[都道府県]+)[^、。]{0,25}?${SIDE}`));
      if (all && pick(sentence).length === 0 && !/以外|除|ほか|他|東北|北海道|北陸|甲信|東海|首都圏|九州|沖縄|山陰|山陽|側|内陸|\d県/.test(sentence) && !members.every(isAbove(all[1]))) {
        add(all[0], side(all[1]));
      }
      // 「平均を下回る県が多い / 目立つ」
      for (const m of sentence.matchAll(/平均を[^、。]{0,10}?(上回|下回)る[都道府県]+(?:が|のほうが|の方が)[^、。]{0,6}(?:多|目立|中心|大半|ほとんど|半数を超)/g)) {
        const hit = members.filter(isAbove(m[1])).length;
        if (hit * 2 <= members.length || hit === members.length) add(m[0], side(m[1]));
      }
      // 「平均を上回るのは A県だけ」
      for (const m of sentence.matchAll(new RegExp(`平均を[^、。]{0,10}?(上回|下回)る(?:のは|県は)${LIST}(?:の\\d+[都道府県]*)?(?:だけ|のみ)`, "g"))) {
        const actual = members.filter(isAbove(m[1]));
        if (names(actual) !== names(pick(m[2]))) add(m[0], side(m[1]));
      }
      // 「A県は全国 N 位」
      for (const m of sentence.matchAll(new RegExp(`(${NAME})(?:は|が)、?全国(?:で|の)?(\\d+)位(?!台|以|前後|から|と\\d)`, "g"))) {
        const rank = byName.get(m[1])?.rank;
        if (rank !== Number(m[2])) add(m[0], `${m[1]}は全国${rank}位`);
      }
      // 「A県は地方内の最下位」「地方内で最下位の A県」
      const ranks = members.map((r) => r.rank);
      const edges = [
        ...sentence.matchAll(new RegExp(`(${NAME})(?:は|が)、?地方内(?:で|の)?(最上位|最下位)`, "g")),
        ...sentence.matchAll(new RegExp(`地方内(?:で|の)?(最上位|最下位)(?:の|は|である)(${NAME})`, "g")),
      ];
      for (const m of edges) {
        const [name, edge] = m[1].startsWith("最") ? [m[2], m[1]] : [m[1], m[2]];
        const want = edge === "最上位" ? Math.min(...ranks) : Math.max(...ranks);
        if (byName.get(name)?.rank !== want) add(m[0], `地方内の${edge}は${names(members.filter((r) => r.rank === want))}`);
      }
    }
  }
  return errors;
}
