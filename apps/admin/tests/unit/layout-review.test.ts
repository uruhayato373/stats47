import { expect, it } from "vitest";
import { baselineFor, type LayoutReviewManifest } from "@/lib/server/layout-review";

it("代表URLや幅が異なる旧画像、配置の模擬案を比較元にしない", () => {
  const page = { id: "ranking", label: "県", path: "/ranking/a" };
  const shot = { page: page.id, width: 390, height: 800, file: "first/a.png" };
  const manifest: LayoutReviewManifest = {
    generatedAt: "2026-12-18", baseUrl: "http://localhost:3000", pages: [page], widths: [390],
    scenarios: ["now", "hide"], measures: [],
    shots: [{ ...shot, scenario: "hide", file: "wrong.png" }, { ...shot, scenario: "now" }],
  };
  expect(baselineFor(manifest, page, 390)).toEqual({ ...shot, scenario: "before" });
  expect(baselineFor(manifest, page, 768)).toBeUndefined();
  expect(baselineFor(manifest, { ...page, path: "/ranking/b" }, 390)).toBeUndefined();
  expect(baselineFor(null, page, 390)).toBeUndefined();
});
