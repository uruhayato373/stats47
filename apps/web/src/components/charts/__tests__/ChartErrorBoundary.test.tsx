// @vitest-environment jsdom
import { Suspense, type ReactNode } from "react";

import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChartErrorBoundary } from "../ChartErrorBoundary";

function Broken(): ReactNode {
  throw new Error("図の描画に失敗");
}

/** 守る意図: 図 1 枚の例外で、本文・表・ほかの図まで消えない (2026-12-23 の比較ページの 500 と同じ伝わり方を止める) */
describe("ChartErrorBoundary", () => {
  beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it("壊れた図だけを題つきのエラー表示に替え、表とほかの図を残す", () => {
    render(
      <>
        <table><tbody><tr><td>1位 東京都</td></tr></tbody></table>
        <ChartErrorBoundary title="人口の推移"><Broken /></ChartErrorBoundary>
        <ChartErrorBoundary title="世帯の推移"><p>世帯の図</p></ChartErrorBoundary>
      </>,
    );
    expect(screen.getByText("1位 東京都")).toBeTruthy();
    expect(screen.getByText("世帯の図")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "人口の推移" })).toBeTruthy();
    expect(screen.getByText("チャートを表示できません")).toBeTruthy();
  });

  it("別の系列を選ぶと描き直す", () => {
    const { rerender } = render(<ChartErrorBoundary resetKey="a"><Broken /></ChartErrorBoundary>);
    expect(screen.getByText("チャートを表示できません")).toBeTruthy();
    rerender(<ChartErrorBoundary resetKey="b"><p>別の図</p></ChartErrorBoundary>);
    expect(screen.getByText("別の図")).toBeTruthy();
  });

  it("サーバーの描画でも、Suspense と組めばほかの内容の HTML を出す", () => {
    const html = renderToString(
      <>
        <p>本文</p>
        <ChartErrorBoundary><Suspense fallback={<p>読み込み中</p>}><Broken /></Suspense></ChartErrorBoundary>
      </>,
    );
    expect(html).toContain("本文");
    expect(html).toContain("読み込み中");
  });
});
