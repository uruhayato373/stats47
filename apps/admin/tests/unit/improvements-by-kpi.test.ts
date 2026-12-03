import { describe, expect, it } from "vitest";

import { groupImprovementsByKpi, kpiIdOf, NO_KPI } from "@/lib/improvements-by-kpi";

const nodes = [{ id: "weekly-revenue" }, { id: "search-clicks" }, { id: "paid-purchases" }];
const row = (id: string, title: string) => ({ id, title });

// 意図: 経営状況で目標に届かない KPI を見た人が、その KPI に対して打った施策と判定日を続けて読めるようにする
describe("groupImprovementsByKpi (効果の判定待ちを KPI で束ねる)", () => {
  it("タイトルの [kpi: id] で束ね、KPI ツリーの並び順に出す (台帳の行の順ではない)", () => {
    const groups = groupImprovementsByKpi(
      [row("A", "有料 [kpi: paid-purchases]"), row("B", "検索 [kpi: search-clicks] [target: +100]"), row("C", "検索 2 [kpi: search-clicks]")],
      nodes,
    );
    expect(groups.map((g) => [g.id, g.rows.map((r) => r.id)])).toEqual([
      ["search-clicks", ["B", "C"]],
      ["paid-purchases", ["A"]],
    ]);
    expect(groups[0]?.node).toBe(nodes[1]);
  });

  it("タグの無い行とツリーに無い id の行は落とさず、最後の未設定グループに入れる", () => {
    const groups = groupImprovementsByKpi(
      [row("A", "タグなし"), row("B", "知らない KPI [kpi: no-such-kpi]"), row("C", "検索 [kpi: search-clicks]")],
      nodes,
    );
    expect(groups.map((g) => g.id)).toEqual(["search-clicks", NO_KPI]);
    expect(groups.at(-1)).toMatchObject({ node: null, rows: [{ id: "A" }, { id: "B" }] });
    expect(groups.flatMap((g) => g.rows)).toHaveLength(3);
  });

  it("全行にタグがあれば未設定グループは出さない。行の無い KPI も出さない", () => {
    const groups = groupImprovementsByKpi([row("A", "x [kpi: weekly-revenue]")], nodes);
    expect(groups.map((g) => g.id)).toEqual(["weekly-revenue"]);
  });

  it("タグは空白の有無と大文字を許す", () => {
    expect(kpiIdOf("x [kpi:search-clicks]")).toBe("search-clicks");
    expect(kpiIdOf("x [KPI: Search-Clicks ]")).toBe("search-clicks");
    expect(kpiIdOf("x [target: +1]")).toBeNull();
  });
});
