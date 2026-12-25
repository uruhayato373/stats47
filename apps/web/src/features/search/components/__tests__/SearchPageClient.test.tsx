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

  it("見出しは h1 の次が h2 で、段を飛ばさない", () => {
    render(page("人口", [result, { ...result, id: "2", type: "blog", title: "人口の記事", url: "/blog/x" }]));
    const levels = screen.getAllByRole("heading").map((heading) => Number(heading.tagName[1]));
    expect(levels.length).toBeGreaterThan(3);
    levels.reduce((previous, level) => {
      expect(level).toBeLessThanOrEqual(previous + 1);
      return level;
    }, 1);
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

  it("検索語を消した後、遷移が終わっても入力欄にフォーカスが残り、戻ると欄も URL の検索語に戻る", () => {
    const { rerender } = render(page("人口", [result]));
    fireEvent.click(screen.getByRole("button", { name: "検索語を消す" }));
    rerender(page("", []));
    const input = screen.getByRole<HTMLInputElement>("textbox");
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("");
    rerender(page("人口", [result]));
    expect(input.value).toBe("人口");
  });

  it("0 件のときは一覧への道を出し、地域のページがあれば 0 件として数えない", () => {
    const props = { query: "豊田市", results: [], filters: EMPTY_SEARCH_FILTERS, filterMeta: { categories: [], blogTags: [], blogYears: [] } };
    const { rerender } = render(<SearchPageClient {...props} areas={[{ code: "23211", name: "豊田市", level: "municipality", prefectureCode: "23000", prefectureName: "愛知県" }]} />);
    expect(screen.getByRole("link", { name: "豊田市（愛知県）" }).getAttribute("href")).toBe("/areas/23000/cities/23211");
    expect(trackSearchNoResults).not.toHaveBeenCalled();
    rerender(<SearchPageClient {...props} query="該当なし" />);
    expect(screen.getByRole("link", { name: "市区町村の統計" }).getAttribute("href")).toBe("/municipalities");
    expect(trackSearchNoResults).toHaveBeenCalledOnce();
  });

  it("絞り込みが原因の 0 件では、外すと見つかる結果と、検索語を保って外すボタンを出す", () => {
    render(
      <SearchPageClient
        query="人口"
        results={[]}
        nearby={[result]}
        filters={{ ...EMPTY_SEARCH_FILTERS, type: "ranking", category: "tourism" }}
        filterMeta={{ categories: [], blogTags: [], blogYears: [] }}
      />,
    );
    expect(screen.getByRole("link", { name: /総人口/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "絞り込みを外す" }));
    expect(push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent("人口")}`, { scroll: false });
  });

  it("使わなかった年と、県内の順位へ進む結果を示す", () => {
    render(
      <SearchPageClient
        query="熊本 犯罪 1950年"
        results={[{ ...result, type: "municipality-ranking", regionName: "熊本県" }]}
        ignoredYear="1950年"
        filters={EMPTY_SEARCH_FILTERS}
        filterMeta={{ categories: [], blogTags: [], blogYears: [] }}
      />,
    );
    expect(screen.getByText("熊本県内の順位")).toBeTruthy();
    expect(screen.getByText(/1950年では絞り込んでいません/)).toBeTruthy();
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

  it("スマホの絞り込みは今の条件の要約とボタンで開閉し、閉じている間も md 以上では見える (SITE-SEARCH-PRECISION-01)", () => {
    render(
      <SearchPageClient
        query="人口"
        results={[result]}
        filters={{ ...EMPTY_SEARCH_FILTERS, type: "ranking", category: "population" }}
        filterMeta={{ categories: [{ categoryKey: "population", categoryName: "人口・世帯" }], blogTags: [], blogYears: [] }}
      />,
    );
    expect(screen.getByText("ランキング・人口・世帯")).toBeTruthy();
    const toggle = screen.getByRole("button", { name: "条件を変える" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(panel?.className).toContain("hidden md:block");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "閉じる" }).getAttribute("aria-expanded")).toBe("true");
    expect(panel?.className).not.toContain("hidden");
  });

  it("件数を 2 度出さず、2 語以上で一部の語だけに一致した結果があるときだけ内訳と印を出す", () => {
    const { container, rerender } = render(page("人口 ランキング", [
      { ...result, matchesAllTerms: true },
      { id: "2", title: "人口の記事", description: "", type: "blog", url: "/blog/a", matchesAllTerms: false },
    ]));
    expect(container.textContent).not.toContain("の検索結果:");
    expect(container.querySelector("[data-search-match-breakdown]")?.textContent).toBe("すべての語を含む結果 1件・一部の語だけに一致する結果 1件");
    expect(screen.getAllByText("一部の語だけに一致")).toHaveLength(1);
    rerender(page("人口 ランキング", [{ ...result, matchesAllTerms: false }]));
    expect(container.querySelector("[data-search-match-breakdown]")?.textContent).toBe("すべての語を含む結果はありません。一部の語だけに一致する結果 1件を表示しています");
    rerender(page("人口", [result]));
    expect(container.querySelector("[data-search-match-breakdown]")).toBeNull();
    expect(screen.queryByText("一部の語だけに一致")).toBeNull();
    // 1 語の検索: そのまま含む結果があれば何も出さず、1 件も無いときだけ一部一致と書く (結果ごとの印は出さない)
    rerender(page("総人口", [{ ...result, matchesAllTerms: true }, { ...result, id: "3", matchesAllTerms: false }]));
    expect(container.querySelector("[data-search-match-breakdown]")).toBeNull();
    rerender(page("ぴよぴよ該当なし", [{ ...result, matchesAllTerms: false }]));
    expect(container.querySelector("[data-search-match-breakdown]")?.textContent).toBe("「ぴよぴよ該当なし」をそのまま含む結果はありません。一部に一致する結果 1件を表示しています");
    expect(screen.queryByText("一部の語だけに一致")).toBeNull();
  });
});
