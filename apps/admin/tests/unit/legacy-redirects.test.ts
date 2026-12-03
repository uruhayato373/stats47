// 意図: 旧 URL の転送表が「実在する新ページへ向き」「旧ページが残って転送を隠さず」、メニューの URL の先頭が領域 id と一致することを固定する。
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { LEGACY_REDIRECTS } from "@/lib/legacy-redirects";

import domainsConfig from "../../../../data/business/domains.json";

const APP_DIR = path.resolve(__dirname, "../../app");

/** パスの区切りごとの静的な部分 (:param・:rest* は動的部分として除く) */
const staticSegments = (p: string) => p.split("/").filter(Boolean).filter((s) => !s.startsWith(":"));
const hasDynamicTail = (p: string) => p.split("/").some((s) => s.startsWith(":"));

/** 動的部分を持つ宛先は、静的な前置のディレクトリに page.tsx か動的ルート ([x]) があること */
function pageExistsFor(destination: string): boolean {
  const dir = path.join(APP_DIR, ...staticSegments(destination));
  if (!hasDynamicTail(destination)) return existsSync(path.join(dir, "page.tsx"));
  if (existsSync(path.join(dir, "page.tsx"))) return true;
  if (!existsSync(dir)) return false;
  return readdirSync(dir).some((n) => n.startsWith("[") && existsSync(path.join(dir, n, "page.tsx")));
}

describe("legacy-redirects (旧 URL の転送表)", () => {
  it("全ての転送先に対応するページが実在する", () => {
    for (const r of LEGACY_REDIRECTS) {
      // :cadence(weekly|monthly) のような制約付きは、選択肢ごとに具体化して確かめる
      const m = r.destination.match(/:(\w+)/);
      const sourceChoices = r.source.match(/:\w+\(([^)]+)\)/)?.[1]?.split("|");
      if (m && sourceChoices) {
        for (const c of sourceChoices) {
          const dest = r.destination.replace(`:${m[1]}`, c);
          expect(pageExistsFor(dest), `${r.source} → ${dest}`).toBe(true);
        }
      } else {
        expect(pageExistsFor(r.destination), `${r.source} → ${r.destination}`).toBe(true);
      }
    }
  });

  it("パラメータの無い source の旧ページは残っていない (転送が新ページに隠されない)", () => {
    for (const r of LEGACY_REDIRECTS) {
      if (hasDynamicTail(r.source)) continue;
      const old = path.join(APP_DIR, ...staticSegments(r.source), "page.tsx");
      expect(existsSync(old), `${r.source} の旧ページ ${old}`).toBe(false);
    }
  });

  it("メニューの全 href の先頭は領域 id と一致する (check-domains と同じ規則)", () => {
    for (const d of domainsConfig.domains) {
      const hrefs = d.nav.flatMap((n) =>
        "href" in n ? [n.href as string] : "children" in n ? (n.children as { href: string }[]).map((c) => c.href) : [],
      );
      for (const href of hrefs) {
        expect(href.split("?")[0].split("/")[1], `${d.id}: ${href}`).toBe(d.id);
      }
    }
  });
});
