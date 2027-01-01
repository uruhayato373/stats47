import { describe, expect, it } from "vitest";
import { areaTableSetOf, fetchEstatAreaTables, placeAreaTableRows, type AreaTableSet } from "../ingest/area-tables";
import type { EstatValue } from "../ingest/estat-fetch";
import { METRICS_REGISTRY } from "../registry";

const SET: AreaTableSet = {
  tables: { "01": "0000000001", "47": "0000000047" },
  year: { axis: "cat01", codes: { "001": 1956, "002": 1957 }, byPrefecture: { "47": { "001": 1973, "002": 1974 } } },
};
const row = (year: string, value: string): EstatValue => ({ "@area": "", "@time": "", "@cat01": year, $: value });

describe("1 県 1 枚の表の束", () => {
  it("県の番号と西暦を付け、対応表に無い年の行は捨てる", () => {
    expect(placeAreaTableRows(SET, "01", [row("001", "10"), row("999", "99")])).toEqual([
      expect.objectContaining({ "@area": "01000", "@time": "1956", $: "10" }),
    ]);
  });

  it("年のコードがずれている沖縄は、沖縄だけの対応で読む (同じコードでも別の年)", () => {
    expect(placeAreaTableRows(SET, "47", [row("001", "10")])[0]["@time"]).toBe("1973");
  });

  it("市区町村の名前の対応に無い行 (旧市町村・計) は県の値に混ぜない", () => {
    const set: AreaTableSet = { tables: SET.tables, municipality: { axis: "cat01", areaMap: "m" } };
    const placed = placeAreaTableRows(set, "01", [row("1", "5"), row("2", "6")], { m: { "01": { "1": "01100" } } });
    expect(placed.map((r) => [r["@area"], r.$])).toEqual([["01100", "5"]]);
    expect(() => placeAreaTableRows(set, "02", [], { m: { "01": {} } })).toThrow(/県 02/);
  });

  it("年を時間軸のコードで対応づける束は、表の時間コードを書き換えさせない (平成 21 年 = 21000000 が捨てられ、過去の年が消えた)", async () => {
    const set = areaTableSetOf("commercial-dynamics-2010");
    const asked = new Set<boolean>();
    const result = await fetchEstatAreaTables({ kind: "estat", statsDataId: set.tables["01"]! }, "commercial-dynamics-2010", async (_id, keepsTimeCodes) => {
      asked.add(keepsTimeCodes);
      return { values: [{ "@area": "", "@time": "21000000", $: "5" }], sources: [], raw: { totalNumber: 1, toNumber: 1 } };
    });
    expect([...asked]).toEqual([true]);
    expect(result.values).toHaveLength(47);
    expect(result.values[0]!["@time"]).toBe("2009");
  });

  it("束に無い表番号と、台帳に無い束の名前は止める", async () => {
    const never = async () => {
      throw new Error("読まない");
    };
    await expect(fetchEstatAreaTables({ kind: "estat", statsDataId: "9999999999" }, "soba-planted-area", never)).rejects.toThrow(/束 soba-planted-area の表ではない/);
    expect(() => areaTableSetOf("no-such-set")).toThrow(/no-such-set/);
  });

  it("指標が指す束は台帳にあり、年の軸を値の絞り込みに使っていない", () => {
    const used = Object.values(METRICS_REGISTRY).flatMap((metric) =>
      [metric.source, ...(metric.supplementalSources ?? []).map((s) => s.source)].flatMap((source) =>
        source.kind === "estat" && source.areaTables ? [{ key: metric.key, source, set: areaTableSetOf(source.areaTables) }] : [],
      ),
    );
    expect(used.length).toBeGreaterThan(0);
    for (const { key, source, set } of used) {
      expect(Object.values(set.tables), key).toContain(source.statsDataId);
      if (set.year?.axis === "cat01") expect(source.cdCat01, key).toBeUndefined();
    }
  });
});
