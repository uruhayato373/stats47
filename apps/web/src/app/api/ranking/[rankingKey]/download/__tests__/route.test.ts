// @vitest-environment node
import { NextRequest } from "next/server";

import { describe, expect, it, vi } from "vitest";

const values = [
  { areaCode: "13000", areaName: "東京都", yearCode: "2025100000", yearName: "2025年", value: 100, unit: "人", rank: 1 },
  { areaCode: "01000", areaName: "北海道", yearCode: "2025100000", yearName: "2025年", value: 50, unit: "人", rank: 2 },
];

vi.mock("@stats47/ranking/server", () => ({
  getRankingDownloadSeries: vi.fn(async () => ({ success: true, data: [{ basisKey: "original", basisLabel: "総数", values }] })),
  buildSingleSeriesCsv: vi.fn((_values: unknown, citation?: { title?: string; pageUrl: string }) =>
    `﻿都道府県コード,都道府県名,2025年\n13000,東京都,100\n\n指標,${citation?.title ?? ""}\n掲載ページ,${citation?.pageUrl ?? ""}`),
  buildAllBasesCsv: vi.fn(() => ""),
  readRankingItemFromR2: vi.fn(async () => ({ success: true, data: { rankingKey: "total-population", title: "総人口" } })),
}));

vi.mock("@stats47/visualization/server", () => ({
  readPrefectureFeatures: () => [
    { type: "Feature", properties: { N03_001: "東京都", N03_007: "13" }, geometry: { type: "Polygon", coordinates: [[[139, 35], [140, 35], [140, 36], [139, 35]]] } },
    { type: "Feature", properties: { N03_001: "北海道", N03_007: "01" }, geometry: { type: "Polygon", coordinates: [[[141, 43], [142, 43], [142, 44], [141, 43]]] } },
  ],
}));

const { GET } = await import("../route");
const { buildSingleSeriesCsv, getRankingDownloadSeries, readRankingItemFromR2 } = await import("@stats47/ranking/server");

// テスト用の NextRequest (vitest.shims.ts) は nextUrl を持たないので、既存の route テストと同じく足す
const call = (query: string) => {
  const req = new NextRequest(`https://stats47.jp/api/ranking/total-population/download?${query}`);
  Object.defineProperty(req, "nextUrl", { value: new URL(req.url) });
  return GET(req, { params: Promise.resolve({ rankingKey: "total-population" }) });
};

