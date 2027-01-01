// 指標へ足さないと決めた年と題材の台帳 (data/estat/year-decisions/decisions.json) を読む。
// 以前に理由があって外した年を、値の照合だけで戻してしまう事故 (2026-12-31・2027-01-01) を止める。

/** 指標の定義の最上位の欄を読む (生成された JSON 形と、手書きの TS 形の両方)。無ければ undefined。 */
export function readTopLevel(source, field) {
  const m = new RegExp(`^ {2}"?${field}"?: ([\\s\\S]*?),?[ \\t]*(?://.*)?\\n(?= {2}["\\w]|\\})`, "m").exec(source);
  if (!m) return undefined;
  const json = m[1].replace(/\/\/.*$/gm, "").replace(/([{,]\s*)([A-Za-z]\w*):/g, '$1"$2":')
    .replace(/'([^'"]*)'/g, '"$1"').replace(/\s+as const/g, "").replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(json);
}

/** 宣言した年の集合。"all" は年を決めていないので null。 */
export function declaredYears(years) {
  if (!years || years === "all") return null;
  if (years.years) return new Set(years.years);
  return new Set(Array.from({ length: years.to - years.from + 1 }, (_, i) => years.from + i));
}

/**
 * 台帳の整合を返す (空なら通過)。
 * - 指標が実在し、束と候補の ID が重複しない
 * - 足さないと決めた年を、指標が載せていない
 * - 同じ年の理由が、指標の yearExclusions と二重になっていない
 * metrics: キー → { years, yearExclusions }。無いキーは実在しない指標
 */
export function validateYearDecisions(ledger, metrics) {
  const errors = [];
  const seenYears = new Map();
  const ids = new Set();
  for (const { id } of [...ledger.excluded, ...ledger.pending]) {
    if (ids.has(id)) errors.push(`${id}: ID が重複している`);
    ids.add(id);
  }
  for (const group of ledger.excluded) {
    if (group.kind === "reason-not-recorded" && !group.recheck) errors.push(`${group.id}: 根拠が無い束には recheck を付ける`);
    for (const [key, years] of Object.entries(group.metrics)) {
      const metric = metrics.get(key);
      if (!metric) { errors.push(`${group.id}: ${key} という指標は無い`); continue; }
      const declared = declaredYears(metric.years);
      const explained = new Set((metric.yearExclusions ?? []).flatMap(e => e.years));
      for (const year of years) {
        const at = `${key}|${year}`;
        if (seenYears.has(at)) errors.push(`${key} の ${year} 年が ${seenYears.get(at)} と ${group.id} の両方にある`);
        seenYears.set(at, group.id);
        if (declared?.has(year)) errors.push(`${key} が、足さないと決めた ${year} 年を載せている (${group.reason})`);
        if (explained.has(year)) errors.push(`${key} の ${year} 年は指標の yearExclusions にも理由がある。片方だけにする`);
      }
    }
  }
  for (const item of ledger.pending)
    for (const key of item.metricKeys ?? [])
      if (!metrics.has(key)) errors.push(`${item.id}: ${key} という指標は無い`);
  return errors;
}
