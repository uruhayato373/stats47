import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";

import type { D3PyramidChartData } from "../../../types/d3";
import { D3PyramidChart } from "../index";

const mockData: D3PyramidChartData[] = [
    { ageGroup: "0〜4歳", male: -100, female: 100 },
    { ageGroup: "5〜9歳", male: -120, female: 110 },
];

describe("D3PyramidChart SVG structure", () => {
    it("viewBox がサイズ props に追従する", () => {
        const { container } = render(
            <D3PyramidChart chartData={mockData} width={928} height={300} />
        );
        const svg = container.querySelector("svg");
        expect(svg?.getAttribute("viewBox")).toBe("0 0 928 300");
    });

    it("rect 要素が生成されていること", () => {
        const { container } = render(
            <D3PyramidChart chartData={mockData} />
        );
        const rects = container.querySelectorAll("rect");
        // 2年齢階級 x 2性別 = 4つ以上の rect
        expect(rects.length).toBeGreaterThanOrEqual(4);
    });
});

describe("D3PyramidChart の文字の大きさ", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("スマホの幅へ縮んでも、最初の描画から表示幅を測って画面上で 10px 以上を保つ", () => {
        const observed: Array<{ element: Element; notify: (width: number) => void }> = [];
        vi.stubGlobal("ResizeObserver", class {
            constructor(private readonly callback: ResizeObserverCallback) {}
            observe(element: Element) {
                observed.push({
                    element,
                    notify: (width) => this.callback([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver),
                });
            }
            disconnect() {}
        });
        const width = 928, rendered = 343;
        const { container } = render(<D3PyramidChart chartData={mockData} width={width} height={400} />);
        expect(observed).toHaveLength(1);

        act(() => observed[0].notify(rendered));

        const sizes = [...container.querySelectorAll("text")].map((t) => Number(t.getAttribute("font-size")) * rendered / width);
        expect(Math.min(...sizes)).toBeGreaterThanOrEqual(10);
    });
});
