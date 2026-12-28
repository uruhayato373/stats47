/** 12,256人・95.3万件・260兆円 のように書く。億円の値は兆円に直す。 */
export function shortCount(v: number, unit: string) {
  if (unit === '億円') return Math.round(v / 1e4) + '兆円';
  if (v < 1e5) return v.toLocaleString('ja-JP') + unit;
  return (v >= 1e6 ? String(Math.round(v / 1e4)) : (v / 1e4).toFixed(1).replace(/\.0$/, '')) + '万' + unit;
}
