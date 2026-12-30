import { describe, expect, it } from "vitest";

import { kpiChange, targetRate } from "@/lib/kpi-progress";

/** 計測できている KPI でも、減っていること・目標に届いていないことが読めるようにする */
describe("KPI の増減と達成率", () => {
  it("計測済みでも、減りと未達が数で出る", () => {
    const clicks = { value: "13145", previous: "19196", target: { value: 20000 } };
    expect(kpiChange(clicks)?.toFixed(1)).toBe("-31.5");
    expect(targetRate(clicks)).toBe(65);
  });

  it("目標の直前を達成と読ませない", () => {
    expect(targetRate({ value: "19999", target: { value: 20000 } })).toBe(99);
    expect(targetRate({ value: "20000", target: { value: 20000 } })).toBe(100);
  });

  it("値・前の値・目標が無ければ 0 にせず null にする", () => {
    expect(kpiChange({ value: null, previous: "10" })).toBeNull();
    expect(kpiChange({ value: "10", previous: "0" })).toBeNull();
    expect(targetRate({ value: null, target: { value: 100 } })).toBeNull();
    expect(targetRate({ value: "10", target: null })).toBeNull();
  });
});
