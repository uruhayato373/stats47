import { describe, expect, it } from "vitest";
import { classify, expansionSummary } from "@/lib/server/expansion";

describe("指標の拡充候補", () => {
  const e = { status: "candidate", cityMetricKey: "a", levelGap: true, fine: false };
  const c = { cityKey: "a", cityTable: "m", year: "2023", testedYear: "2023", issues: [], surveys: ["census"] };
  it("表の版・市のキー・取り込み対象年が一致して初めて通過する", () => {
    expect(classify(e, c, true)).toBe("ready");
    expect(classify(e, c, false)).toBe("stale");
    expect(classify(e, undefined, true)).toBe("stale");
    expect(classify(e, { ...c, cityKey: "b" }, true)).toBe("stale");
    expect(classify(e, { ...c, testedYear: "2017" }, true)).toBe("hold");
    expect(classify(e, { ...c, issues: ["単位差異"] }, true)).toBe("hold");
    expect(classify(e, { ...c, extension: { added: 0, numeric: 0, status: "ok" } }, true)).toBe("years");
    expect(classify({ ...e, status: "published" })).toBe("pilot");
  });
  it("台帳と確定週を突合し、市区町村と県の検索実績を別々に扱う", () => {
    const { rows, week } = expansionSummary();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some(r => r.group === "pilot" && r.pref && r.city && r.pref !== r.city)).toBe(true);
    for (const r of rows.filter(r => r.group === "ready")) {
      expect(r.city).toContain("/municipalities/ranking/");
      expect(r.pref).toBeNull();
      expect(r.measured).toBeNull();
    }
    expect(rows.every(r => !r.measured || r.measured.week === week)).toBe(true);
  });
});
