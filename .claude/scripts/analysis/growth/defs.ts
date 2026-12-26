/** 関係の問いの値の作り方。単位と年はここに固定し、本文は結果の値だけを使う */
import { estat, load } from "./lib";
import { pct, type RelationConfig } from "./relation";

export type Def = Pick<RelationConfig, "level" | "metrics" | "x" | "y"> & { prepare?: () => Promise<void> };
const m = (alias: string, key: string, ...years: number[]) => ({ alias, key, years });
const div = (a: number | null, b: number | null, k = 1) => (a === null || b === null || b === 0 ? null : (a / b) * k);
const avg = (v: (a: string, y: number) => number | null, alias: string, years: number[]) => {
  const list = years.map((y) => v(alias, y));
  return list.some((e) => e === null) ? null : (list as number[]).reduce((s, e) => s + e, 0) / years.length;
};
const total = (v: (a: string, y: number) => number | null, alias: string, years: number[]) => {
  const a = avg(v, alias, years);
  return a === null ? null : a * years.length;
};

/** 国勢調査の市区町村・女性の5歳階級 (2015 は不詳補完、2020 は不詳を除いた割合を総数に掛ける) */
export const women = new Map<number, Map<string, { young: number; adult: number; twenties: number; y1534: number; y2039: number }>>();
export async function prepareWomen() {
  if (women.size) return;
  for (const [year, params, ageKey] of [
    [2015, { statsDataId: "0004019348", cdCat02: "0", cdCat03: "2" }, "@cat01"],
    [2020, { statsDataId: "0003445162", cdCat01: "0", cdCat02: "2" }, "@cat03"],
  ] as const) {
    const rows = await estat(params);
    const by = new Map<string, Record<string, number>>();
    for (const r of rows) {
      const v = Number(r.$);
      if (!Number.isFinite(v)) continue;
      const o = by.get(r["@area"]) ?? {};
      o[r[ageKey]] = v;
      by.set(r["@area"], o);
    }
    const out = new Map<string, { young: number; adult: number; twenties: number; y1534: number; y2039: number }>();
    for (const [code, o] of by) {
      const get = (from: number, to: number) => {
        let s = 0;
        for (let i = from; i <= to; i++) s += o[String(i).padStart(2, "0")] ?? 0;
        return s;
      };
      let known = 0;
      for (const [k, v] of Object.entries(o)) if (/^(0[1-9]|1\d|2[01])$/.test(k)) known += v;
      const scale = known > 0 && o["00"] ? o["00"] / known : 1;
      out.set(code, { young: get(1, 1) * scale, adult: get(4, 10) * scale, twenties: get(5, 6) * scale, y1534: get(4, 7) * scale, y2039: get(5, 8) * scale });
    }
    women.set(year, out);
  }
}
const w = (year: number, code: string) => women.get(year)?.get(code) ?? null;

export const households = new Map<string, { all: number; three: number }>();
export async function prepareHouseholds() {
  if (households.size) return;
  for (const r of await estat({ statsDataId: "0003445080", cdCat01: "0", cdCat02: "0,R1" })) {
    const o = households.get(r["@area"]) ?? { all: 0, three: 0 };
    if (r["@cat02"] === "0") o.all = Number(r.$) || 0;
    else o.three = Number(r.$) || 0;
    households.set(r["@area"], o);
  }
}

export const working = new Map<string, { a: number; b: number }>();
export async function prepareWorking() {
  if (working.size) return;
  const city = await load("population-aged-15-64", "city");
  for (const [code, o] of city) {
    const pref = `${code.slice(0, 2)}000`;
    const a = o.byYear["2010"], b = o.byYear["2020"];
    if (a === undefined || b === undefined) continue;
    const cur = working.get(pref) ?? { a: 0, b: 0 };
    working.set(pref, { a: cur.a + a, b: cur.b + b });
  }
}

