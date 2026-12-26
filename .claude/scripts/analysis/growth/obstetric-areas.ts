/** 二次医療圏ごとの分娩取扱施設数 (医療施設調査) と出生数 (圏に含まれる市区町村の合計)。2014 年と 2023 年で市区町村の顔ぶれが同じ圏だけを比べる */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { to2DigitPrefCode } from "../../../../packages/area/src/utils/area-code";
import { at, CACHE, estat, load, type Obs } from "./lib";

interface Cls { "@code": string; "@name": string }
async function classes(statsDataId: string, dim: string): Promise<Cls[]> {
  const file = join(CACHE, `estatmeta_${statsDataId}_${dim}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const { executeHttpRequest } = await import("../../../../packages/estat-api/src/core/client/http-client");
  const { ESTAT_API } = await import("../../../../packages/estat-api/src/core/config");
  const { buildRequestParams } = await import("../../../../packages/estat-api/src/stats-data/repositories/api/build-request-params");
  const res = (await executeHttpRequest(ESTAT_API.BASE_URL, "/app/json/getMetaInfo", buildRequestParams({ statsDataId } as never) as never, 120_000)) as never as { GET_META_INFO: { METADATA_INF?: { CLASS_INF: { CLASS_OBJ: Array<{ "@id": string; CLASS: Cls | Cls[] }> } } } };
  const obj = res.GET_META_INFO.METADATA_INF?.CLASS_INF.CLASS_OBJ.find((c) => c["@id"] === dim);
  if (!obj) throw new Error(`e-Stat ${statsDataId}: 区分 ${dim} がない`);
  const out = [obj.CLASS].flat();
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file, JSON.stringify(out));
  return out;
}

interface Member { code: string; name: string }
export interface Area { code: string; name: string; f0: number; f1: number; b0: number; b1: number }

/** 市区町村一覧の表から、圏の 4 桁の番号 → 名前と市区町村 */
async function members(statsDataId: string, dim: string) {
  const out = new Map<string, { name: string; list: Member[] }>();
  let current = "";
  for (const c of await classes(statsDataId, dim)) {
    const m = /^(\d+)\s*(.+)$/.exec(c["@name"].replace(/\u3000/g, " "));
    if (!m) continue;
    if (m[1].length === 4) out.set((current = m[1]), { name: m[2].trim(), list: [] });
    else if (m[1].length === 5 && current) out.get(current)!.list.push({ code: m[1], name: m[2].trim() });
    else if (m[1].length === 2) current = "";
  }
  return out;
}

/** 分娩を取り扱う病院と診療所の数 (圏の番号ごと)。"-" は 0 */
async function facilities(tables: Array<{ id: string; area: string; status: string }>) {
  const out = new Map<string, number>();
  for (const t of tables) {
    const number = new Map<string, string>();
    for (const c of await classes(t.id, t.area)) {
      const m = /^(\d{4})/.exec(c["@name"]);
      if (m) number.set(c["@code"], m[1]);
    }
    for (const row of await estat({ statsDataId: t.id, [t.status === "cat01" ? "cdCat01" : "cdCat02"]: "2" })) {
      const key = number.get(row[`@${t.area}`]);
      if (key) out.set(key, (out.get(key) ?? 0) + (row.$ === "-" ? 0 : Number(row.$)));
    }
  }
  return out;
}

export async function obstetricAreas() {
  const births = await load("births", "city");
  const raw: Array<{ areaCode: string; yearCode: string; value: number | null }> = JSON.parse(readFileSync(join(CACHE, "births.city.json"), "utf8"));
  const all = new Map<string, number>();
  for (const r of raw) if (typeof r.value === "number") all.set(`${r.areaCode}-${String(r.yearCode).slice(0, 4)}`, r.value);
  const birthsOf = (code: string, year: number) => all.get(`${code}-${year}`) ?? at(births as Map<string, Obs>, code, year);

  const list0 = await members("0003124689", "cat01"), list1 = await members("0004024929", "cat02");
  const fac0 = await facilities([{ id: "0003124681", area: "cat01", status: "cat02" }, { id: "0003124715", area: "cat01", status: "cat02" }]);
  const fac1 = await facilities([{ id: "0004024958", area: "cat02", status: "cat01" }, { id: "0004024959", area: "cat02", status: "cat01" }]);
  // 町から市への移行でコードが変わるので、県の番号と名前 (市町村の字を除く) で顔ぶれを比べる
  const signature = (ms: Member[]) => ms.map((m) => `${to2DigitPrefCode(m.code)}:${m.name.replace(/[市町村]$/, "")}`).sort().join(",");
  const before = new Map([...list0].map(([k, v]) => [signature(v.list), k]));

  const areas: Area[] = [];
  let changedMembers = 0, missingBirths = 0;
  for (const [code, v] of list1) {
    if (!v.list.length) continue;
    const old = before.get(signature(v.list));
    if (!old) { changedMembers++; continue; }
    const total = (ms: Member[], year: number) => ms.reduce<number | null>((s, m) => { const b = birthsOf(m.code, year); return s === null || b === null ? null : s + b; }, 0);
    const b0 = total(list0.get(old)!.list, 2014), b1 = total(v.list, 2023);
    if (b0 === null || b1 === null || !b0) { missingBirths++; continue; }
    const f0 = fac0.get(old), f1 = fac1.get(code);
    if (f0 === undefined || f1 === undefined) throw new Error(`圏の施設数がない ${code} ${v.name}`);
    areas.push({ code, name: v.name, f0, f1, b0, b1 });
  }
  const totalOf = (m: Map<string, number>, keys: Iterable<string>) => [...keys].reduce((s, k) => s + (m.get(k) ?? 0), 0);
  return { areas, areaCount: [...list1.values()].filter((v) => v.list.length).length, changedMembers, missingBirths, national0: totalOf(fac0, list0.keys()), national1: totalOf(fac1, list1.keys()), zero1: [...list1].filter(([k, v]) => v.list.length && fac1.get(k) === 0).length };
}
