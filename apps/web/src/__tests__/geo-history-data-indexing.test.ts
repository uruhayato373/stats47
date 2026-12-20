// @vitest-environment node
import { fetchFromR2 } from "@stats47/r2-storage/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/geo/history/[network]/[...file]/route";

vi.mock("@stats47/r2-storage/server", () => ({ fetchFromR2: vi.fn() }));

async function get(network: string, file: string[]) {
  return GET(new Request(`https://stats47.jp/api/geo/history/${network}/${file.join("/")}`), {
    params: Promise.resolve({ network, file }),
  });
}

// 地図の描画データ (TopoJSON) は robots.txt で取得を許可したまま、検索結果には出さない。
// sitemap に載せない JSON が GSC で「クロール済み - 未登録」に溜まるのを HTTP で明示する。
describe("交通網の変遷の地図データの検索除外", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchFromR2).mockResolvedValue(Buffer.from('{"type":"Topology"}'));
  });

  it.each([
    ["airport", ["pref", "06.topojson"]],
    ["airport", ["region", "kinki.topojson"]],
    ["expressway", ["national.topojson"]],
  ])("%s/%s は 200 のまま noindex を伝え、キャッシュを維持する", async (network, file) => {
    const response = await get(network, file);
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(response.headers.get("Content-Type")).toContain("application/json");
    expect(response.headers.get("Cloudflare-CDN-Cache-Control")).toContain("max-age=");
    expect(await response.json()).toEqual({ type: "Topology" });
  });

  it("不正なパスは 404 を維持する", async () => {
    const response = await get("airport", ["pref", "99x.topojson"]);
    expect(response.status).toBe(404);
    expect(fetchFromR2).not.toHaveBeenCalled();
  });
});
