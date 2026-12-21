// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { trackSearch, trackSearchNoResults } from "@/lib/analytics/events";

import { EMPTY_SEARCH_FILTERS } from "../../lib/search-url";
import { SearchPageClient } from "../SearchPageClient";

import type { SearchResult } from "../../types";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/analytics/events", () => ({ trackSearch: vi.fn(), trackSearchNoResults: vi.fn(), trackSearchResultClick: vi.fn() }));
vi.mock("@/features/ads", () => ({ FooterAdSlot: () => null, AdRow: () => null, InFeedAdSlot: () => null, composeAdRows: () => [] }));

const result: SearchResult = { id: "1", title: "総人口", description: "", type: "ranking", url: "/ranking/total-population" };
const page = (query: string, results: SearchResult[]) => (
  <SearchPageClient query={query} results={results} filters={EMPTY_SEARCH_FILTERS} filterMeta={{ categories: [], blogTags: [], blogYears: [] }} />
);

describe("SearchPageClient の操作と計測", () => {
  beforeEach(() => vi.clearAllMocks());

  it("直接開いた画面の最初の絞り込みで、検索語を保った URL へ進む", () => {
    render(page("人口", [result]));
    fireEvent.click(screen.getByRole("radio", { name: "ブログ記事" }));
    expect(push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent("人口")}&type=blog`, { scroll: false });
    expect(trackSearch).not.toHaveBeenCalled();
  });

  it("検索欄からの検索は件数が決まってから 1 回、0 件のページは別のイベントで 1 回記録する", () => {
    const { rerender } = render(page("人口", [result]));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "該当なし" } });
    fireEvent.click(screen.getByRole("button", { name: "検索" }));
    expect(trackSearch).not.toHaveBeenCalled();
    rerender(page("該当なし", []));
    expect(trackSearch).toHaveBeenCalledExactlyOnceWith({ searchTerm: "該当なし", resultsCount: 0 });
    expect(trackSearchNoResults).toHaveBeenCalledExactlyOnceWith({ searchTerm: "該当なし" });
  });

  it("記事とランキングの概要の ％ を、ほかの画面と同じ半角で書く", () => {
    const { container } = render(page("人口", [
      { ...result, description: "増減率は+1.35％です。" },
      { id: "2", title: "人口の11％が住む県", description: "約47％を占めます。", type: "blog", url: "/blog/a" },
    ]));
    expect(container.textContent).toContain("約47%を占めます。");
    expect(container.textContent).not.toContain("％");
  });

  it("戻る・進むで検索語が替わっただけのときは、検索として数えない", () => {
    const { rerender } = render(page("人口", [result]));
    rerender(page("病院", [result]));
    expect(trackSearch).not.toHaveBeenCalled();
    expect(trackSearchNoResults).not.toHaveBeenCalled();
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("病院");
  });

  it("DOM の順は検索欄 → 絞り込み → 結果で、見た目の順と Tab の順がそろう (SITE-SEARCH-PRECISION-01)", () => {
    render(page("人口", [result]));
    const input = screen.getByRole("textbox");
    const filter = screen.getByRole("radio", { name: "ブログ記事" });
    const firstResult = screen.getByRole("link", { name: /総人口/ });
    const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(input, filter)).toBe(true);
    expect(follows(filter, firstResult)).toBe(true);
  });
});
