import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { KSJ_ATTRIBUTE_LEDGERS } from "../attributes";
import { compareInventoryToLedgers, readAttributeInventory, type AttributeInventory } from "../attribute-inventory";

const INVENTORY_PATH = resolve(__dirname, "../../../../../data/geo/attribute-inventory.json");

/**
 * 観測した属性 (data/geo/attribute-inventory.json) と属性の原典台帳 (data/geo/attributes) の突き合わせ (GIS-ATTRIBUTE-LEDGER-01)。
 * R2 は読まない。観測にあって台帳に無い属性は下の縮小専用の一覧で固定し (増やす変更は落ちる)、
 * 台帳にあって観測に無い属性はエラーにする。
 */

/** 観測にあって台帳に無い属性。減らす方向にだけ編集する (整理したら消す)。空なら未整理なし */
const KNOWN_UNORGANIZED: readonly string[] = [];

const ledgerView = KSJ_ATTRIBUTE_LEDGERS as unknown as Parameters<typeof compareInventoryToLedgers>[1];

describe("観測と属性の原典台帳の突き合わせ", () => {
  const inventory = readAttributeInventory(INVENTORY_PATH);
  const result = compareInventoryToLedgers(inventory, ledgerView);

  it("台帳にあって観測に無い属性は無い", () => {
    expect(result.missingInObservation).toEqual([]);
  });

  it("観測にあって台帳に無い属性は縮小専用の一覧と一致する (増やさない・整理したら一覧から消す)", () => {
    expect(result.unorganized).toEqual([...KNOWN_UNORGANIZED].sort());
  });

  it("未整理の件数を出す (データ数・観測した属性数・未整理の属性数)", () => {
    console.info(
      `[GIS-ATTRIBUTE-LEDGER-01] 観測データ ${result.observedDatasets} 件・観測属性 ${result.observedAttributes} 件・未整理属性 ${result.unorganized.length} 件・台帳に対する観測欠落 ${result.missingInObservation.length} 件`,
    );
    expect(result.observedDatasets).toBeGreaterThanOrEqual(KSJ_ATTRIBUTE_LEDGERS.size);
  });

  describe("壊した入力で落ちる", () => {
    const base: AttributeInventory = structuredClone(inventory);

    it("観測に台帳に無い属性を足すと unorganized に出る", () => {
      const broken = structuredClone(base);
      broken.datasets.N02.featureTypes.Station.attributes.push("N02_999");
      expect(compareInventoryToLedgers(broken, ledgerView).unorganized).toEqual(["N02/Station/N02_999"]);
    });

    it("観測から台帳の属性を消すと missingInObservation に出る", () => {
      const broken = structuredClone(base);
      broken.datasets.N02.featureTypes.Station.attributes = broken.datasets.N02.featureTypes.Station.attributes.filter((name) => name !== "N02_005");
      expect(compareInventoryToLedgers(broken, ledgerView).missingInObservation).toEqual(["N02/Station/N02_005"]);
    });

    it("データごと観測が無いと missingInObservation に出る", () => {
      const broken = structuredClone(base);
      delete broken.datasets.N08;
      expect(compareInventoryToLedgers(broken, ledgerView).missingInObservation).toEqual(["N08 (データごと観測なし)"]);
    });

    it("台帳に無いデータの観測は未整理に数える", () => {
      const broken = structuredClone(base);
      broken.datasets.Z99 = { featureTypes: { X: { versions: ["01"], attributes: ["Z99_001"], observedAt: "2026-12-17" } } };
      expect(compareInventoryToLedgers(broken, ledgerView).unorganized).toEqual(["Z99/X/Z99_001"]);
    });
  });
});
