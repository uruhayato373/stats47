import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { KSJ_ATTRIBUTE_LEDGERS, ksjDatasetPrefectureSource, ksjPropertyRenames } from "../attributes";
import { convertGeoJsonFeatureCollectionToTopoJson } from "../converter";
import { GIS_DATASETS } from "../datasets";
import { prefCodeFromSource, type PrefectureSource } from "../prefecture-assign";
import { KSJ_CODE_CONFIG } from "../registry";

/**
 * 県の帰属の宣言 (prefectureSource) と属性名の付け替え (propertyMap) を、registry.ts・property-map.ts の写しから
 * 属性の原典台帳へ移した (GIS-ATTRIBUTE-LEDGER-01)。移す前の値をここに固定し、変換の結果が変わっていないことを示す。
 * 下の 2 つの表は移す前 (registry.ts の prefectureSource と property-map.ts の対応表) の写しで、増やさない・変えない
 * (台帳の変更で結果が変わるなら、この表を直すのではなく、変更が意図したものかを確かめる)。
 */
const PREFECTURE_SOURCES_BEFORE: Readonly<Record<string, PrefectureSource>> = {
  W09: { kind: "muniCode", field: "W09_002" },
  W01: { kind: "address", field: "W01_013" },
  P03: { kind: "address", field: "P03_0003" },
  P35: { kind: "prefName", field: "P35_003" },
  P12: { kind: "prefCode", field: "P12_003" },
  C09: { kind: "muniCode", field: "C09_003" },
};

const PROPERTY_RENAMES_BEFORE: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  N02: {
    N02_001: "railwayType",
    N02_002: "serviceProviderType",
    N02_003: "lineName",
    N02_004: "operatorName",
    N02_005: "stationName",
    N02_005c: "stationCode",
    N02_005g: "stationGroupCode",
  },
  S12: {
    S12_001: "stationName",
    S12_001c: "stationCode",
    S12_001g: "stationGroupCode",
    S12_002: "operatorName",
    S12_003: "lineName",
    S12_004: "railwayType",
    S12_005: "serviceProviderType",
  },
  P04: {
    P04_001: "facilityType",
    P04_002: "facilityName",
    P04_003: "address",
    P04_004: "departments1",
    P04_005: "departments2",
    P04_006: "departments3",
    P04_007: "administratorType",
    P04_008: "beds",
  },
};

describe("県の帰属の宣言は属性の台帳から引き、移す前と同じ", () => {
  it.each(Object.entries(PREFECTURE_SOURCES_BEFORE))("%s は移す前の宣言と同じ", (dataId, before) => {
    expect(ksjDatasetPrefectureSource(dataId)).toEqual(before);
  });

  it("移す前に宣言が無かった取り込み対象は、台帳でも宣言なし (県ポリゴンへの空間結合のまま)。N08 は交通網の変遷が読む空港の宣言だけ", () => {
    const declared = new Set(Object.keys(PREFECTURE_SOURCES_BEFORE));
    for (const dataId of KSJ_ATTRIBUTE_LEDGERS.keys()) {
      if (declared.has(dataId)) continue;
      const source = ksjDatasetPrefectureSource(dataId);
      if (dataId === "N08") expect(source).toEqual({ kind: "muniCode", field: "N08_001" });
      else expect(source, dataId).toBeNull();
    }
  });

  it("registry.ts は県の帰属・属性名の付け替えを持たない (写しを作らない)", () => {
    for (const config of KSJ_CODE_CONFIG.values()) {
      expect(config, config.dataId).not.toHaveProperty("prefectureSource");
      expect(config, config.dataId).not.toHaveProperty("propertyMap");
    }
    const source = readFileSync(resolve(__dirname, "../registry.ts"), "utf8");
    expect(source).not.toMatch(/^\s*prefectureSource\s*:/m);
    expect(source).not.toMatch(/^\s*propertyMap\s*:/m);
  });

  it("ランキング対象のデータ (W09・C28・N02) の結果が移す前と同じ", () => {
    const targets = GIS_DATASETS.filter((dataset) => dataset.isRankingTarget).map((dataset) => dataset.dataId);
    expect(targets.sort()).toEqual(["C28", "N02", "W09"]);
    for (const dataId of targets) {
      expect(ksjDatasetPrefectureSource(dataId), dataId).toEqual(PREFECTURE_SOURCES_BEFORE[dataId] ?? null);
    }
  });

  it("宣言した属性で実際に県が決まる (P12 は 5 桁の資源 ID ではなく都道府県コードを見る)", () => {
    const p12 = ksjDatasetPrefectureSource("P12")!;
    expect(prefCodeFromSource({ P12_001: "13101", P12_003: "27" }, p12)).toBe("27");
    const dam = ksjDatasetPrefectureSource("W01")!;
    expect(prefCodeFromSource({ W01_013: "青森県青森市大字駒込" }, dam)).toBe("02");
    expect(prefCodeFromSource({ W09_002: "25201" }, ksjDatasetPrefectureSource("W09")!)).toBe("25");
  });
});

describe("属性名の付け替えは属性の台帳から引き、移す前と同じ", () => {
  it.each(Object.entries(PROPERTY_RENAMES_BEFORE))("%s は移す前の対応表と同じ", (dataId, before) => {
    expect(ksjPropertyRenames(dataId)).toEqual(before);
  });

  it("付け替えが無かったデータは付け替えなし", () => {
    for (const dataId of KSJ_ATTRIBUTE_LEDGERS.keys()) {
      if (dataId in PROPERTY_RENAMES_BEFORE) continue;
      expect(ksjPropertyRenames(dataId), dataId).toEqual({});
    }
  });

  it("変換の結果の属性名が移す前と同じ (S12 は付け替え・未登録の属性は原名のまま、台帳に無いデータは何も変えない)", () => {
    const convert = (dataId: string, properties: Record<string, unknown>) => {
      const { topology } = convertGeoJsonFeatureCollectionToTopoJson(
        {
          type: "FeatureCollection",
          features: [{ type: "Feature", properties, geometry: { type: "Point", coordinates: [139.7, 35.7] } }],
        } as never,
        dataId,
        { quantize: 1_000_000, simplifyQuantile: 0 },
      );
      const object = Object.values(topology.objects)[0] as { geometries: { properties: Record<string, unknown> }[] };
      return object.geometries[0].properties;
    };
    expect(convert("S12", { S12_001: "新宿", S12_002: "JR東日本", S12_003: "山手線", S12_059: 1 })).toEqual({
      stationName: "新宿",
      operatorName: "JR東日本",
      lineName: "山手線",
      S12_059: 1,
    });
    expect(convert("P04", { P04_002: "病院", P04_008: 10, P04_009: "1" })).toEqual({
      facilityName: "病院",
      beds: 10,
      P04_009: "1",
    });
    expect(convert("A38", { A38a_001: "13", A38a_002: "新宿区" })).toEqual({ A38a_001: "13", A38a_002: "新宿区" });
  });
});
