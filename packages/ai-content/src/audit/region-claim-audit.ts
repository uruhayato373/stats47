import { REGIONS, fetchPrefectures } from "@stats47/area";

/**
 * 地域別の解説 (regionalAnalysis) にある「平均との上下」「全国 N 位」「地方内の最上位・最下位」を観測値と照合する。
 *
 * 2026-12-24 の 6 件の突き合わせで、審査モデルが合格にした解説に、3 対 3 の東北を「平均を下回る県が目立つ」、
 * 5 県すべてが下回る中国を「下回る県が多い」と書いた文が残っていた。数え間違いはモデルでなくコードで見つける。
 * 2026-12-25 に公開中の全件を照合し、香川県が四国の最高なのに「徳島県が最も高い」と書いた解説が見つかったので、
 * 「地方内で最も高い / 低い」と「N 県すべてが平均以下」も見る。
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
      if (all && pick(sentence).length === 0 && !/以外|除|ほか|他|東北|北海道|北陸|甲信|東海|首都圏|九州|沖縄|山陰|山陽|側|内陸|南関東|北関東|のうち|\d県/.test(sentence) && !members.every(isAbove(all[1]))) {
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
      // 「地方内で最も高い徳島県」「徳島県は…地方内で最も高い」。順位の並びでなく値で比べる (低いほど上位の指標があるため)
      const HIGH = "高|多|大き|長|広";
      const MOST = `(?:地方内|${region.regionName}(?:地方)?の中)で(?:は)?最も(${HIGH}|低|少な|小さ|短|狭)(?:い)?`;
      const mosts = [
        ...[...sentence.matchAll(new RegExp(`${MOST}(?:のは|水準の|値の)?(${NAME})`, "g"))].map((m) => [m[2], m[1], m[0]] as const),
        ...[...sentence.matchAll(new RegExp(`(?<![、・とや])(${NAME})(?:は|が)((?:(?!${NAME}|一方|ものの)[^。]){0,30}?)${MOST}(?!い?(?:${NAME}|の))`, "g"))].map((m) => [m[1], m[3], m[0]] as const),
      ];
      for (const [name, word, raw] of mosts) {
        const row = byName.get(name);
        const values = members.map((r) => r.value);
        const want = new RegExp(HIGH).test(word) ? Math.max(...values) : Math.min(...values);
        // 幅・差の大小と、東北だけ・南北関東だけの比較は、県の値の大小と別の話なので見ない
        if (/幅|差|超過|東北では|[南北]関東/.test(raw + sentence.slice(0, sentence.indexOf(raw)))) continue;
        if (row && row.value !== want) add(raw, `地方内で最も${word}のは${names(members.filter((r) => r.value === want))}`);
      }
      // 「4県すべてが平均を下回る」「7府県すべてが単純平均以下」。県数が地方の全県と一致するときだけ見る
      const every = sentence.match(new RegExp(`(\\d+)[都道府県]+(?:の)?(?:すべて|全て)(?:が|は)[^、。]{0,20}?平均(?:を[^、。]{0,10}?(上回|下回)(?!らな|りませ|らず)|(以下|以上))`));
      if (every && Number(every[1]) === members.length && pick(sentence).length === 0 && !/以外|除|ほか|他の/.test(sentence) && !errors.some((e) => sentence.includes(e.raw))) {
        const bad = members.filter((r) => (every[2] === "上回" ? r.value <= average : every[2] === "下回" ? r.value >= average : every[3] === "以下" ? r.value > average : r.value < average));
        if (bad.length > 0) add(every[0], `当てはまらないのは${names(bad)} (全${members.length})`);
      }
    }
  }
  return errors;
}
