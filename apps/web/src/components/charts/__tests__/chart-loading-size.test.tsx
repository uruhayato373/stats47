import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChartLoading } from "../ChartState";

describe("ChartLoading の場所取り", () => {
  it("幅に比例して縮む図では、固定の高さを取らず同じ縦横比で場所を取る", () => {
    const { container } = render(<ChartLoading viewBox={[800, 280]} />);
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.aspectRatio).toBe("800 / 280");
    expect(box.style.height).toBe("");
    expect(box.className).not.toContain("h-[200px]");
  });
});
