/** 本文を書く前に関係の結果を見る。npx tsx --env-file=<env> .claude/scripts/analysis/growth/dry.ts d02 m03 */
import { at, load, relation, type Obs } from "./lib";
import { DEFS } from "./defs";

async function main() {
for (const key of process.argv.slice(2)) {
  const d = DEFS[key];
  await d.prepare?.();
  const data = new Map<string, Map<string, Obs>>();
  for (const mt of d.metrics) data.set(mt.alias, await load(mt.key, d.level));
  const size = await load("total-population", d.level);
  const pairs = [...size.keys()].flatMap((code) => {
    const v = (a: string, y: number) => at(data.get(a)!, code, y);
    const x = d.x(v, code), y = d.y(v, code), s = at(size, code, 2020);
    return x === null || y === null || !Number.isFinite(x) || !Number.isFinite(y) || !s ? [] : [{ code, name: size.get(code)!.name, x, y, size: s }];
  });
  if (pairs.length < 10) { console.log(key, "pairs", pairs.length); continue; }
  const r = relation(pairs, { groupLabels: ["低", "中", "高"], digits: 2, exclude: { label: "ex", test: (p) => d.level === "city" ? p.code >= "13101" && p.code <= "13123" : p.code === "13000" } });
  console.log(key, `n=${r.n} r=${r.correlation} [${r.interval.low},${r.interval.high}] exT=${r.correlationExcluded} inner=${r.correlationInner} rank=${r.rankCorrelation} part=${r.partialLogSize} med x=${r.medianX} y=${r.medianY}`);
  console.log("   " + r.groups.map((g) => `${g.count}:x${g.medianX} y${g.medianY} s${g.shareAbove}`).join(" | "));
  console.log("   cH " + r.counterHigh.slice(0, 4).map((c) => `${c.name}${c.x}/${c.y}`).join(" ") + ` (${r.counterHighCount})  cL ` + r.counterLow.slice(0, 4).map((c) => `${c.name}${c.x}/${c.y}`).join(" ") + ` (${r.counterLowCount})`);
}
}
main();
