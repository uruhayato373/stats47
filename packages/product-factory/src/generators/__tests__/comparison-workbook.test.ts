import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { buildComparisonWorkbook, type ComparisonSpec, expectedShares, REASON_MISSING, REASON_SINGLE_SUPPRESSED, validateSpec } from "../comparison-workbook";
import { FormulaEvaluator, verifyComparisonWorkbook } from "../workbook-verify";
import { auditWorkbook } from "../workbook-audit";

// 架空の入力 (実データではない)。先頭ゼロ・実測ゼロ・欠測・秘匿を含める
const areas = [
  { code: "01000", name: "北の県" },
  { code: "02000", name: "東の県" },
  { code: "13000", name: "都の県" },
  { code: "27000", name: "西の県" },
  { code: "47000", name: "南の県" },
];
const spec: ComparisonSpec = {
  title: "架空の宿泊比較",
  subjectId: "TEST-LODGING",
  areaUnit: "prefecture",
  areas,
  metrics: [
    { key: "guests", label: "延べ宿泊者数", unit: "人泊", year: "2024", source: "架空", mode: "fictitious", values: { "01000": 300, "02000": 0, "13000": 900, "27000": null, "47000": 500 } },
    { key: "rate", label: "客室稼働率", unit: "%", year: "2024", source: "架空", mode: "fictitious", values: { "01000": 55.5, "02000": 40, "13000": "suppressed", "27000": 70, "47000": 61.2 } },
  ],
  selection: ["01000", "13000", "47000"],
  notes: ["人泊は泊数の合計で、実人数ではない"],
  usage: ["黄色のセルで県を選ぶ"],
};

