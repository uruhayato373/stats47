import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { adminStatPilotProgress } from "@/lib/admin-stat-pilot";
import { buildGateBoard, GATE_NAMES, gateRowsFromTable, type GateInputs } from "@/lib/strategy-gates";
import { strategyGateBoard } from "@/lib/server/strategy-gates";

/**
 * 事業戦略 §5 のゲート表 (/strategy/status の「今週の判断」) を守る。
 * 画面は判定を作らず、既存の判定 (measurementGate・pilot readiness・売上の計測範囲) を読むだけにする。
 * 表の行が増減したら、判定元の対応を決め直すまでここで止める。
 */
const REPO = path.resolve(__dirname, "../../../..");

const HEADER = ["Gate", "通過条件", "未達時"];
const TABLE_ROWS = GATE_NAMES.map((name) => [name, `${name} の通過条件`, `${name} の未達時`]);
const NO_PILOT = adminStatPilotProgress(null);
const NO_INPUTS: GateInputs = {
  measurementGate: null,
  pilotReadiness: null,
  adsenseCoverage: null,
  adminStatPilot: NO_PILOT,
  traffic: null,
  productExpansion: null,
  asOf: "2026-11-12T00:00:00Z",
};

describe("事業戦略 §5 のゲート表", () => {
  afterEach(() => {
    delete process.env.STATS47_PROJECT_ROOT;
  });

  it("現物の §5 の表は 6 行で、行が増減したら判定元の対応と食い違って落ちる", () => {
    process.env.STATS47_PROJECT_ROOT = REPO;
    const board = strategyGateBoard();
    expect(board.error).toBeNull();
    expect(board.rows.map((r) => r.name)).toEqual([...GATE_NAMES]);
    expect(board.issues).toEqual([]);
  });

  it("現物の 6 行すべてが 通過・未達・判定元なし のどれかになり、判定元の無い B2B基盤 は判定元なしと出る", () => {
    process.env.STATS47_PROJECT_ROOT = REPO;
    const board = strategyGateBoard();
    expect(board.rows).toHaveLength(6);
    for (const row of board.rows) {
      expect(["pass", "fail", "no-source"]).toContain(row.state);
      expect(row.passCondition).not.toBe("");
      expect(row.onFail).not.toBe("");
    }
    const by = Object.fromEntries(board.rows.map((r) => [r.name, r]));
    expect(by["B2B基盤"].state).toBe("no-source");
    // 現物の表と記録を読めて、画面の外の判定関数の結果が出る (値は週で変わるので状態は固定しない)
    expect(by["トラフィック拡大"].note).toMatch(/^\d{4}-W\d{2}: /);
    expect(by["商品横展開"].note).toMatch(/^pilot \d+ 件/);
  });

  it("トラフィック拡大と商品横展開は、画面の外の判定関数の状態と理由をそのまま写す", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const board = buildGateBoard(rows, {
      ...NO_INPUTS,
      traffic: { state: "fail", note: "2026-W47: どの段階も未到達" },
      productExpansion: { state: "fail", note: "pilot 1 件のうち 1 件", lacking: ["KDP: 停止条件なし"] },
    });
    const by = Object.fromEntries(board.rows.map((r) => [r.name, r]));
    expect(by["トラフィック拡大"]).toMatchObject({ state: "fail", note: "2026-W47: どの段階も未到達" });
    expect(by["商品横展開"]).toMatchObject({ state: "fail", href: "/strategy/pilots", details: ["KDP: 停止条件なし"] });
  });

  it("表に行が増えたら、その行を判定元なしで出し、増えた行を issues に挙げる", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: [...TABLE_ROWS, ["会員制", "条件", "未達"]] });
    const board = buildGateBoard(rows, NO_INPUTS);
    expect(board.rows).toHaveLength(7);
    expect(board.rows.at(-1)).toMatchObject({ name: "会員制", state: "no-source" });
    expect(board.issues).toEqual(["ゲート表に行が増えた: 会員制 (判定元の対応が未定義)"]);
  });

  it("表から行が減ったら、消えた行を issues に挙げる", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS.filter(([name]) => name !== "B2B基盤") });
    const board = buildGateBoard(rows, NO_INPUTS);
    expect(board.rows).toHaveLength(5);
    expect(board.issues).toEqual(["ゲート表から行が消えた: B2B基盤"]);
  });

  it("列の見出しが変わった表は読まずにエラーにする", () => {
    expect(() => gateRowsFromTable({ header: ["Gate", "条件"], rows: [] })).toThrow(/列/);
    expect(() => gateRowsFromTable(null)).toThrow(/表が無い/);
  });

  it("セルのリンクとコード記法を外して文だけにする", () => {
    const [row] = gateRowsFromTable({
      header: HEADER,
      rows: [["トラフィック拡大", "[`02_事業戦略.md`](./02_事業戦略.md) の §6 の T1〜T4 ゲートに従う", "前倒ししない"]],
    });
    expect(row.passCondition).toBe("02_事業戦略.md の §6 の T1〜T4 ゲートに従う");
  });

  it("計測とアフィ横展開は既存のゲートの status をそのまま写し、ready だけを通過にする", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const board = buildGateBoard(rows, {
      ...NO_INPUTS,
      measurementGate: { status: "ready", reasons: [], generatedAt: "2026-11-09T22:56:13.652Z" },
      pilotReadiness: { status: "blocked", reasons: ["a8-results-month-missing"], generatedAt: "2026-11-09T22:56:14.472Z" },
      adsenseCoverage: { state: "measured", note: "週次 CSV" },
      adminStatPilot: NO_PILOT,
    });
    const by = Object.fromEntries(board.rows.map((r) => [r.name, r]));
    expect(by["計測"]).toMatchObject({ state: "pass", href: "/ads/results" });
    expect(by["計測"].note).toContain("status=ready");
    expect(by["計測"].note).toContain("2026-11-09");
    expect(by["アフィ横展開"].state).toBe("fail");
    expect(by["アフィ横展開"].note).toContain("a8-results-month-missing");
    expect(by["AdSense"]).toMatchObject({ state: "pass", href: "/strategy/revenue" });
    expect(board.issues).toEqual([]);
  });

  it("既存のゲートの state が 8 日より古ければ、ready でも通過にせず判定元なしにする (作る処理が止まった state を通過と出し続けない)", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const board = buildGateBoard(rows, {
      ...NO_INPUTS,
      asOf: "2026-12-10T00:00:00Z",
      measurementGate: { status: "ready", reasons: [], generatedAt: "2026-12-01T00:00:00Z" },
      pilotReadiness: { status: "ready", reasons: [], generatedAt: "2026-12-03T00:00:00Z" },
    });
    const by = Object.fromEntries(board.rows.map((r) => [r.name, r]));
    expect(by["計測"].state).toBe("no-source");
    expect(by["計測"].note).toContain("9 日前 (2026-12-01)");
    expect(by["アフィ横展開"].state).toBe("pass");
  });

  it("売上の計測範囲が unmeasured なら AdSense は未達にする", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const board = buildGateBoard(rows, { ...NO_INPUTS, adsenseCoverage: { state: "unmeasured", note: "API 認証切れ" } });
    expect(board.rows.find((r) => r.name === "AdSense")).toMatchObject({ state: "fail" });
  });

  it("判定元の state を読めない行は 0 や未達に読み替えず、判定元なしにして理由を出す", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const board = buildGateBoard(rows, {
      ...NO_INPUTS,
      measurementGate: { status: "unknown", reasons: [], generatedAt: null },
      pilotReadiness: null,
      adsenseCoverage: null,
      adminStatPilot: NO_PILOT,
    });
    for (const name of ["計測", "AdSense", "アフィ横展開"]) {
      const row = board.rows.find((r) => r.name === name);
      expect(row?.state).toBe("no-source");
      expect(row?.note).toMatch(/読めない|status が無い/);
    }
  });

  it("B2B基盤 の行は聞き取り台帳の件数と次の判断点を並べ、通過・未達は作らず判定元なしのままにする", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const ledger = { gate: { targetInterviewCount: 3 }, interviews: [{ interviewId: "I-001", interviewedAt: "2026-11-20" }] };
    const board = buildGateBoard(rows, { ...NO_INPUTS, adminStatPilot: adminStatPilotProgress(ledger) });
    const b2b = board.rows.find((r) => r.name === "B2B基盤");
    expect(b2b).toMatchObject({ state: "no-source", href: null });
    expect(b2b?.details).toEqual([
      "聞き取り: 1/3 件",
      "次の判断点: 聞き取りが 3 件に達した時点で続けるかを決める (残り 2 件)",
    ]);
    expect(board.rows.filter((r) => r.name !== "B2B基盤").every((r) => r.details.length === 0)).toBe(true);
  });

  it("聞き取り台帳を読めないとき、B2B基盤 の行の件数と次の判断点は未記録になり、欠けを 1 行出す", () => {
    const rows = gateRowsFromTable({ header: HEADER, rows: TABLE_ROWS });
    const b2b = buildGateBoard(rows, NO_INPUTS).rows.find((r) => r.name === "B2B基盤");
    expect(b2b?.details).toEqual([
      "聞き取り: 未記録",
      "次の判断点: 未記録",
      "台帳の欠け: 聞き取り台帳を読めない",
    ]);
  });
});
