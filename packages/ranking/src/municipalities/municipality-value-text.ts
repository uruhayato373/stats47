import { formatReadableMagnitude, formatUnitForDisplay, parseUnit } from '@stats47/data-configs/unit';
import { formatValueWithPrecision } from '@stats47/utils';

/** これより小さい値は万・億に寄せず、桁区切りで書く (「1万人」ではなく「10,352人」) */
const MAGNITUDE_MIN_BASE_VALUE = 100_000;
/** 単位名を値の後ろに付けると読めない無次元の単位 (「1.48指数」) */
const DIMENSIONLESS_UNITS: ReadonlySet<string> = new Set(['指数', '倍']);

function plain(value: number): string {
  return value.toLocaleString('ja-JP', { maximumFractionDigits: 2 });
}

/**
 * 市区町村ランキング・市区町村ページの title・説明文・要約で値を書く (MUNI-TITLE-MAGNITUDE-01・2026-10-28)。
 *
 * 共通の整形 (formatReadableMagnitude) は万の位に寄せて小数 1 桁で丸めるので、札幌市の出生数 10,352 人が「1万人」、
 * 財政力指数 1.48 が「1.48指数」になっていた。共通の整形はほかの面でも使うので変えず、市区町村の文だけ
 * 10 万未満を桁区切りで書き、無次元の単位は付けない。換算 (百万円 → 万円など) は共通の整形のまま。
 */
export function formatMunicipalityValueText(value: number, unit: string): string {
  if (DIMENSIONLESS_UNITS.has(unit.trim())) return plain(value);
  const parsed = parseUnit(unit);
  if (parsed.baseUnit && !parsed.hasDenominator) {
    const base = value * 10 ** parsed.scaleExponent;
    if (Math.abs(base) < MAGNITUDE_MIN_BASE_VALUE && parsed.scaleExponent === 0) {
      return `${plain(base)}${formatUnitForDisplay(unit)}`;
    }
  }
  return formatReadableMagnitude(value, unit);
}

/** 表・地図・要点で書く値。main は読みやすい単位に寄せた文字、exact は寄せたときだけ付く元の単位の正確な値 */
export interface MunicipalityValueDisplay {
  value: string;
  unit: string;
  exact?: string;
}

/**
 * 1 つのページの中で、同じ値を同じ書き方にする (要点は「20.5兆円」、表は「20,527,151 百万円」と食い違っていた)。
 * 万・億・兆に寄せられる値は寄せ、寄せない値 (割合・10 万未満・指数) はデータ全体の小数桁 (precision) でそろえる。
 */
export function resolveMunicipalityValueDisplay(value: number, unit: string, precision: number): MunicipalityValueDisplay {
  const displayUnit = formatUnitForDisplay(unit);
  const plainValue = formatValueWithPrecision(value, precision);
  const match = formatMunicipalityValueText(value, unit).match(/^(-?[\d,]+(?:\.\d+)?)(.+)$/);
  if (!match || match[2] === displayUnit) return { value: plainValue, unit: displayUnit };
  return { value: match[1]!, unit: match[2]!, exact: `${plainValue} ${displayUnit}` };
}

/** 単位そのものが倍率を持つか (百万円・千人など)。目盛りに「10万」と書くと「10万 百万円」になり読めない */
export function hasScaledUnit(unit: string): boolean {
  const parsed = parseUnit(unit);
  return Boolean(parsed.baseUnit) && !parsed.hasDenominator && parsed.scaleExponent !== 0;
}
