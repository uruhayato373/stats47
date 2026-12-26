/**
 * 本文の件数・順位の書き方が、図と値に合っているか (2026-12-26 の審査で繰り返し見つかった 2 つの誤り)。
 *   FIGURE_ALT_COUNT … 図は「上位5県」なのに、代替テキストが「上位10」と書いている
 *   TIED_RANK        … 並べて書いた 2 県の値が同じなのに、順位が違う (丸める前の差があると本文で断った 2 県は除く)
 */

/**
 * @param {string} content article.md の全文
 * @param {(path: string) => string | null} readFigure 本文に書かれたパスから SVG の文字を返す
 */
export function lintFigureCount(content, readFigure) {
  const blockers = [];
  for (const [, alt, path] of content.matchAll(/!\[([^\]]*)\]\(([^)\s]+\.svg)\)/g)) {
    const svg = /(?:上位|下位) ?\d/.test(alt) ? readFigure(path) : null;
    if (!svg) continue;
    for (const side of ["上位", "下位"]) {
      const written = alt.match(new RegExp(`${side} ?(\\d+)`))?.[1];
      const drawn = svg.match(new RegExp(`>${side}(\\d+)[^<]*<`))?.[1];
      if (written && drawn && written !== drawn) {
        blockers.push(`FIGURE_ALT_COUNT: 図 ${path} の代替テキストは「${side}${written}」ですが、図に出ているのは${side}${drawn}です`);
      }
    }
  }
  const pairs = content.matchAll(/(\d+)位は([^、。\d]{2,8}?)[（(の で]+(\d[\d,.]*)([^\d、。）)]*)[）)]?[、。](?=(\d+)位は([^、。\d]{2,8}?)[（(の で]+(\d[\d,.]*)([^\d、。）)]*))/g);
  for (const [, rankA, areaA, valueA, unitA, rankB, areaB, valueB, unitB] of pairs) {
    const explained = content.includes(`${areaA}と${areaB}の差`);
    if (!explained && rankA !== rankB && valueA === valueB && (unitB.startsWith(unitA) || unitA.startsWith(unitB))) {
      blockers.push(`TIED_RANK: ${areaA}と${areaB}はどちらも${valueA}${unitA}なのに、${rankA}位と${rankB}位と書いています。同じ値なら同じ順位にし、丸める前の値が違うなら桁を増やしてください`);
    }
  }
  // 「43位の千葉県と44位の奈良県がともに127人」
  for (const [, rankA, areaA, rankB, areaB] of content.matchAll(/(\d+)位の([^、。\d]{2,6}?)と(\d+)位の([^、。\d]{2,6}?)(?:が|は)、?(?:ともに|どちらも|いずれも|同じ)\d/g)) {
    if (rankA !== rankB && !content.includes(`${areaA}と${areaB}の差`)) {
      blockers.push(`TIED_RANK: ${areaA}と${areaB}は同じ値と書いているのに、${rankA}位と${rankB}位と書いています。同じ値なら同じ順位にしてください`);
    }
  }
  // 「6位の長野県は98.3％、7位の大阪府も98.3％」
  for (const [, rankA, areaA, valueA, rankB, areaB, valueB] of content.matchAll(/(\d+)位の([^、。\d]{2,6}?)[はがも](\d[\d,.]*[^\d、。]{0,8})、(?=(\d+)位の([^、。\d]{2,6}?)[はがも](\d[\d,.]*[^\d、。]{0,8}))/g)) {
    if (rankA !== rankB && valueA === valueB && !content.includes(`${areaA}と${areaB}の差`)) {
      blockers.push(`TIED_RANK: ${areaA}と${areaB}はどちらも${valueA}なのに、${rankA}位と${rankB}位と書いています。同じ値なら同じ順位にしてください`);
    }
  }
  return { blockers };
}
