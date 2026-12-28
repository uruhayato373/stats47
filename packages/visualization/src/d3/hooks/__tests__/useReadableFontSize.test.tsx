import { render, screen } from "@testing-library/react";
import { createRef, type RefObject } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useReadableFontSize } from "../useReadableFontSize";

function Chart({ containerRef }: { containerRef: RefObject<HTMLDivElement | null> }) {
  const fontSize = useReadableFontSize(containerRef, 1000, 15);
  return (
    <div ref={containerRef}>
      <span data-testid="font">{fontSize}</span>
    </div>
  );
}

/** 通知を一度も送らない ResizeObserver。通知を待たずに文字サイズが決まることを確かめる */
class SilentResizeObserver {
  observe() {}
  disconnect() {}
}

function stubWidth(width: number) {
  vi.stubGlobal("ResizeObserver", SilentResizeObserver);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width } as DOMRect);
}

describe("useReadableFontSize", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // 通知を待つと図は一度低く描かれてから伸び、戻る操作で復元した位置が下へずれる (幅 375px の市区町村ページで 333px)
  it("画面に載るときは ResizeObserver の通知を待たずに、狭い幅の文字サイズで描く", () => {
    stubWidth(320);
    render(<Chart containerRef={createRef<HTMLDivElement>()} />);
    expect(Number(screen.getByTestId("font").textContent)).toBeGreaterThan(15);
  });

  it("幅が測れない (非表示) ときは元の文字サイズのまま", () => {
    stubWidth(0);
    render(<Chart containerRef={createRef<HTMLDivElement>()} />);
    expect(screen.getByTestId("font").textContent).toBe("15");
  });
});
