/**
 * AdSense のユニット別 CSV (history-units.csv) から、外す候補の印を付けるユニットを選ぶ。
 * 条件は data/adsense/unit-flag-criteria.json が持つ。印を付けるだけで、枠は外さない。
 */
const median = (values) => {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const num = (v) => (v === '' || v == null ? null : Number.isFinite(Number(v)) ? Number(v) : null);

/**
 * @typedef {{ consecutiveWeeks: number, minImpressions: number, maxViewability: number, maxRpmRatioToMedian: number }} UnitFlagCriteria
 * @param {Array<Record<string, unknown>>} rows
 * @param {UnitFlagCriteria} criteria
 * @returns {Set<string>} 直近の連続する週すべてで条件に当たった code_slot */
export function flaggedUnits(rows, criteria) {
  const weeks = [...new Set(rows.map((r) => String(r.week)))].sort().slice(-criteria.consecutiveWeeks);
  if (weeks.length < criteria.consecutiveWeeks) return new Set();
  let flagged = null;
  for (const week of weeks) {
    const eligible = rows.filter(
      (r) => String(r.week) === week && r.match_status === 'matched' && r.code_slot &&
        (num(r.impressions) ?? 0) >= criteria.minImpressions && num(r.impressions_rpm) != null && num(r.viewability) != null
    );
    const limit = eligible.length ? median(eligible.map((r) => num(r.impressions_rpm))) * criteria.maxRpmRatioToMedian : 0;
    const hit = new Set(
      eligible
        .filter((r) => num(r.viewability) < criteria.maxViewability && num(r.impressions_rpm) <= limit)
        .map((r) => String(r.code_slot))
    );
    flagged = flagged ? new Set([...flagged].filter((id) => hit.has(id))) : hit;
  }
  return flagged ?? new Set();
}