export const prefMigration20s = new Map<string, Map<number, number>>();
export async function prepareMigration20s() {
  if (prefMigration20s.size) return;
  const rows = await estat({ statsDataId: "0003420482", cdCat02: "0", cdCat03: "61000", cdTab: "04" });
  for (const r of rows) {
    if (r["@cat01"] !== "205" && r["@cat01"] !== "206") continue;
    const v = Number(r.$);
    if (!Number.isFinite(v)) continue;
    const byYear = prefMigration20s.get(r["@area"]) ?? new Map<number, number>();
    const year = Number(r["@time"].slice(0, 4));
    byYear.set(year, (byYear.get(year) ?? 0) + v);
    prefMigration20s.set(r["@area"], byYear);
  }
}

export const obstetricFacilities = new Map<string, Map<number, number>>();
export async function prepareObstetrics() {
  if (obstetricFacilities.size) return;
  const rows = await estat({ statsDataId: "0000010109", cdCat01: "I530120,I530121,I530216,I530217" });
  const seen = new Map<string, number>();
  for (const r of rows) {
    const v = Number(r.$);
    if (!Number.isFinite(v)) continue;
    const year = Number(r["@time"].slice(0, 4));
    const byYear = obstetricFacilities.get(r["@area"]) ?? new Map<number, number>();
    byYear.set(year, (byYear.get(year) ?? 0) + v);
    obstetricFacilities.set(r["@area"], byYear);
    seen.set(`${r["@area"]}-${year}`, (seen.get(`${r["@area"]}-${year}`) ?? 0) + 1);
  }
  for (const [key, count] of seen) if (/-(2014|2023)$/.test(key) && count !== 4) throw new Error(`産科の施設の区分が欠ける ${key}`);
}

export const cityMigration20s = new Map<string, number>();
export async function prepareCityMigration() {
  if (cityMigration20s.size) return;
  const rows = await estat({ statsDataId: "0003103152", cdCat01: "0", cdCat03: "003" });
  for (const r of rows) {
    if (r["@cat02"] !== "205" && r["@cat02"] !== "206") continue;
    const v = Number(r.$);
    if (Number.isFinite(v)) cityMigration20s.set(r["@area"], (cityMigration20s.get(r["@area"]) ?? 0) + v);
  }
}

