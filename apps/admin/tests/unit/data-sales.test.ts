import { describe, expect, it } from "vitest";

import { datasetPath } from "../../../../config/datasets.mjs";
import { readDataSales, readProductLedger, resolveCandidate, salesExamples, type DevelopmentCandidate } from "@/lib/server/product-ledger";
import { hasError, readJson } from "@/lib/server/state-io";

const item = {
  key: "example", title: "比較表", line: "data-pack-theme", productClass: "theme" as const, channel: "note", status: "published",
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
      { ...item, line: "note-short", productClass: null }, { ...item, line: "knowhow-kit", productClass: null },
      { ...item, productClass: "free-sample" as const }], [landing], [source]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: "比較", use: "地域比較", exampleCount: 2, salesYen: null, pageViews: 0 });
  });

  it("商品群の名前や価格ではなく主分類で拾い、横断パックも同じ一覧に載せる", () => {
    const rows = salesExamples([{ ...item, line: "renamed-line", productClass: "cross" as const }, { ...item, productClass: undefined }], [landing], [source]);
    expect(rows.map((r) => r.productClass)).toEqual(["cross"]);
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

describe("商品開発の候補", () => {
  const example = salesExamples([item], [landing], [source])[0];
  const second = { ...example, name: "別の分野", productId: "other", exampleIds: ["line"] };
  const candidate: DevelopmentCandidate = {
    id: "DC-01", name: "試作", audience: "企画", output: "比較表", check: "基準年", form: "bundle",
    sources: [{ productId: "test", exampleId: "map" }, { productId: "other", exampleId: "line" }],
  };

  it("横断は異なる2商品以上を必要とし、商品と見本を組で照合する", () => {
    expect(resolveCandidate(candidate, [example, second])).toEqual({ names: ["比較", "別の分野"], issues: [] });
    const same = { ...candidate, sources: [candidate.sources[0], { productId: "test", exampleId: "bar" }] };
    expect(resolveCandidate(same, [example]).issues).toContain("別の商品が必要");
    const mismatch = { ...candidate, sources: [candidate.sources[0], { productId: "other", exampleId: "map" }] };
    expect(resolveCandidate(mismatch, [example, second]).issues).toContain("作成例を要照合");
    expect(resolveCandidate(candidate, [example]).issues).toContain("元商品を要照合");
    expect(resolveCandidate(candidate, [example, example, second]).issues).toContain("元商品を要照合");
  });

  it("同梱は一商品で複数の図を使え、持ち込み用の単品は参照元が不要", () => {
    const one: DevelopmentCandidate = { ...candidate, form: "included" };
    expect(resolveCandidate(one, [example, second]).issues).toContain("同梱先を一つ指定");
    const first = candidate.sources[0];
    expect(resolveCandidate({ ...one, sources: [first, first] }, [example]).issues).toContain("見本の重複");
    expect(resolveCandidate({ ...one, sources: [first, { ...first, exampleId: "bar" }] }, [example])).toEqual({ names: ["比較"], issues: [] });
    expect(resolveCandidate({ ...candidate, form: "standalone", sources: [] }, []).issues).toEqual([]);
  });

  it("開発判断を正本から読み、企画を販売件数に加えず、実際の参照先と突合する", () => {
    const { ledger, strategy } = readProductLedger();
    if (!ledger || !strategy) throw new Error("台帳がありません");
    const { development, products } = readDataSales(ledger);
    if (hasError(development) || hasError(products)) throw new Error("開発判断か販売品の読取失敗");
    expect(development.header).toHaveLength(3);
    expect(development.rows.some(([step]) => step === "横断パック")).toBe(true);
    const candidates = strategy.developmentCandidates ?? [];
    expect(new Set(candidates.map((c) => c.name)).size).toBe(candidates.length);
    for (const c of candidates) expect(resolveCandidate(c, products).issues, c.name).toEqual([]);
  });
});

describe("データ商品の全件検収", () => {
  it("正本から商品×工程を作り、販売中の全商品と候補を一行ずつ持ち、工程の件数が全件数に一致する", async () => {
    const { readRollout } = await import("@/lib/server/data-pack-rollout");
    const r = readRollout();
    if (hasError(r)) throw new Error(r.error);
    const { articles } = readJson<{ articles: { key: string; vertical: string; status: string; isPaid: boolean }[] }>(datasetPath("note.articles"));
    const published = articles.filter((a) => a.vertical === "product-sales" && a.isPaid && a.status === "published");
    expect(r.matrix.map((m) => m.articleKey).sort()).toEqual(published.map((a) => a.key).sort());
    for (const p of r.phases) expect(Object.values(p.counts).reduce((t, n) => t + n, 0)).toBe(r.matrix.length);
    const { strategy } = readProductLedger();
    expect(r.candidateRows.map((c) => c.id)).toEqual((strategy?.developmentCandidates ?? []).map((c) => c.id));
  });
});