describe("地域比較の分析テンプレート", () => {
  it("同じ入力から同じバイトを作る (検収の記録の SHA と実体を照合できるように)", async () => {
    const first = (await buildComparisonWorkbook(spec)).buffer;
    await new Promise((r) => setTimeout(r, 2100)); // ZIP の日時は 2 秒刻み
    expect((await buildComparisonWorkbook(spec)).buffer.equals(first)).toBe(true);
  });

  it("既定と2通りの選択で、表とグラフ用の列が元の入力と一致する (欠測・秘匿・重複は #N/A、実測ゼロは 0)", async () => {
    const { buffer } = await buildComparisonWorkbook(spec);
    const r = await verifyComparisonWorkbook(buffer, spec, [["東の県", "西の県", "北の県"], ["南の県", "南の県", "都の県"]]);
    expect(r.failures).toEqual([]);
    expect(r.checks).toBeGreaterThan(40);
  });

  it("地域コードの先頭ゼロを文字列で保ち、選択セルに一覧の入力規則がある", async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load((await buildComparisonWorkbook(spec)).buffer as unknown as ArrayBuffer);
    expect(wb.getWorksheet("データ")!.getCell("A2").value).toBe("01000");
    expect(wb.getWorksheet("比較")!.getCell("A5").dataValidation?.type).toBe("list");
  });

  it("実測ゼロは0、欠測は「欠測」、秘匿は「秘匿」と表示し、グラフでは0として描かない", async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load((await buildComparisonWorkbook(spec)).buffer as unknown as ArrayBuffer);
    const ev = new FormulaEvaluator(wb, new Map([["比較!A5", "東の県"], ["比較!A6", "西の県"], ["比較!A7", "都の県"]]));
    expect(ev.cell("比較", "D5")).toBe(0);
    expect(ev.cell("比較", "F5")).toBe(0);
    expect(ev.cell("比較", "D6")).toBe("欠測");
    expect(ev.cell("比較", "F6")).toEqual({ error: "#N/A" });
    expect(ev.cell("比較", "E7")).toBe("秘匿");
    expect(ev.cell("比較", "G7")).toEqual({ error: "#N/A" });
  });

  it("グラフは比較シートのグラフ用の列を参照し、画像ではない", async () => {
    const zip = await JSZip.loadAsync((await buildComparisonWorkbook(spec)).buffer);
    const chart = await zip.file("xl/charts/chart1.xml")!.async("string");
    expect(chart).toContain("<c:f>&apos;比較&apos;!$F$5:$F$7</c:f>".replace(/&apos;/g, "'"));
    expect(Object.keys(zip.files).some((p) => p.startsWith("xl/media/"))).toBe(false);
  });

  it("検査器は壊れた生成物を見逃さない (グラフの参照範囲がずれた場合)", async () => {
    const { buffer } = await buildComparisonWorkbook(spec);
    const zip = await JSZip.loadAsync(buffer);
    const xml = await zip.file("xl/charts/chart1.xml")!.async("string");
    zip.file("xl/charts/chart1.xml", xml.replace("$F$5:$F$7", "$F$5:$F$6"));
    const broken = Buffer.from(await zip.generateAsync({ type: "nodebuffer" }));
    const r = await verifyComparisonWorkbook(broken, spec, []);
    expect(r.failures.some((f) => f.includes("$F$5:$F$7"))).toBe(true);
  });

  it("コードの重複・県と市の取り違え・一覧に無いコード・既定選択の重複・年の欠落は生成を止める", () => {
    expect(() => validateSpec({ ...spec, areas: [...areas, areas[0]] })).toThrow(/重複/);
    expect(() => validateSpec({ ...spec, areas: [...areas, { code: "13101", name: "千代田区" }] })).toThrow(/市区町村コード/);
    expect(() => validateSpec({ ...spec, areaUnit: "municipality" })).toThrow(/都道府県コード/);
    expect(() => validateSpec({ ...spec, areas: [{ code: "1000", name: "x" }, ...areas.slice(1)] })).toThrow(/5桁/);
    expect(() => validateSpec({ ...spec, metrics: [{ ...spec.metrics[0], values: { "99000": 1 } }] })).toThrow(/一覧に無いコード/);
    expect(() => validateSpec({ ...spec, selection: ["01000", "01000", "13000"] })).toThrow(/重複/);
    expect(() => validateSpec({ ...spec, metrics: [{ ...spec.metrics[0], year: "" }] })).toThrow(/年・単位/);
    expect(() => validateSpec({ ...spec, metrics: [] })).toThrow(/1〜2列/);
  });

  it("構成比は公表総額を分母にし、秘匿の業種は差に含め、秘匿1業種と内訳欠測の市は比率を出さない", async () => {
    const muni: ComparisonSpec = {
      ...spec,
      subjectId: "TEST-MUNI",
      areaUnit: "municipality",
      areas: [{ code: "23211", name: "A市" }, { code: "33202", name: "B市" }, { code: "12219", name: "C市" }, { code: "01100", name: "D市" }],
      metrics: [{ key: "total", label: "製造品出荷額等", unit: "百万円", year: "2023", source: "架空", mode: "fictitious", values: { "23211": 1000, "33202": 500, "12219": 400, "01100": 300 } }],
      composition: {
        label: "業種別の製造品出荷額等", unit: "百万円", year: "2023", source: "架空", mode: "fictitious",
        totals: { "23211": 1000, "33202": 500, "12219": 400, "01100": 300 },
        categories: [{ key: "car", label: "輸送機械" }, { key: "chem", label: "化学" }, { key: "food", label: "食料品" }],
        values: { "23211": { car: 800, chem: 100, food: 50 }, "33202": { car: 100, chem: "suppressed", food: 20 }, "12219": { car: 120, chem: "suppressed", food: "suppressed" }, "01100": { car: 10, chem: null, food: 5 } },
      },
      selection: ["23211", "33202", "12219"],
    };
    const { buffer } = await buildComparisonWorkbook(muni);
    const r = await verifyComparisonWorkbook(buffer, muni, [["D市", "A市", "C市"]]);
    expect(r.failures).toEqual([]);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as ArrayBuffer);
    const ev = new FormulaEvaluator(wb);
    expect(ev.cell("構成", "C5")).toBeCloseTo(0.8);
    expect(ev.cell("構成", "F5")).toBeCloseTo(0.05); // その他・秘匿 = (1000 - 950) / 1000
    // 秘匿が 1 業種だけ: 差が秘匿値そのものになるので比率を一切出さない
    expect(ev.cell("構成", "B6")).toBe(REASON_SINGLE_SUPPRESSED);
    expect(ev.cell("構成", "C6")).toEqual({ error: "#N/A" });
    expect(ev.cell("構成", "F6")).toEqual({ error: "#N/A" });
    // 秘匿が 2 業種: 公表された業種の比率は出し、秘匿の 2 業種は差にまとめる (個々は分からない)
    expect(ev.cell("構成", "B7")).toBe("");
    expect(ev.cell("構成", "C7")).toBeCloseTo(0.3);
    expect(ev.cell("構成", "D7")).toEqual({ error: "#N/A" });
    expect(ev.cell("構成", "F7")).toBeCloseTo(0.7);
    // 内訳に欠測がある (原表に内訳が無い) 市は比率を出さない
    const r2 = await verifyComparisonWorkbook(buffer, muni, [["D市", "A市", "C市"]]);
    expect(r2.failures).toEqual([]);
    expect(expectedShares(muni, ["D市", "A市", "C市"], 0).reason).toBe(REASON_MISSING);
  });

  it("横断パックは列ごとに構成元へ戻れ、地域単位の違う構成元を止める", async () => {
    const lineage = [
      { column: "延べ宿泊者数", productId: "P-03", version: "v4", metricKey: "guests", year: "2024", areaUnit: "prefecture" as const, source: "架空" },
      { column: "客室稼働率", productId: "P-03", version: "v4", metricKey: "rate", year: "2024", areaUnit: "prefecture" as const, source: "架空" },
    ];
    const { buffer } = await buildComparisonWorkbook({ ...spec, lineage });
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as ArrayBuffer);
    expect(wb.getWorksheet("構成元")!.getCell("B2").value).toBe("P-03");
    expect(() => validateSpec({ ...spec, lineage: [{ ...lineage[0], areaUnit: "municipality" }, lineage[1]] })).toThrow(/地域単位/);
    expect(() => validateSpec({ ...spec, lineage: [lineage[0]] })).toThrow(/構成元に戻れない列/);
  });
  it("横断パックの構成元シートが版・指標と食い違えば検査器が落とす", async () => {
    const crossSpec: ComparisonSpec = { ...spec, lineage: [
      { column: "延べ宿泊者数", productId: "TEST-A", version: "v1", metricKey: "guests", year: "2024", areaUnit: "prefecture", source: "架空" },
      { column: "客室稼働率", productId: "TEST-B", version: "v2", metricKey: "rate", year: "2024", areaUnit: "prefecture", source: "架空" },
    ] };
    const { buffer } = await buildComparisonWorkbook(crossSpec);
    expect((await verifyComparisonWorkbook(buffer, crossSpec, [])).failures).toEqual([]);
    const wrong = { ...crossSpec, lineage: [crossSpec.lineage![0], { ...crossSpec.lineage![1], version: "v3" }] };
    expect((await verifyComparisonWorkbook(buffer, wrong, [])).failures.some((f) => f.includes("TEST-B v3"))).toBe(true);
    expect(() => validateSpec({ ...crossSpec, lineage: [crossSpec.lineage![0]] })).toThrow(/構成元に戻れない列/);
  });
});

