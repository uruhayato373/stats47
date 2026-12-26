// @vitest-environment node
import { describe, expect, it } from "vitest";

import { linkedBlogSlugs, selectBlogRelated, type SurveySibling } from "../select-blog-related";

import type { ContentRecommendation } from "@stats47/data-configs/content/navigation";

const candidate = (key: string): ContentRecommendation => ({
  id: `blog:${key}`, kind: "blog", key, title: key, href: `/blog/${key}`, published: true, relation: "tag", reason: "関連",
});
const article = (slug: string, surveyIds: string[] = [], published = true): SurveySibling => ({ slug, title: slug, published, surveyIds });
const select = (over: Partial<Parameters<typeof selectBlogRelated>[0]>) =>
  selectBlogRelated({
    slug: "self", candidates: [], linkedSlugs: [], articles: [], surveyIds: [], limit: 2, hrefOf: (s) => `/blog/${s}`, ...over,
  }).map((item) => item.key);

describe("linkedBlogSlugs", () => {
  it("相対・絶対・見出しつきの記事リンクを拾い、自分と記事以外は拾わない", () => {
    const body = "[a](/blog/a) [b](https://stats47.jp/blog/b#節) [a2](/blog/a?x=1) [自分](/blog/self) [c](/ranking/c) [一覧](/blog/tags/x)";
    expect(linkedBlogSlugs(body, "self")).toEqual(["a", "b"]);
  });
});

describe("selectBlogRelated", () => {
  const articles = ["self", "a", "b", "c"].map((s) => article(s));

  it("本文がリンク済みの記事と非公開の記事を外し、次の候補で枠を埋める", () => {
    const result = select({
      candidates: ["a", "draft", "b", "c"].map(candidate),
      linkedSlugs: ["a"],
      articles: [...articles, article("draft", [], false)],
    });
    expect(result).toEqual(["b", "c"]);
  });

  it("指標もタグも合わなければ、同じ調査の公開記事を今の記事の次から出す", () => {
    const series = [article("a-finance", ["s"]), article("m-finance", ["s"]), article("self", ["s"]), article("z-draft", ["s"], false), article("z-finance", ["s"]), article("other", ["t"])];
    expect(select({ articles: series, surveyIds: ["s"] })).toEqual(["z-finance", "a-finance"]);
    expect(select({ articles: series, surveyIds: ["s"], linkedSlugs: ["z-finance"] })).toEqual(["a-finance", "m-finance"]);
    expect(select({ articles: series, surveyIds: [] })).toEqual([]);
  });

  it("連載のどの記事にも、ほかの記事からリンクが届く", () => {
    const series = Array.from({ length: 8 }, (_, i) => article(`p${i}`, ["s"]));
    const inbound = new Set(series.flatMap((s) => select({ slug: s.slug, articles: series, surveyIds: ["s"] })));
    expect(inbound.size).toBe(series.length);
  });
});
