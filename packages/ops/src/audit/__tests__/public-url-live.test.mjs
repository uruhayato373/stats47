import assert from "node:assert/strict";
import test from "node:test";

import { inspectPageHtml } from "../public-url-live.mjs";

const page = (body, head = "") => `<html><head><title>総人口</title>${head}</head><body>${body}</body></html>`;

test("本文のリンクだけを読み、スクリプトの中・外部・API・ページ内の移動は数えない", () => {
  const result = inspectPageHtml(
    page(`<a href="/ranking/a?x=1&amp;y=2#top">A</a><a href="https://stats47.jp">home</a><a href="https://example.com/">外</a>
      <a href="/api/csv">csv</a><a href="#h">h</a><SCRIPT>var s = '<a href="/ghost">';</SCRIPT>`),
    "https://stats47.jp",
  );
  assert.deepEqual(result.links, ["/ranking/a?x=1&y=2", "/"]);
});

test("正規 URL・robots・構造化データの食い違いを読む", () => {
  const ld = (value) => `<script type="application/ld+json">${JSON.stringify(value)}</script>`;
  const head = `<link href="https://stats47.jp/a" rel="canonical"><meta name="robots" content="noindex,follow">`;
  const result = inspectPageHtml(
    page("<h1>A&amp;Bの県別の比較をする記事</h1>", head + ld({ "@type": "Article", headline: "A&Bの県別の比較をする記事", datePublished: "2026-01-01" }) + ld({ "@type": "Dataset", name: "n", description: "d", url: "https://stats47.jp/b" })),
    "https://stats47.jp",
  );
  assert.equal(result.canonical, "https://stats47.jp/a");
  assert.equal(result.noindex, true);
  assert.deepEqual(result.structuredDataTypes, ["Article", "Dataset"]);
  assert.deepEqual(result.structuredDataProblems, ["Dataset の url が正規 URL と違う (https://stats47.jp/b)"]);
});

test("出典に入れ子で書いた Dataset の説明の抜けを見つける", () => {
  const problems = (isBasedOn) =>
    inspectPageHtml(`<script type="application/ld+json">${JSON.stringify({ "@type": "Dataset", name: "n", description: "d", isBasedOn })}</script>`, "https://stats47.jp").structuredDataProblems;
  assert.deepEqual(problems({ "@type": "Dataset", name: "国土数値情報" }), ["入れ子の Dataset に名前か説明が無い"]);
  assert.deepEqual(problems({ "@type": "Dataset", name: "国土数値情報", description: "d" }), []);
});

test("読めない構造化データと、見つからないページの題を見分ける", () => {
  const result = inspectPageHtml(`<title>ページが見つかりません</title><script type="application/ld+json">{bad</script>`, "https://stats47.jp");
  assert.equal(result.notFound, true);
  assert.deepEqual(result.structuredDataProblems, ["構造化データの JSON を読めない"]);
});
