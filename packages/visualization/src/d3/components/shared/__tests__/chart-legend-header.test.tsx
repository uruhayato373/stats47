import { ChartLegend } from "@stats47/components";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { D3LineChart } from "../../LineChart";
import { ChartLegendLeadProvider } from "../chart-legend-lead";

const items = [
  { key: "income", label: "歳入", color: "#2563eb" },
  { key: "trend", label: "推移", color: "#dc2626", marker: "line" as const, opacity: 0.7 },
];

describe("ChartLegend (layout=chart-header)", () => {
  it("items がない場合は何も描画しない", () => {
    const { container } = render(<ChartLegend items={[]} layout="chart-header" />);
    expect(container.firstChild).toBeNull();
  });

  it("square と line のマーカーを、図の線・面の濃さに合わせて描画できる", () => {
    const { getByText } = render(<ChartLegend items={items} layout="chart-header" />);
    const incomeMarker = getByText("歳入").previousElementSibling as HTMLElement;
    const trendMarker = getByText("推移").previousElementSibling as HTMLElement;
    expect(incomeMarker.classList.contains("h-3")).toBe(true);
    expect(incomeMarker.classList.contains("w-3")).toBe(true);
    expect(trendMarker.classList.contains("h-[3px]")).toBe(true);
    expect(trendMarker.classList.contains("w-4")).toBe(true);
    expect(trendMarker.style.opacity).toBe("0.7");
  });

  it("説明が無ければ凡例だけを右寄せで描く", () => {
    const { container } = render(<ChartLegend items={items} layout="chart-header" />);
    expect(container.querySelector("[data-chart-legend-lead]")).toBeNull();
    expect((container.firstChild as HTMLElement).classList.contains("justify-end")).toBe(true);
  });
});

// 2026-10-29: 地域・期間・単位を凡例と同じ 1 行に置く (見本のチャートのカードの「左に名前、右に凡例」)
describe("ChartLegendLeadProvider", () => {
  it("D3 のチャートは、渡された説明を左・凡例を右の 1 行に描く", () => {
    const { container, getByText } = render(
      <ChartLegendLeadProvider lead="東京都 · 1983年〜2023年 · %">
        <D3LineChart
          data={[{ category: "1983", rate: 5 }, { category: "2023", rate: 11 }]}
          series={[{ dataKey: "rate", name: "空き家率", color: "#dc2626" }]}
          showLegend
        />
      </ChartLegendLeadProvider>,
    );
    const row = container.querySelector("[data-chart-legend-lead]");
    expect(row).not.toBeNull();
    expect(row?.firstElementChild?.textContent).toBe("東京都 · 1983年〜2023年 · %");
    expect(row?.contains(getByText("空き家率"))).toBe(true);
  });
});
