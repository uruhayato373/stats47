// @vitest-environment node
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname, "../../..");
const EXTENSIONS = ["", ".tsx", ".ts", "/index.ts", "/index.tsx"];
const IMPORT = /(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?from\s+)?['"]([^'"]+)['"]/g;

function resolveImport(from: string, specifier: string): string | null {
  const base = specifier.startsWith("@/")
    ? path.join(SRC, specifier.slice(2))
    : specifier.startsWith(".")
      ? path.resolve(path.dirname(from), specifier)
      : null;
  if (!base) return null;
  const hit = EXTENSIONS.map((ext) => base + ext).find((file) => fs.existsSync(file) && fs.statSync(file).isFile());
  return hit ?? null;
}

/** 静的な import だけでたどれるファイル (dynamic import は初期 JS に入らないので数えない) */
function staticGraph(entry: string): Set<string> {
  const seen = new Set<string>([path.join(SRC, entry)]);
  for (const file of seen) {
    for (const [, specifier] of fs.readFileSync(file, "utf8").matchAll(IMPORT)) {
      const next = resolveImport(file, specifier);
      if (next) seen.add(next);
    }
  }
  return new Set([...seen].map((file) => path.relative(SRC, file)));
}

/**
 * 守る意図: 県・市区町村のページの初期 JS に、テーマの詳細ページの部品を載せない (TRAFFIC-WEB-PERF-01)。
 * 入口の barrel を 1 行替えるだけで約 40〜50KB (圧縮後) 戻るので、import の経路で止める。
 */
describe("県・市区町村のページはテーマの詳細の部品を読み込まない", () => {
  it.each([
    "app/areas/[areaCode]/page.tsx",
    "app/areas/[areaCode]/[themeSlug]/cities/page.tsx",
    "app/areas/[areaCode]/cities/[cityCode]/[themeSlug]/page.tsx",
    "app/municipalities/page.tsx",
  ])("%s", (page) => {
    const graph = staticGraph(page);
    expect(graph.size).toBeGreaterThan(20);
    expect(graph).not.toContain("features/theme-dashboard/components/ThemeDashboardClient.tsx");
    expect(graph).not.toContain("features/theme-dashboard/components/MarkdownSectionRenderer.tsx");
  });

  it("テーマの詳細ページからは届く (経路のたどり方が壊れていない)", () => {
    expect(staticGraph("app/areas/[areaCode]/[themeSlug]/page.tsx")).toContain("features/theme-dashboard/components/ThemeDashboardClient.tsx");
  });
});
