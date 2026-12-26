import { at, load, mean, median, round, sd } from "./lib";

export const FOOD: Array<[string, string]> = [
  ["cereals-group-consumption-expenditure", "穀類"], ["seafood-consumption-expenditure", "魚介類"], ["meat-group-consumption-expenditure", "肉類"],
  ["dairy-eggs-group-consumption-expenditure", "乳卵類"], ["vegetables-seaweed-group-consumption-expenditure", "野菜・海藻"], ["fruits-group-consumption-expenditure", "果物"],
  ["oils-seasonings-group-consumption-expenditure", "油脂・調味料"], ["confectionery-consumption-expenditure", "菓子類"], ["prepared-foods-group-consumption-expenditure", "調理食品"],
  ["beverages-group-consumption-expenditure", "飲料"], ["alcoholic-beverages-group-consumption-expenditure", "酒類"], ["dining-out-consumption-expenditure", "外食"],
];

export async function k11Compute() {
  const total = await load("food-expenditure-total");
  const series = await Promise.all(FOOD.map(async ([key]) => load(key)));
  const codes = [...total.values()].map((o) => ({ code: o.code, name: o.name }));
  const vectors = (years: number[], keep: number[]) => codes.map(({ code, name }) => {
    const amounts = keep.map((i) => mean(years.map((y) => { const v = at(series[i], code, y); if (v === null) throw new Error(`欠損 ${FOOD[i][0]} ${code} ${y}`); return v; })));
    const sumAll = amounts.reduce((a, b) => a + b, 0);
    return { code, name, share: amounts.map((a) => (a / sumAll) * 100), total: mean(years.map((y) => at(total, code, y)!)), sumAll };
  });
  const measure = (years: number[], keep = FOOD.map((_, i) => i)) => {
    const rows = vectors(years, keep);
    const avg = keep.map((_, j) => mean(rows.map((r) => r.share[j])));
    const distances = rows.map((r) => ({ name: r.name, d: r.share.reduce((s, v, j) => s + Math.abs(v - avg[j]), 0) / 2 }));
    return { rows, avg, cv: keep.map((_, j) => (sd(rows.map((r) => r.share[j])) / avg[j]) * 100), distances, meanDistance: mean(distances.map((d) => d.d)), medianDistance: median(distances.map((d) => d.d)) };
  };
  return { measure, codes };
}
