import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { formatRankingValue, type RankingValueDisplay } from "@stats47/ranking";

/** 数の直後の単位に続くと、別の単位や「何あたり」の分母になる文字 (「人泊」「m3/日」「10,000人あたり」) */
const UNIT_CONTINUES = "(?![A-Za-z0-9²³/／泊日]|あたり|当たり|につき)";
/** 表の行と同じ値とみなす相対誤差 (解説は小数を丸めて書くことがある) */
const SAME_VALUE_TOLERANCE = 0.0001;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * 解説の本文と Q&A にある「1,544,976,077千円」を、表と同じ表示単位の「15,450億円」に書き直す。
 * 解説は元の単位で生成されたものが R2 に 440 件あり (2026-12-16 実測)、同じページの表と単位が食い違っていた。
 * - 表の値と同じ数は、表と同じ小数桁で書く
 * - 差や平均など表に無い数は、表示が 10 未満なら小数 1 桁を残す (1.5 億円を 2 億円にしない)
 * - 表に無く、表示単位で 1 に届かない数は書き直さない (「2人以上の世帯」を万人にしない)
 * 表示単位に寄せない指標 (display が null か倍率 1) は、そのまま返す。
 */
export function rewriteCommentaryUnits(
  text: string,
  unit: string | null | undefined,
  display: RankingValueDisplay | null,
  tableValues: readonly (number | null | undefined)[],
): string {
  if (!unit || !display || display.factor === 1) return text;
  const units = [...new Set([unit, formatUnitForDisplay(unit)])].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const pattern = new RegExp(`(?<![\\d,.百千万億兆])(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)\\s?(?:${units.join("|")})${UNIT_CONTINUES}`, "g");
  return text.replace(pattern, (matched: string, digits: string) => {
    const value = Number(digits.replace(/,/g, ""));
    const shown = value * display.factor;
    const inTable = tableValues.some((row) => typeof row === "number" && Math.abs(Math.abs(row) - value) <= value * SAME_VALUE_TOLERANCE);
    if (shown < 1 && !inTable) return matched;
    const precision = inTable || shown >= 10 ? display.precision : Math.max(display.precision, 1);
    const written = formatRankingValue(value, precision, display.factor);
    // 「0.1未満万人」と続けない。丸めて 0 になる値も元の単位のまま残す
    return written.includes("未満") || Number(written.replace(/,/g, "")) === 0 ? matched : `${written}${display.unit}`;
  });
}
