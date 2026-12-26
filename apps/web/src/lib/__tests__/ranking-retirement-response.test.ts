// @vitest-environment node
import { NextRequest } from "next/server";

import { describe, expect, it } from "vitest";

import { RANKING_REDIRECT_NORMS, RANKING_SLUG_REDIRECTS } from "@/config/ranking-redirects";

import { getRankingRetirementResponse } from "../ranking-retirement-response";

function locationOf(key: string, query: string): URL {
  const request = new NextRequest(`https://stats47.jp/api/ranking/${key}/download?${query}`);
  const response = getRankingRetirementResponse(request, key);
  expect(response?.status).toBe(301);
  return new URL(response?.headers.get("Location") ?? "");
}

// 見方違いの指標を親へ統合したとき、norm を落として転送すると「1人当たり」の URL が総数のファイルを返す
describe("統合した旧指標のダウンロード URL", () => {
  const perPopulationKey = Object.keys(RANKING_REDIRECT_NORMS).find(
    (key) => RANKING_REDIRECT_NORMS[key] === "per_population",
  )!;

  it.each(["annual-sales-amount-per-employee", perPopulationKey])("%s は統合先の同じ見方へ移る", (key) => {
    const url = locationOf(key, "format=csv&encoding=sjis");
    expect(url.pathname).toBe(`/api/ranking/${RANKING_SLUG_REDIRECTS[key]}/download`);
    expect(url.searchParams.get("basis")).toBe(RANKING_REDIRECT_NORMS[key]);
    expect(url.searchParams.get("format")).toBe("csv");
    expect(url.searchParams.get("encoding")).toBe("sjis");
  });

  it("旧指標の original は、統合先の総数ではなく旧指標の値を指す", () => {
    expect(locationOf("annual-sales-amount-per-employee", "format=csv&basis=original").searchParams.get("basis")).toBe(
      "annual-sales-amount-per-employee",
    );
  });

  it("全系列の指定は変えない", () => {
    expect(locationOf("annual-sales-amount-per-employee", "format=csv&basis=all-bases").searchParams.get("basis")).toBe(
      "all-bases",
    );
  });

  it("見方の指定が無い転送には basis を足さない", () => {
    expect(locationOf("fishing-port-count", "format=csv").searchParams.has("basis")).toBe(false);
  });
});
