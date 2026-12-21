import { describe, expect, it } from "vitest";

import { datasetPath } from "../../../../config/datasets.mjs";
import { readDataSales, readProductLedger, salesExamples } from "@/lib/server/product-ledger";
import { hasError, readJson } from "@/lib/server/state-io";

const item = {
  key: "example", title: "比較表", line: "data-pack-theme", channel: "note", status: "published",
  salesYen: null, pageViews: 0,
};
const landing = {
  productId: "test", articleKey: item.key, displayTitle: "比較", useCases: [{ title: "地域比較" }],
  examples: [{ id: "map" }, { id: "bar" }],
};
const source = {
  productId: "test",
  examples: ["bar", "map"].map((id) => ({ id, figures: [{ file: id + ".png" }] })),
};

describe("データ販売の管理表示", () => {
  it("販売中のnoteデータ商品だけを取り、未計測と実測ゼロを保つ", () => {
    const rows = salesExamples([item, { ...item, status: "draft" }, { ...item, channel: "kdp" },
      { ...item, line: "note-short" }, { ...item, line: "knowhow-kit" }], [landing], [source]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: "比較", use: "地域比較", exampleCount: 2, salesYen: null, pageViews: 0 });
  });

  it("見本なし、異なる商品、重複、空の図は件数を確定せず、販売行を残す", () => {
    const count = (sources: typeof source[]) => salesExamples([item], [landing], sources)[0].exampleCount;
    expect(count([])).toBeNull();
    expect(count([{ ...source, productId: "other" }])).toBeNull();
    expect(count([source, source])).toBeNull();
    expect(count([{ ...source, examples: [source.examples[0], source.examples[0]] }])).toBeNull();
    expect(count([{ ...source, examples: [source.examples[0], { id: "map", figures: [] }] }])).toBeNull();
    expect(salesExamples([item], [], [source])[0]).toMatchObject({ name: "比較表", exampleCount: null });
  });

  it("事業戦略の表と商品台帳を参照し、方針欠落や商品群の読み落としを検出する", () => {
    const { ledger } = readProductLedger();
    if (!ledger) throw new Error("商品の台帳がありません");
    const { policy, products } = readDataSales(ledger);
    if (hasError(policy) || hasError(products)) throw new Error("販売手順または商品一覧の読取失敗");
    expect(policy.header).toHaveLength(3);
    expect(policy.rows.length).toBeGreaterThan(0);
    const { articles } = readJson<{ articles: { key: string; vertical: string; status: string; isPaid: boolean }[] }>(datasetPath("note.articles"));
    const published = articles.filter((a) => a.vertical === "product-sales" && a.isPaid && a.status === "published");
    expect(products.map((p) => p.key).sort()).toEqual(published.map((a) => a.key).sort());
    expect(products.length).toBeGreaterThan(0);
    expect(products.filter((p) => !p.use || !p.exampleCount).map((p) => p.key)).toEqual([]);
  });
});