describe("GET /api/ranking/[rankingKey]/download", () => {
  it("Shift_JIS 版は先頭の BOM を外し、見出しが「?」で始まらない", async () => {
    const res = await call("format=csv&basis=original&encoding=sjis");
    expect(res.headers.get("Content-Type")).toContain("Shift_JIS");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(bytes[0]).not.toBe(0x3f); // "?"
    const iconv = (await import("iconv-lite")).default;
    expect(iconv.decode(Buffer.from(bytes), "Shift_JIS").startsWith("都道府県コード")).toBe(true);
  });

  it("KML は地図用の Content-Type と全県の Placemark を返す", async () => {
    const res = await call("format=kml&basis=original");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("application/vnd.google-earth.kml+xml");
    expect(res.headers.get("Content-Disposition")).toContain("total-population.kml");
    const body = await res.text();
    expect(body.match(/<Placemark>/g)).toHaveLength(2);
    expect(body).toContain("https://stats47.jp/ranking/total-population");
    // マイマップのレイヤ名になる文書名は指標キーではなく表示名 (KML-DOCUMENT-NAME-01)
    expect(body).toContain("<Document><name>総人口（2025年）</name>");
  });

  it("GeoJSON の各地物に表示名を持たせる", async () => {
    const res = await call("format=geojson&basis=original");
    const json = await res.json();
    expect(json.features[0].properties.title).toBe("総人口");
  });

  it("CSV には item.json の表示名と掲載ページを出典表記として渡す (DOWNLOAD-CSV-CITATION-01)", async () => {
    const res = await call("format=csv&basis=original&encoding=utf8");
    const body = await res.text();
    expect(body).toContain("指標,総人口");
    expect(body).toContain("掲載ページ,https://stats47.jp/ranking/total-population");
  });

  it("地図形式は全基準まとめ (all-bases) を受け付けない", async () => {
    const res = await call("format=geojson&basis=all-bases");
    expect(res.status).toBe(400);
  });

  it("別の指標は元指標に登録したものだけを受け付け、題に系列の名前を添える (RANKING-DOWNLOAD-PARITY-01)", async () => {
    const item = { rankingKey: "total-population", title: "総人口", calculation: { normalizationOptions: [{ type: "series", metric: "population-per-x", label: "X当たり", unit: "人" }] } };
    vi.mocked(readRankingItemFromR2).mockResolvedValue({ success: true, data: item } as never);
    vi.mocked(getRankingDownloadSeries).mockResolvedValueOnce({ success: true, data: [{ basisKey: "population-per-x", basisLabel: "X当たり", sourceMetricKey: "population-per-x", values }] } as never);
    const res = await call("format=geojson&basis=population-per-x");
    expect(res.status).toBe(200);
    expect((await res.json()).features[0].properties.title).toBe("総人口（X当たり）");
    expect(getRankingDownloadSeries).toHaveBeenLastCalledWith("total-population", "prefecture", "population-per-x");

    const calls = vi.mocked(getRankingDownloadSeries).mock.calls.length;
    expect((await call("format=geojson&basis=unregistered-metric")).status).toBe(400);
    expect(vi.mocked(getRankingDownloadSeries).mock.calls).toHaveLength(calls);
  });

  describe("R2 の一時的な読み取り失敗を長期保存しない", () => {
    const failure = { success: false, error: new Error("R2 unavailable") } as never;
    const expectNotShared = (res: Response) => {
      expect(res.headers.get("Cache-Control")).toContain("no-store");
      expect(res.headers.has("Cloudflare-CDN-Cache-Control")).toBe(false);
    };

    it("値が読めなければ、欠けたファイルではなく 503 を返す", async () => {
      vi.mocked(getRankingDownloadSeries).mockResolvedValueOnce(failure);
      const res = await call("format=csv&basis=all-bases");
      expect(res.status).toBe(503);
      expect(res.headers.get("Retry-After")).toBeTruthy();
      expectNotShared(res);
    });

    it("登録の確認に使う item が読めなければ、不正な指定 (400) と言わず 503 を返す", async () => {
      vi.mocked(readRankingItemFromR2).mockResolvedValueOnce(failure);
      const res = await call("format=csv&basis=population-per-x");
      expect(res.status).toBe(503);
      expectNotShared(res);
    });

    it("出典だけが読めないときはダウンロードを止めず、その回の応答を保存しない", async () => {
      vi.mocked(readRankingItemFromR2).mockResolvedValueOnce(failure);
      const res = await call("format=csv&basis=original");
      expect(res.status).toBe(200);
      expectNotShared(res);
    });

    it("別の指標の出典が読めないときも保存しない", async () => {
      vi.mocked(getRankingDownloadSeries).mockResolvedValueOnce({
        success: true,
        data: [
          { basisKey: "original", basisLabel: "総数", values },
          { basisKey: "population-per-x", basisLabel: "X当たり", sourceMetricKey: "population-per-x", values },
        ],
      } as never);
      vi.mocked(readRankingItemFromR2).mockImplementation(async (key) =>
        (key === "population-per-x" ? failure : { success: true, data: { title: "総人口" } }) as never);
      const res = await call("format=csv&basis=all-bases");
      expect(res.status).toBe(200);
      expectNotShared(res);
    });

    it("すべて読めたときは従来どおり edge に保存する", async () => {
      vi.mocked(readRankingItemFromR2).mockResolvedValue({ success: true, data: { title: "総人口" } } as never);
      const res = await call("format=csv&basis=original");
      expect(res.status).toBe(200);
      expect(res.headers.get("Cloudflare-CDN-Cache-Control")).toContain("max-age=2592000");
    });
  });

  it("Shift_JIS に無い文字を「?」にせず、読める文字へ置き換える", async () => {
    vi.mocked(buildSingleSeriesCsv).mockReturnValueOnce("都道府県コード,面積100km²あたり,㎡,2〜4,−5,𠮷");
    const res = await call("format=csv&basis=original&encoding=sjis");
    const iconv = (await import("iconv-lite")).default;
    const text = iconv.decode(Buffer.from(await res.arrayBuffer()), "Shift_JIS");
    expect(text).toBe("都道府県コード,面積100km2あたり,㎡,2～4,－5,?");
  });
});
