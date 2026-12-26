/** 市区町村の比較 Excel の生成器を合成データで確かめる: 欠測と人口0を0件にしない・順位と中央値・改ざんの検出 */
import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import {
  PEER_METRICS,
  PEER_YEARS,
  STATUS_MISSING,
  STATUS_NO_POPULATION,
  bandOf,
  buildPeerRows,
  buildPeerWorkbook,
  peerAnnualCsv,
  type PeerTown,
} from "../municipal-peer";
import { parseQuotedCsv, verifyPeerWorkbook } from "../municipal-peer-verify";

const town = (code: string, name: string, population: number | null, count: number | null): PeerTown => ({
  code,
  name,
  population,
  counts: Object.fromEntries(PEER_METRICS.map((m) => [m.key, Object.fromEntries(PEER_YEARS.map((y) => [y, count]))])),
});

const towns = [
  town("01001", "A県 甲町", 5_000, 10),
  town("01002", "A県 乙町", 5_000, 10),
  town("01003", "A県 丙町", 5_000, -5),
  town("02001", "B県 丁町", 20_000, 4),
  town("02002", "B県 欠町", 5_000, null),
  town("02003", "B県 無人町", 0, 0),
];
const rows = buildPeerRows(towns);
const spec = {
  title: "テスト",
  rows,
  selection: ["01001", "01003", "02002"],
  sources: [{ label: "移動", survey: "調査", statsDataId: "0003419945", url: "https://example.test/", retrievedAt: "2026-12-26" }],
};

describe("municipal-peer", () => {
  it("人口区分の境界は上の値を含まない", () => {
    expect([bandOf(9_999), bandOf(10_000), bandOf(300_000), bandOf(0), bandOf(null)]).toEqual(["1万人未満", "1万〜3万人", "30万人以上", "", ""]);
  });

  it("同じ値は同じ順位にし、欠測と人口0は率も順位も作らない", () => {
    const cell = (code: string) => rows.find((r) => r.town.code === code)!.cells[0];
    expect([cell("01001").bandRank, cell("01002").bandRank, cell("01003").bandRank]).toEqual([1, 1, 3]);
    expect(cell("01001").rate).toBeCloseTo(2);
    expect(cell("01001").bandN).toBe(3);
    expect(cell("01001").bandMedian).toBeCloseTo(2);
    expect(cell("02002")).toMatchObject({ rate: null, status: STATUS_MISSING, bandRank: null });
    expect(cell("02003")).toMatchObject({ rate: null, status: STATUS_NO_POPULATION, prefRank: null });
  });

  it("地域の重複と一覧に無い選択を止める", async () => {
    expect(() => buildPeerRows([towns[0], towns[0]])).toThrow("重複");
    await expect(buildPeerWorkbook({ ...spec, selection: ["01001", "01001", "01002"] })).rejects.toThrow("重複のない3件");
    await expect(buildPeerWorkbook({ ...spec, selection: ["01001", "01002", "99999"] })).rejects.toThrow("一覧に無い");
  });

  it("同じ入力から同じ中身になり、別の選び方でも検算が通る", async () => {
    const [a, b] = [await buildPeerWorkbook(spec), await buildPeerWorkbook(spec)];
    expect(a.equals(b)).toBe(true);
    const result = await verifyPeerWorkbook(a, peerAnnualCsv(rows), [spec.selection, ["02003", "02001", "01002"]]);
    expect(result.failures).toEqual([]);
    const zip = await JSZip.loadAsync(a);
    expect(Object.keys(zip.files).filter((f) => /^xl\/charts\/chart\d+\.xml$/.test(f))).toHaveLength(PEER_METRICS.length);
  });

  it("原数を書き換えると検算が失敗する", async () => {
    const tampered = peerAnnualCsv(rows).replace('"2025","10"', '"2025","11"');
    const result = await verifyPeerWorkbook(await buildPeerWorkbook(spec), tampered, [spec.selection]);
    expect(result.failures.length).toBeGreaterThan(0);
  });

  it("CSV は欠測を空欄にする", () => {
    const line = parseQuotedCsv(peerAnnualCsv(rows)).find((r) => r[0] === "02002");
    expect(line?.[5]).toBe("");
  });
});
