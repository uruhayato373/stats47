import { describe, expect, it } from "vitest";

import { buildRequiredPv, type KpiReading } from "@/lib/required-pv";

// 意図: 収益の主の AdSense で月の目標に要る PV を、KPI の実測 (PV と 1,000 PV あたりの収益) から出す。値が無いときは出さない
describe("月 ¥1 万に要る PV", () => {
  const PV: KpiReading = { id: "site-pageviews", value: "52955", target: { value: 79000, dueWeek: "2026-W52" } };
  const adYield = (value: string | null): KpiReading => ({ id: "ad-yield", value });

  it("ad-yield に値があれば、月 ¥1 万を 28 日へ直して要る PV と今の何倍かを出す", () => {
    const chart = buildRequiredPv([PV, adYield("6.5")]);
    // 月 ¥10,000 × 28/30 ÷ ¥6.5 × 1,000 PV
    expect(chart).toMatchObject({ adYield: 6.5, currentPv: 52955, requiredPv: 1435897, multiple: 27.1 });
    expect(chart?.target).toEqual({ value: 79000, dueWeek: "2026-W52" });
    expect(chart?.bars).toEqual([
      { key: "current", label: "実績", pv: 52955 },
      { key: "target", label: "目標", pv: 79000 },
      { key: "required", label: "月¥1万", pv: 1435897 },
    ]);
  });

  it("ad-yield が null のあいだ (再開後 4 週のベースライン期間) はグラフを出さない", () => {
    expect(buildRequiredPv([PV, adYield(null)])).toBeNull();
    expect(buildRequiredPv([PV])).toBeNull();
  });

  it("効率は KPI から読むので、ad-yield が変われば要る PV も変わる", () => {
    expect(buildRequiredPv([PV, adYield("22")])?.requiredPv).toBe(424242);
  });

  it("PV が無い・効率が 0 や数値でないときは計算できないので出さない", () => {
    expect(buildRequiredPv([{ ...PV, value: null }, adYield("6.5")])).toBeNull();
    expect(buildRequiredPv([adYield("6.5")])).toBeNull();
    expect(buildRequiredPv([PV, adYield("0")])).toBeNull();
    expect(buildRequiredPv([PV, adYield("判定不能")])).toBeNull();
  });

  it("PV の目標が無ければ目標の棒を省く", () => {
    const chart = buildRequiredPv([{ id: "site-pageviews", value: "52955", target: null }, adYield("6.5")]);
    expect(chart?.target).toBeNull();
    expect(chart?.bars.map((b) => b.key)).toEqual(["current", "required"]);
  });
});
