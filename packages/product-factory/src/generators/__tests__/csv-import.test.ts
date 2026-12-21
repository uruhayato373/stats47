import { describe, expect, it } from "vitest";
import { importAreaCsv } from "../csv-import";

// 架空の地域一覧と CSV (実データではない)
const areas = [
  { code: "01000", name: "北海道" },
  { code: "02000", name: "青森県" },
  { code: "13000", name: "東京都" },
];
const opts = { areas, areaUnit: "prefecture" as const, year: "2025", source: "自社調べ (架空)" };

describe("持ち込み CSV の取り込み", () => {
  it("列名の表記ゆれ・先頭ゼロの欠落・桁区切りを直し、直したことを記録する", () => {
    const r = importAreaCsv("\uFEFFcode,都道府県,店舗数(店),売上(百万円)\n1000,北海道,\"1,200\",30.5\n2,青森県,0,-\n13000,東京都,X,12\n", opts);
    expect(r.errors).toEqual([]);
    expect(r.metrics.map((m) => [m.label, m.unit])).toEqual([["店舗数", "店"], ["売上", "百万円"]]);
    expect(r.metrics[0].values).toEqual({ "01000": 1200, "02000": 0, "13000": "suppressed" });
    expect(r.metrics[1].values["02000"]).toBeNull();
    expect(r.fixes.some((f) => f.includes("「1000」を「01000」"))).toBe(true);
    expect(r.fixes.some((f) => f.includes("桁区切り"))).toBe(true);
    expect(r.fixes.some((f) => f.includes("列名「code」"))).toBe(true);
  });

  it("実測ゼロは 0 のまま、欠測・秘匿は 0 にしない", () => {
    const r = importAreaCsv("地域コード,件数(件)\n01000,0\n02000,\n13000,秘匿\n", opts);
    expect(r.metrics[0].values).toEqual({ "01000": 0, "02000": null, "13000": "suppressed" });
  });

  it("重複・一覧に無いコード・数値でない値・地域名の食い違い・単位の欠落は止めて行番号を返す", () => {
    expect(importAreaCsv("地域コード,件数(件)\n01000,1\n1000,2\n", opts).errors).toEqual(["3行目: 地域コード 01000 が 2行目と重複"]);
    expect(importAreaCsv("地域コード,件数(件)\n47000,1\n", opts).errors[0]).toMatch(/47000 が地域一覧に無い/);
    expect(importAreaCsv("地域コード,件数(件)\n01000,約3\n", opts).errors[0]).toMatch(/数値・欠測・秘匿のどれでもない/);
    expect(importAreaCsv("地域コード,地域名,件数(件)\n01000,青森県,1\n", opts).errors[0]).toMatch(/地域名「青森県」/);
    expect(importAreaCsv("地域コード,件数\n01000,1\n", opts).errors[0]).toMatch(/単位が無い/);
    expect(importAreaCsv("名前,件数(件)\n北海道,1\n", opts).errors[0]).toMatch(/地域コードの列が無い/);
  });
});
