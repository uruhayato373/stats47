import areaCodes from "../../../area/mirror/prefectures.cjs";

const { isPrefectureAreaCode, PREFECTURE_COUNT } = areaCodes;

// 表全体の has47Pref では、項目別・年次別の欠測を検出できない。
// 全国・大都市を除き、同年の47県に各1行の数値がある場合だけ数える。0は観測値。
export function inspectPrefectureSeries(rows) {
  const years = new Map();
  for (const row of rows) {
    const area = row["@area"];
    const year = String(row["@time"] ?? "").slice(0, 4);
    if (!isPrefectureAreaCode(area) || !/^\d{4}$/.test(year)) continue;
    if (!years.has(year)) years.set(year, { seen: new Set(), valid: 0, duplicate: false, units: new Set() });
    const entry = years.get(year);
    if (entry.seen.has(area)) entry.duplicate = true;
    entry.seen.add(area);
    const value = String(row.$ ?? "").trim();
    if (value && Number.isFinite(Number(value))) {
      entry.valid++;
      entry.units.add(row["@unit"] ?? "");
    }
  }
  const dates = [...years.keys()].sort();
  const full = dates.filter(year => {
    const e = years.get(year);
    return !e.duplicate && e.valid === PREFECTURE_COUNT && e.units.size === 1;
  });
  const last = dates.at(-1);
  const latestFull = full.at(-1);
  return {
    last: last ?? null, latestFull: latestFull ?? null, fullYears: full.length,
    unit: latestFull ? [...years.get(latestFull).units][0] : null,
    duplicateYears: dates.filter(year => years.get(year).duplicate),
    latestComplete: !!last && last === latestFull,
  };
}
