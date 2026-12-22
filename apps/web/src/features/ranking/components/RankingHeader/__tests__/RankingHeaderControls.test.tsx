import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RankingHeaderControls } from "../RankingHeaderControls";

import type { NormalizationOption } from "@stats47/ranking";

const options = (count: number): NormalizationOption[] =>
  Array.from({ length: count }, (_, i) => ({ type: "series", metric: `m-${i}`, label: `内訳${i}`, unit: "人" }));

const renderControls = (count: number) =>
  render(<RankingHeaderControls normalizationOptions={options(count)} normalizationValue="original" onNormalizationChange={vi.fn()} />);

describe("RankingHeaderControls", () => {
  it("選択肢が少ないときは、全部をボタンで並べる", () => {
    renderControls(5);
    expect(screen.getByText("内訳4")).toBeTruthy();
  });

  it("男女・年齢の内訳で選択肢が多いときは、ボタンを並べずプルダウンだけにする", () => {
    const { container } = renderControls(6);
    expect(screen.queryByText("内訳5")).toBeNull();
    expect(container.querySelector(".sm\\:hidden")).toBeNull();
    expect(screen.getAllByLabelText("計算方法")).toHaveLength(1);
  });
});
