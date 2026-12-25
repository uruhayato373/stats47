import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RECENT_RANKINGS_STORAGE_KEY, type RecentRanking } from "../recent-rankings-storage";
import { RecentRankings } from "../RecentRankings";

const view = (rankingKey: string, overrides: Partial<RecentRanking> = {}): RecentRanking => ({
  rankingKey,
  title: `題 ${rankingKey}`,
  yearCode: "2024",
  yearName: "2024年",
  latestYearName: "2024年",
  norm: null,
  normLabel: null,
  prefCode: null,
  prefName: null,
  ...overrides,
});
const stored = () => localStorage.getItem(RECENT_RANKINGS_STORAGE_KEY);
const storedKeys = () => (JSON.parse(stored()!) as RecentRanking[]).map((item) => item.rankingKey);
const show = (current: RecentRanking) => render(<RecentRankings current={current} isPending={false} />);

/** テスト環境の Node は localStorage を持たないので、同じ形の入れ物に差し替える */
function stubStorage(denied = false) {
  const map = new Map<string, string>();
  const guard = <T,>(run: () => T): T => {
    if (denied) throw new Error("denied");
    return run();
  };
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => guard(() => map.get(key) ?? null),
    setItem: (key: string, value: string) => guard(() => void map.set(key, value)),
    removeItem: (key: string) => guard(() => void map.delete(key)),
  });
}
beforeEach(() => stubStorage());
afterEach(() => vi.unstubAllGlobals());

describe("RANKING-RECENT-VIEWS-01: 希望者だけの直近 3 件の保存", () => {
  it("有効にしていない人のブラウザには何も書かない", () => {
    show(view("a"));
    expect(stored()).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("有効にすると直近 3 件だけを残し、見ていた年・計算方法・県のリンクから開ける", () => {
    const first = show(view("a", { yearCode: "2020", yearName: "2020年", norm: "per_capita", normLabel: "人口10万人あたり", prefCode: "01", prefName: "北海道" }));
    fireEvent.click(screen.getByRole("button", { name: "このブラウザに保存する", hidden: true }));
    first.unmount();
    show(view("b")).unmount();
    show(view("c"));
    expect(storedKeys()).toEqual(["c", "b", "a"]);
    expect(screen.getByRole("link", { name: "題 a", hidden: true })).toHaveAttribute(
      "href",
      "/ranking/a?year=2020&norm=per_capita&pref=01",
    );
    // 見ていた年と、そのときの最新の年を分けて書く
    expect(screen.getByText("2020年（見たときの最新は2024年）・人口10万人あたり・北海道")).toBeInTheDocument();
  });

  it("4 件目で一番古いものを落とし、同じランキングは最後の条件だけを残す", () => {
    localStorage.setItem(RECENT_RANKINGS_STORAGE_KEY, JSON.stringify([view("c"), view("b"), view("a")]));
    show(view("d")).unmount();
    expect(storedKeys()).toEqual(["d", "c", "b"]);
    show(view("c", { yearCode: "2019" })).unmount();
    expect(storedKeys()).toEqual(["c", "d", "b"]);
    expect(JSON.parse(stored()!)[0].yearCode).toBe("2019");
  });

  it("一覧だけを消せて、停止すると保存そのものが無くなり、以後も書かない", () => {
    localStorage.setItem(RECENT_RANKINGS_STORAGE_KEY, JSON.stringify([view("a")]));
    const page = show(view("a"));
    fireEvent.click(screen.getByRole("button", { name: "一覧を消す", hidden: true }));
    expect(stored()).toBe("[]");
    fireEvent.click(screen.getByRole("button", { name: "保存をやめて消す", hidden: true }));
    expect(stored()).toBeNull();
    page.unmount();
    show(view("b"));
    expect(stored()).toBeNull();
  });

  it("保存できないブラウザでは落ちずに、保存できないことを伝える", () => {
    stubStorage(true);
    show(view("a"));
    fireEvent.click(screen.getByRole("button", { name: "このブラウザに保存する", hidden: true }));
    expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("保存できません");
  });

  it("壊れた中身・知らない形の行は読まない", () => {
    localStorage.setItem(RECENT_RANKINGS_STORAGE_KEY, JSON.stringify([{ rankingKey: 1 }, view("a")]));
    show(view("b"));
    expect(storedKeys()).toEqual(["b", "a"]);
  });

  it("一覧のリンクはクリックの計測の対象から外す (外部へ送らない)", () => {
    localStorage.setItem(RECENT_RANKINGS_STORAGE_KEY, JSON.stringify([view("a")]));
    show(view("b"));
    expect(screen.getByRole("link", { name: "題 a", hidden: true }).closest("[data-click-owner]")).not.toBeNull();
  });
});