describe("販売前の Excel の値以外の検査 (workbook-audit)", () => {
  const spec: ComparisonSpec = {
    title: "テスト", subjectId: "TEST-AUDIT", areaUnit: "prefecture",
    areas: [{ code: "01000", name: "北海道" }, { code: "13000", name: "東京都" }, { code: "47000", name: "沖縄県" }],
    metrics: [{ key: "a", label: "指標A", unit: "人", year: "2024", source: "テスト", mode: "real", values: { "01000": 1, "13000": 0, "47000": null } }],
    selection: ["01000", "13000", "47000"], notes: [], usage: ["選ぶ"],
  };
  it("生成したままの Excel は合格する", async () => {
    const { buffer } = await buildComparisonWorkbook(spec);
    expect((await auditWorkbook(buffer, 1)).failures).toEqual([]);
  });
  it("外部リンク・隠しシート・作業用シート・個人名・固定画像・#REF! を検出する (意図的に壊して確かめる)", async () => {
    const { buffer } = await buildComparisonWorkbook(spec);
    const zip = await JSZip.loadAsync(buffer);
    zip.file("xl/externalLinks/externalLink1.xml", "<externalLink/>");
    zip.file("xl/media/image1.png", "x");
    zip.file("xl/workbook.xml", (await zip.file("xl/workbook.xml")!.async("string")).replace('name="出典" state="visible"', 'name="出典" state="hidden"'));
    zip.file("docProps/core.xml", (await zip.file("docProps/core.xml")!.async("string")).replace("<cp:lastModifiedBy>Unknown</cp:lastModifiedBy>", "<cp:lastModifiedBy>山田太郎</cp:lastModifiedBy>"));
    const broken = await zip.generateAsync({ type: "nodebuffer" });
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(broken as unknown as ArrayBuffer);
    wb.addWorksheet("作業用");
    wb.getWorksheet("比較")!.getCell("Z1").value = { formula: "[1]Sheet1!A1", result: { error: "#REF!" } } as ExcelJS.CellValue;
    const rewritten = Buffer.from(await wb.xlsx.writeBuffer());
    const f = (await auditWorkbook(broken, 1)).failures.join(" / ");
    expect(f).toMatch(/外部ブックへのリンク/);
    expect(f).toMatch(/固定画像/);
    expect(f).toMatch(/隠しシート/);
    expect(f).toMatch(/最終更新者に名前/);
    const g = (await auditWorkbook(rewritten, 1)).failures.join(" / ");
    expect(g).toMatch(/想定外のシート「作業用」/);
    expect(g).toMatch(/外部参照か #REF!/);
    expect(g).toMatch(/#REF!/);
  });
});
