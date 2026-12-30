import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("検索の索引", () => {
  it("Worker に同梱しない (記事が増えると Cloudflare の上限 64MiB を超えて配備できなくなる)", () => {
    const source = readFileSync(path.resolve(__dirname, "../search-server.ts"), "utf8");
    expect(source).not.toMatch(/(?:require|import)\s*\(\s*["'][^"']*search-index\.json/);
    expect(source).not.toMatch(/from\s+["'][^"']*search-index\.json/);
    expect(source).toContain("env.ASSETS");
  });
});
