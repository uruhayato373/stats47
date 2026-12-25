// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import PageError from "../error";

vi.mock("next/navigation", () => ({ useRouter: () => ({ prefetch: vi.fn() }), usePathname: () => "/themes/x" }));

/** 守る意図: 専用の error.tsx が無い面で失敗しても、404 と区別した説明・読み直し・検索への道が残る */
describe("共通のエラー画面", () => {
  it("読み直しと検索への道を出し、ページが無いとは書かない", () => {
    const reset = vi.fn();
    const { container } = render(<PageError error={new Error("x")} reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: "読み直す" }));
    expect(reset).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "ほかの統計を検索する" }).getAttribute("href")).toBe("/search");
    expect(container.textContent).not.toContain("見つかりません");
  });
});
