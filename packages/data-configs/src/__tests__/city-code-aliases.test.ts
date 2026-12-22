import { describe, expect, it } from "vitest";
import { isCityAreaCode } from "@stats47/area";
import { normalizeCityCodes } from "../ingest/city-source";

const value = (area: string) => ({ "@area": area, "@time": "2024000000", $: "1" }) as Parameters<typeof normalizeCityCodes>[1][number];

describe("normalizeCityCodes", () => {
  it("人口動態総覧の政令市と都区部を標準の地域コードへ直す", () => {
    const codes = normalizeCityCodes("0003411564", ["14010", "13010", "40010"].map(value)).map((v) => v["@area"]);
    expect(codes).toEqual(["14100", "13100", "40100"]);
    expect(codes.every(isCityAreaCode)).toBe(true);
  });

  it("標準のコードの市と、対応の無い表は変えない", () => {
    expect(normalizeCityCodes("0003411564", [value("03201")])[0]["@area"]).toBe("03201");
    expect(normalizeCityCodes("0000020201", [value("14010")])[0]["@area"]).toBe("14010");
  });
});
