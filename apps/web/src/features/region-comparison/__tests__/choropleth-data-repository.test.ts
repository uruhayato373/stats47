// @vitest-environment node
import { fetchFromR2AsJson } from "@stats47/r2-storage/server";
import { describe, expect, it, vi } from "vitest";

import { fetchChoroplethMapData, PREF_CODE_TO_ROMAJI } from "../repositories/choropleth-data-repository";

vi.mock("@stats47/r2-storage/server", () => ({ fetchFromR2AsJson: vi.fn() }));

describe("PREF_CODE_TO_ROMAJI", () => {
  it("全47都道府県のマッピングが存在する", () => {
    for (let i = 1; i <= 47; i++) {
      const code = String(i).padStart(2, "0");
      expect(PREF_CODE_TO_ROMAJI[code], `コード ${code} のマッピングがない`).toBeTruthy();
    }
  });

  it("代表的なマッピングが正しい", () => {
    expect(PREF_CODE_TO_ROMAJI["01"]).toBe("hokkaido");
    expect(PREF_CODE_TO_ROMAJI["13"]).toBe("tokyo");
    expect(PREF_CODE_TO_ROMAJI["27"]).toBe("osaka");
    expect(PREF_CODE_TO_ROMAJI["47"]).toBe("okinawa");
  });

  it("存在しないコードは undefined を返す", () => {
    expect(PREF_CODE_TO_ROMAJI["00"]).toBeUndefined();
    expect(PREF_CODE_TO_ROMAJI["48"]).toBeUndefined();
    expect(PREF_CODE_TO_ROMAJI["99"]).toBeUndefined();
  });
});

describe("fetchChoroplethMapData", () => {
  // 旧接頭辞 blog/ は app/blog/ へ移行済み。旧キーを読むと比較ページの地図が黙って消える
  it("人口比のファイルを移行後の app/blog/ から読む", async () => {
    vi.mocked(fetchFromR2AsJson).mockImplementation(async (key) => (key.startsWith("blog/") ? null : { key }));

    const data = await fetchChoroplethMapData("population", ["13000", "27000"]);

    expect(data).toEqual({
      "13000": {
        topo: { key: "gis/mlit/20240101/13/13_city.topojson" },
        ratios: { key: "app/blog/population-choropleth/data/population-ratio-tokyo.json" },
      },
      "27000": {
        topo: { key: "gis/mlit/20240101/27/27_city.topojson" },
        ratios: { key: "app/blog/population-choropleth/data/population-ratio-osaka.json" },
      },
    });
  });
});
