/** お試し版が選んだ指標だけを含み、同じ入力から同じ中身になることを確かめる */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { buildTrialPack, datasetsFromSoldPack, selectTrialDatasets } from "../../build/trial-pack";
import type { Dataset } from "../../data/dataset";
import { PREFECTURE_CODES5 } from "../../data/prefectures";

const dataset = (indicator: string): Dataset => ({
  indicator,
  unit: "人",
  year: "2024",
  category: "miningindustry",
  source: { surveyName: "調査", tableName: "表", statsDataId: "0000000000", url: "https://example.test/", year: "2024", retrievedAt: "2026-12-26", unit: "人", transform: "なし", notes: "" },
  values: PREFECTURE_CODES5.map((code5, i) => (i === 1 ? { code5, value: null, missing: "missing" as const } : { code5, value: i })),
}) as unknown as Dataset;

const all = [dataset("甲"), dataset("乙"), dataset("丙")];
const spec = { productId: "P-09", indicators: ["甲", "乙"], fullIndicatorCount: 3 };
const dir = mkdtempSync(join(tmpdir(), "trial-pack-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("trial-pack", () => {
  it("一覧に無い指標と重複、全指標の収録を止める", async () => {
    expect(() => selectTrialDatasets(all, ["甲", "甲"])).toThrow("重複");
    expect(() => selectTrialDatasets(all, ["丁"])).toThrow("一意");
    await expect(buildTrialPack({ ...spec, indicators: ["甲", "乙", "丙"] }, all, join(dir, "full"))).rejects.toThrow("全指標");
  });

  it("販売版の CSV から値と出典を読み、欠測を0にしない", () => {
    const rows = PREFECTURE_CODES5.map((code, i) => `${code},県,${i === 1 ? "" : i}`);
    const dataCsv = `\uFEFF${["都道府県コード,都道府県,甲（人・2023）", ...rows].join("\r\n")}\r\n`;
    const sources = `\uFEFF調査名,表名,statsDataId,URL,年,取得日,単位,加工式,注意事項\r\n調査,甲,0,https://example.test/,2023,2026-10-13,人,"a,b",\r\n`;
    const [ds] = datasetsFromSoldPack(dataCsv, sources, ["甲"], "miningindustry");
    expect(ds).toMatchObject({ unit: "人", year: "2023", source: { transform: "a,b" } });
    expect(ds.values[0].value).toBe(0);
    expect(ds.values[1].value).toBeNull();
    expect(() => datasetsFromSoldPack(dataCsv, sources, ["乙"], "miningindustry")).toThrow("一意");
  });

  it("選んだ指標だけを収録し、欠測を空欄にして、2回とも同じ SHA になる", async () => {
    const a = await buildTrialPack(spec, all, join(dir, "a"));
    await new Promise((r) => setTimeout(r, 2100));
    const b = await buildTrialPack(spec, all, join(dir, "b"));
    expect(b).toEqual(a);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(join(dir, "a", "trial.xlsx"));
    const sheet = wb.getWorksheet("一覧")!;
    expect(sheet.getRow(1).actualCellCount).toBe(4);
    expect(sheet.getCell("C3").value).toBeNull();
    expect(String(wb.getWorksheet("使い方")!.getCell("A3").value)).toContain("お試し版");
    expect(readFileSync(join(dir, "a", "data.csv"), "utf8")).not.toContain("丙");
  });
});
