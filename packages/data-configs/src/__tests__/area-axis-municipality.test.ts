import { describe, expect, it } from "vitest";
import { resolveCodedAreaAxis, resolveSequentialMunicipalityAxis } from "../area-axis";

const CITIES = [
  { cityCode: "13100", cityName: "東京都 特別区部", level: "2" },
  { cityCode: "13101", cityName: "東京都 千代田区", level: "3" },
  { cityCode: "34208", cityName: "広島県 府中市", level: "2" },
  { cityCode: "13206", cityName: "東京都 府中市", level: "2" },
  { cityCode: "39405", cityName: "高知県 檮原町", level: "2" },
];
const row = (code: string, name: string) => ({ code, name });

describe("resolveSequentialMunicipalityAxis", () => {
  it("同名の市を並び順で別の県に割り当て、特別区を外し、字体の違いをそろえる", () => {
    const rows = [row("1", "特別区"), row("2", "府中市"), row("3", "府中市"), row("4", "梼原町")];
    expect([...resolveSequentialMunicipalityAxis(rows, CITIES)]).toEqual([["2", "13206"], ["3", "34208"], ["4", "39405"]]);
  });

  it("県名が付く年の表も読む", () => {
    const rows = [row("2", "東京都_府中市"), row("3", "広島県_府中市"), row("4", "高知県_梼原町")];
    expect(resolveSequentialMunicipalityAxis(rows, CITIES).get("3")).toBe("34208");
  });

  it("県名が順番と食い違うなら止める", () => {
    const rows = [row("2", "広島県_府中市"), row("3", "東京都_府中市"), row("4", "梼原町")];
    expect(() => resolveSequentialMunicipalityAxis(rows, CITIES)).toThrow(/1 行目/);
  });

  it("市町村が 1 件でも欠けるなら、ずれた値を配信しないよう止める", () => {
    expect(() => resolveSequentialMunicipalityAxis([row("2", "府中市"), row("4", "梼原町")], CITIES)).toThrow(/2 件/);
  });
});

describe("resolveCodedAreaAxis", () => {
  it("名前の頭のコードで県と市区町村を読み、二次医療圏と消えた市町村は地域にしない", () => {
    const rows = [
      row("1", "13　　東京都"),
      row("2", "1301　区中央部"),
      row("3", "13101 千代田区"),
      row("4", "【13206】府中市"),
      row("5", "【39405】高岡郡檮原町"),
      row("6", "【13999】消えた町"),
      row("7", "全国"),
    ];
    const { byCode, unresolved, missingPrefectures } = resolveCodedAreaAxis(rows, CITIES);
    expect([...byCode]).toEqual([["1", "13000"], ["3", "13101"], ["4", "13206"], ["5", "39405"]]);
    expect(unresolved).toEqual([]);
    expect(missingPrefectures).toHaveLength(46);
  });

  it("コードは合うのに名前が違う行は、別の自治体の値にしないよう地域にしない", () => {
    const { byCode, unresolved } = resolveCodedAreaAxis([row("1", "【13206】調布市"), row("2", "【34】岡山県")], CITIES);
    expect(byCode.size).toBe(0);
    expect(unresolved.map((m) => m.code)).toEqual(["1", "2"]);
  });
});
