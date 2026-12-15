// @vitest-environment node
import { describe, expect, it } from "vitest";

import { buildSearchUrl, EMPTY_SEARCH_FILTERS, toggleSearchTag, withSearchType } from "../search-url";

const blog = { type: "blog" as const, tags: ["人口", "経済"], year: "2026", month: "3" };

describe("検索ページの URL", () => {
  it("種別に合う絞り込みだけを書く", () => {
    expect(new URLSearchParams(buildSearchUrl("人口", blog).split("?")[1])).toEqual(
      new URLSearchParams({ q: "人口", type: "blog", tags: "人口,経済", year: "2026", month: "3" }),
    );
    expect(buildSearchUrl("", { ...EMPTY_SEARCH_FILTERS, category: "economy" })).toBe("/search?category=economy");
    expect(buildSearchUrl("", { ...blog, tags: [], year: undefined })).toBe("/search?type=blog");
    expect(buildSearchUrl("", EMPTY_SEARCH_FILTERS)).toBe("/search");
  });

  it("種別を替えると、替えた先に無い絞り込みを外す", () => {
    expect(withSearchType(blog, "ranking")).toEqual({ type: "ranking", category: undefined, tags: [] });
    expect(withSearchType({ type: "all", category: "economy", tags: [] }, "blog").category).toBeUndefined();
    expect(withSearchType({ type: "all", category: "economy", tags: [] }, "ranking").category).toBe("economy");
  });

  it("タグは押すたびに足し引きする", () => {
    expect(toggleSearchTag(blog, "経済").tags).toEqual(["人口"]);
    expect(toggleSearchTag(blog, "医療").tags).toEqual(["人口", "経済", "医療"]);
  });
});