export const DEFS: Record<string, Def> = {
  "nursery": { level: "prefecture", metrics: [m("wait", "nursery-waiting-children-count", 2019), m("in", "nursery-enrolled-children", 2019), m("tfr", "total-fertility-rate", 2019)],
    x: (v) => { const w = v("wait", 2019), e = v("in", 2019); return w !== null && e ? (w / (w + e)) * 100 : null; },
    y: (v) => v("tfr", 2019) },
  "lodging": { level: "prefecture", prepare: prepareMigration20s, metrics: [m("stay", "total-overnight-guests", 2014, 2019), m("pop", "total-population", 2015)],
    x: (v) => { const a = v("stay", 2014), b = v("stay", 2019); return a && b ? (b / a - 1) * 100 : null; },
    y: (v, code) => { const mg = prefMigration20s.get(code), p = v("pop", 2015); const a = mg?.get(2014), b = mg?.get(2019); return a !== undefined && b !== undefined && p ? ((b - a) / p) * 1000 : null; } },
  "obstetric": { level: "prefecture", prepare: prepareObstetrics, metrics: [m("births", "births", 2014, 2023)],
    x: (_v, code) => { const o = obstetricFacilities.get(code); const a = o?.get(2014), b = o?.get(2023); return a && b ? (b / a - 1) * 100 : null; },
    y: (v) => { const a = v("births", 2014), b = v("births", 2023); return a && b ? (b / a - 1) * 100 : null; } },
  "stay20s": { level: "city", prepare: prepareCityMigration, metrics: [m("pop", "total-population", 2015, 2020, 2025)],
    x: (v, code) => { const g = cityMigration20s.get(code), p = v("pop", 2015); return g !== undefined && p && p >= 5000 ? (g / p) * 1000 : null; },
    y: (v) => { const a = v("pop", 2020), b = v("pop", 2025), p = v("pop", 2015); return a && b && p && p >= 5000 ? (b / a - 1) * 100 : null; } },
  "brigade": { level: "prefecture", prepare: prepareWorking, metrics: [m("vol", "volunteer-firefighters", 2010, 2020)],
    x: (_v, code) => { const w = working.get(code); return w ? (w.b / w.a - 1) * 100 : null; },
    y: (v) => { const a = v("vol", 2010), b = v("vol", 2020); return a && b ? (b / a - 1) * 100 : null; } },
  "family": { level: "city", metrics: [m("thirty", "net-migration-aged-30s", 2020, 2021, 2022), m("child", "net-migration-aged-0-14", 2020, 2021, 2022), m("pop", "total-population", 2020)],
    x: (v) => { const t = total(v, "thirty", [2020, 2021, 2022]), p = v("pop", 2020); return t !== null && p && p >= 5000 ? (t / p) * 1000 : null; },
    y: (v) => { const t = total(v, "child", [2020, 2021, 2022]), p = v("pop", 2020); return t !== null && p && p >= 5000 ? (t / p) * 1000 : null; } },
  "senior": { level: "city", metrics: [m("beds", "special-nursing-home-capacity", 2020), m("old", "ratio-65-plus", 2020), m("pop", "total-population", 2020), m("move", "net-migration-aged-65-plus", 2021, 2022, 2023)],
    x: (v) => { const b = v("beds", 2020), o = v("old", 2020), p = v("pop", 2020); return b !== null && o && p && p >= 5000 ? (b / (p * o / 100)) * 1000 : null; },
    y: (v) => { const t = total(v, "move", [2021, 2022, 2023]), o = v("old", 2020), p = v("pop", 2020); return t !== null && o && p && p >= 5000 ? (t / (p * o / 100)) * 1000 : null; } },
  "doctor75": { level: "city", metrics: [m("old", "population-aged-75-plus", 2015, 2020), m("doc", "physicians-in-medical-facilities", 2014, 2020)],
    x: (v) => { const a = v("old", 2015), b = v("old", 2020); return a && b ? (b / a - 1) * 100 : null; },
    y: (v) => { const a = v("doc", 2014), b = v("doc", 2020); return a !== null && b !== null && a >= 10 ? (b / a - 1) * 100 : null; } },
  "beds75": { level: "prefecture", metrics: [m("old", "population-aged-75-plus", 2018, 2023), m("beds", "special-nursing-home-capacity", 2018, 2023)],
    x: (v) => { const a = v("old", 2018), b = v("old", 2023); return a && b ? (b / a - 1) * 100 : null; },
    y: (v) => { const a = v("beds", 2018), b = v("beds", 2023); return a && b ? (b / a - 1) * 100 : null; } },
  "ambulance": { level: "prefecture", metrics: [m("calls", "ambulance-dispatch-count", 2013, 2023), m("pop", "total-population", 2013, 2023), m("old", "ratio-65-plus", 2013, 2023)],
    x: (v) => { const a = v("old", 2013), b = v("old", 2023); return a === null || b === null ? null : b - a; },
    y: (v) => { const a = div(v("calls", 2013), v("pop", 2013)), b = div(v("calls", 2023), v("pop", 2023)); return a && b ? (b / a - 1) * 100 : null; } },
  "d02": { level: "prefecture", metrics: [m("wage", "minimum-wage-by-region", 2018, 2023), m("jobs", "employment-insurance-insured-count", 2018, 2023)],
    x: (v) => pct(v("wage", 2023), v("wage", 2018)), y: (v) => pct(v("jobs", 2023), v("jobs", 2018)) },
  "m03": { level: "prefecture", metrics: [m("workers", "construction-employed-residents", 2020), m("orders", "public-construction-contract-amount", 2020), m("pop", "total-population", 2020)],
    x: (v) => div(v("workers", 2020), v("pop", 2020), 1000), y: (v) => div(v("orders", 2020), v("pop", 2020), 100) },
  "m04": { level: "prefecture", metrics: [m("port", "port-cargo-total", 2022), m("ship", "manufacturing-shipment-amount", 2022), m("pop", "total-population", 2022)],
    x: (v) => div(v("port", 2022), v("pop", 2022)), y: (v) => div(v("ship", 2022), v("pop", 2022), 100) },
  "b01": { level: "prefecture", metrics: [m("foreign", "foreign-resident-count-per-100k", 2010, 2020), m("crime", "penal-code-offenses-recognized-per-1000", 2010, 2020)],
    x: (v) => { const a = v("foreign", 2020), b = v("foreign", 2010); return a === null || b === null ? null : (a - b) / 100; }, y: (v) => pct(v("crime", 2020), v("crime", 2010)) },
  "b13": { level: "city", metrics: [m("foreign", "foreign-resident-count-per-100k", 2020), m("vacancy", "vacant-housing-ratio", 2023)],
    x: (v) => div(v("foreign", 2020), 100), y: (v) => v("vacancy", 2023) },
  "c03": { level: "prefecture", metrics: [m("income", "per-taxpayer-taxable-income", 2023), m("crime", "penal-code-offenses-recognized-per-1000", 2023)],
    x: (v) => div(v("income", 2023), 10), y: (v) => v("crime", 2023) },
  "g09": { level: "prefecture", metrics: [m("aged", "ratio-65-plus", 2005, 2022), m("assist", "persons-on-public-assistance-per-1000", 2005, 2022)],
    x: (v) => { const a = v("aged", 2022), b = v("aged", 2005); return a === null || b === null ? null : a - b; }, y: (v) => { const a = v("assist", 2022), b = v("assist", 2005); return a === null || b === null ? null : a - b; } },
  "h081": { level: "city", metrics: [m("gift", "furusato-donation-amount-city", 2018, 2019, 2020), m("income", "per-taxpayer-taxable-income", 2017, 2024), m("pop", "total-population", 2020)],
    x: (v) => div(avg(v, "gift", [2018, 2019, 2020]), v("pop", 2020), 1 / 10000), y: (v) => pct(v("income", 2024), v("income", 2017)) },
  "i13": { level: "city", metrics: [m("assist", "public-assistance-purpose-expense-municipal", 2022), m("spend", "total-expenditure-municipal", 2022), m("fiscal", "fiscal-strength-index", 2022)],
    x: (v) => (v("assist", 2022) ? div(v("assist", 2022), v("spend", 2022), 100) : null), y: (v) => v("fiscal", 2022) },
  "b08": { level: "city", metrics: [m("welfare", "child-welfare-expense-municipal", 2017, 2018, 2019), m("kids", "population-aged-0-15", 2020), m("kmove", "net-migration-aged-0-14", 2020, 2021, 2022), m("amove", "net-migration-aged-30s", 2020, 2021, 2022), m("pop", "total-population", 2020)],
    x: (v) => ((v("pop", 2020) ?? 0) >= 5000 ? div(avg(v, "welfare", [2017, 2018, 2019]), v("kids", 2020), 1 / 10) : null),
    y: (v) => { const k = total(v, "kmove", [2020, 2021, 2022]), a = total(v, "amove", [2020, 2021, 2022]), p = v("pop", 2020); return k === null || a === null || !p ? null : ((k + a) / p) * 1000; } },
  "f02": { level: "city", metrics: [m("doctors", "physicians-in-medical-facilities", 2020), m("life", "life-expectancy-at-birth-male", 2020), m("pop", "total-population", 2020)],
    x: (v) => div(v("doctors", 2020), v("pop", 2020), 100000), y: (v) => v("life", 2020) },
  "farm": { level: "prefecture", metrics: [m("farms", "commercial-farm-households", 2009, 2019), m("output", "agricultural-output", 2009, 2019)],
    x: (v) => pct(v("farms", 2019), v("farms", 2009)), y: (v) => pct(v("output", 2019), v("output", 2009)) },
  "stores": { level: "city", metrics: [m("pop", "total-population", 2010, 2020), m("stores", "food-store-count", 2009, 2021)],
    x: (v) => pct(v("pop", 2020), v("pop", 2010)), y: (v) => ((v("stores", 2009) ?? 0) >= 20 ? pct(v("stores", 2021), v("stores", 2009)) : null) },
  "i15": { level: "city", metrics: [m("pop", "total-population", 2010, 2020), m("road", "road-bridge-expense-municipal", 2018, 2019, 2020, 2021, 2022), m("future", "projected-population-2050-city", 2023)],
    x: (v) => pct(v("pop", 2020), v("pop", 2010)), y: (v) => div(avg(v, "road", [2018, 2019, 2020, 2021, 2022]), v("pop", 2020)) },
  "j03": { level: "city", metrics: [m("disaster", "disaster-recovery-expense-municipal", 2011, 2012, 2013, 2014, 2015), m("move", "moving-in-excess-rate-japanese", 2010, 2020), m("pop", "total-population", 2010)],
    x: (v) => div(total(v, "disaster", [2011, 2012, 2013, 2014, 2015]), v("pop", 2010)), y: (v) => { const a = v("move", 2020), b = v("move", 2010); return a === null || b === null ? null : a - b; } },
  "a07": { level: "city", prepare: prepareWomen, metrics: [m("births", "births", 2014, 2015, 2016, 2019, 2020, 2021)],
    x: (_v, code) => { const a = w(2015, code), b = w(2020, code); return a && b && a.y1534 > 0 ? (b.y2039 / a.y1534 - 1) * 100 : null; },
    y: (v, code) => { const a = w(2015, code), b = w(2020, code), p = avg(v, "births", [2014, 2015, 2016]), q = avg(v, "births", [2019, 2020, 2021]); return a && b && p && q !== null && p >= 20 && b.adult >= 500 && b.adult > 0 ? ((q / b.adult) / (p / a.adult) - 1) * 100 : null; } },
  "a08": { level: "city", prepare: async () => { await prepareWomen(); await prepareHouseholds(); }, metrics: [m("births", "births", 2020)],
    x: (_v, code) => { const h = households.get(code); return h && h.all > 0 ? (h.three / h.all) * 100 : null; },
    y: (_v, code) => { const b = w(2020, code); return b && b.adult >= 500 ? (b.young / b.adult) * 1000 : null; } },
  "b061": { level: "city", prepare: prepareWomen, metrics: [m("day", "day-time-population-ratio", 2020), m("move", "net-migration-aged-20s-female", 2020, 2021, 2022)],
    x: (v) => v("day", 2020), y: (v, code) => { const b = w(2020, code), t = total(v, "move", [2020, 2021, 2022]); return b && t !== null && b.twenties >= 200 ? (t / b.twenties) * 100 : null; } },
  "f08": { level: "prefecture", metrics: [m("car", "commute-by-car", 2020), m("train", "commute-by-train", 2020), m("bus", "commute-by-bus", 2020), m("bike", "commute-by-bicycle", 2020), m("moto", "commute-by-motorcycle", 2020), m("foot", "commute-on-foot", 2020), m("bmi", "bmi-male-20to69-age-adjusted", 2024)],
    x: (v) => { const parts = ["car", "train", "bus", "bike", "moto", "foot"].map((a) => v(a, 2020)); return parts.some((p) => p === null) ? null : (parts[0]! / (parts as number[]).reduce((s, p) => s + p, 0)) * 100; },
    y: (v) => v("bmi", 2024) },
};
