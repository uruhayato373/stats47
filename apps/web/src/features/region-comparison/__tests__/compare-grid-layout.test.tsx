// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { computeSharedYDomain } = vi.hoisted(() => ({ computeSharedYDomain: vi.fn() }));

vi.mock("@/components/stat-charts", () => ({ ChartLoadingCard: () => null }));
vi.mock("@/components/stat-charts/server", () => ({
  computeSharedYDomain,
  DashboardComponentRenderer: ({ component, sharedYDomain }: { component: { componentKey: string }; sharedYDomain?: number[] }) => (
    <p>{`${component.componentKey}:${sharedYDomain?.join("-") ?? "なし"}`}</p>
  ),
}));

import { CompareGridLayout } from "../components/CompareGridLayout";

const chart = (componentKey: string) => ({
  componentKey,
  componentType: "line-chart",
  title: componentKey,
  componentProps: {},
});

describe("CompareGridLayout", () => {
  // 2026-12-23: 図 1 枚の軸の計算が失敗しただけで、人口・経済など 6 分野の比較ページが 500 になった
  it("1 つの図の共有軸が計算できなくても、ほかの図は共有軸つきで描く", async () => {
    computeSharedYDomain.mockRejectedValueOnce(new Error("Missing observations for synchronized axis"));
    computeSharedYDomain.mockResolvedValueOnce([0, 10]);
    const element = await CompareGridLayout({
      regions: [
        { areaCode: "13000", areaName: "東京都", color: "red" },
        { areaCode: "27000", areaName: "大阪府", color: "blue" },
      ],
      components: [chart("broken"), chart("healthy")],
    } as unknown as Parameters<typeof CompareGridLayout>[0]);
    const html = renderToStaticMarkup(element);
    expect(html.match(/broken:なし/g)).toHaveLength(2);
    expect(html.match(/healthy:0-10/g)).toHaveLength(2);
  });
});
