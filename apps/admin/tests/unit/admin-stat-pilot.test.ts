import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { adminStatPilotProgress, UNRECORDED } from "@/lib/admin-stat-pilot";
import { strategyGateBoard } from "@/lib/server/strategy-gates";

/**
 * 行政向け商品の聞き取りの件数を守る。検証の 4 段階は 2026-11-14 のオーナー決定で廃止したので、段階は出さない。
 * 画面は聞き取り台帳 data/products/admin-stat-interviews.json から導ける値だけを出し、
 * 台帳が空・欠けているときは 0 に読み替えず「未記録」と出す。
 */
const REPO = path.resolve(__dirname, "../../../..");

const interview = (n: number) => ({ interviewId: `I-00${n}`, interviewedAt: `2026-11-0${n}`, role: "財政課" });
const ledger = (interviews: unknown, gate: unknown = { targetInterviewCount: 3 }) => ({ schemaVersion: 1, gate, interviews });

describe("行政向け商品の聞き取りの件数", () => {
  afterEach(() => {
    delete process.env.STATS47_PROJECT_ROOT;
  });

  it("台帳が空 (聞き取り 0 件) のとき、件数は 0/3 件と出し、次の判断点に残りの件数を出す", () => {
    const p = adminStatPilotProgress(ledger([]));
    expect(p.interviewCount).toBe("0/3 件");
    expect(p.nextDecision).toContain("残り 3 件");
  });

  it("台帳を読めない・interviews の配列が無いとき、件数も次の判断点も未記録にして欠けを挙げる", () => {
    for (const broken of [null, "text", {}, { interviews: "なし" }]) {
      const p = adminStatPilotProgress(broken);
      expect(p).toMatchObject({ interviewCount: UNRECORDED, nextDecision: UNRECORDED });
      expect(p.gaps).toHaveLength(1);
    }
  });

  it("聞き取りが上限に達したら、残りの件数ではなく続けるかを決める時点だと出す", () => {
    const p = adminStatPilotProgress(ledger([interview(1), interview(2), interview(3)]));
    expect(p.interviewCount).toBe("3/3 件");
    expect(p.nextDecision).toContain("上限の 3 件に達した");
    expect(p.nextDecision).not.toContain("残り");
  });

  it("ID か実施日が欠けた記録は聞き取りに数えず、数えなかった件数を欠けに挙げる", () => {
    const p = adminStatPilotProgress(ledger([interview(1), { interviewId: "I-002" }, { interviewedAt: "2026-11-03" }, null]));
    expect(p.interviewCount).toBe("1/3 件");
    expect(p.gaps).toEqual(["ID か実施日が欠けた記録 3 件は聞き取りに数えていない"]);
  });

  it("聞き取りの上限が台帳に無いとき、件数は数えるが次の判断点は未記録にする", () => {
    for (const gate of [null, {}, { targetInterviewCount: "3" }, { targetInterviewCount: 0 }]) {
      const p = adminStatPilotProgress(ledger([interview(1)], gate));
      expect(p.interviewCount).toBe(`1 件 (上限は${UNRECORDED})`);
      expect(p.nextDecision).toBe(UNRECORDED);
      expect(p.gaps).toEqual(["聞き取りの上限 (gate.targetInterviewCount) が台帳に無い"]);
    }
  });

  it("現物の事業戦略の文書のゲート表で、B2B基盤 の行は聞き取りの件数だけを出し、段階を出さない", () => {
    process.env.STATS47_PROJECT_ROOT = REPO;
    const board = strategyGateBoard();
    expect(board.error).toBeNull();
    const row = board.rows.find((r) => r.name === "B2B基盤");
    expect(row?.source).toContain("聞き取り台帳");
    expect(row?.details.join("\n")).toMatch(/聞き取り: \d+\/\d+ 件/);
    expect(row?.details.join("\n")).not.toContain("段階");
  });
});
