// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import AreasError from "../areas/error";
import BlogError from "../blog/error";
import PageError from "../error";
import RankingError from "../ranking/error";

vi.mock("next/navigation", () => ({ useRouter: () => ({ prefetch: vi.fn() }), usePathname: () => "/themes/x" }));

/** 守る意図: 専用の error.tsx が無い面で失敗しても、404 と区別した説明・読み直し・検索への道が残る */
afterEach(() => vi.unstubAllGlobals());

describe("共通のエラー画面", () => {
  it("読み直しと検索への道を出し、ページが無いとは書かない", () => {
    const { container } = render(<PageError />);
    expect(screen.getByRole("link", { name: "ほかの統計を検索する" }).getAttribute("href")).toBe("/search");
    expect(container.textContent).not.toContain("見つかりません");
  });

  // reset() はサーバーの失敗した結果を取り直さず、データが戻ってもエラーのままになる
  it.each([
    ["共通", PageError, "読み直す"],
    ["ランキング", RankingError, "再読み込み"],
    ["地域", AreasError, "再読み込み"],
    ["ブログ", BlogError, "再読み込み"],
  ] as const)("%s のエラー画面の読み直しは、ページをサーバーから取り直す", (_name, ErrorPage, label) => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    render(<ErrorPage error={new Error("x")} />);
    fireEvent.click(screen.getByRole("button", { name: label }));
    expect(reload).toHaveBeenCalledOnce();
  });
});
