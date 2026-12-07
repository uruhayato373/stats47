// 意図: /content/geo の読み込み口が、Geo の台帳 (geo.analyses・geo.content-lifecycle) の分析とライフサイクルを欠けずに出し、
// /data/gis の読み込み口が、GIS カタログの R2 写しが無いときに画面全体を落とさず error に畳むこと。
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanupFixtureRoot, makeFixtureRoot } from "../helpers/fixture-root";

afterEach(() => {
  delete process.env.STATS47_PROJECT_ROOT;
});

describe("geoCatalogData", () => {
  let root: string;
  afterEach(() => root && cleanupFixtureRoot(root));

  it("基準分析を先頭に 4 分析とライフサイクル 4 件を出し、GIS カタログが無ければ error に畳む", async () => {
    root = makeFixtureRoot({ stateFiles: {} });
    process.env.STATS47_PROJECT_ROOT = root;
    vi.resetModules();
    const { geoCatalogData, gisCatalogData } = await import("@/lib/server/geo-catalog");
    const data = geoCatalogData();

    expect(data.analyses).toHaveLength(4);
    expect(data.analyses[0].analysisKind).toBe("baseline");
    expect(data.analyses.slice(1).every((analysis) => analysis.analysisKind === "spatial-cross")).toBe(true);
    expect(data.lifecycle.map((content) => content.analysisId)).toEqual(
      data.analyses.map((analysis) => analysis.id),
    );
    // fixture root には R2 の写しが無いので、manifest も snapshot も「無い」と出す (あると偽らない)
    expect(data.analyses.every((analysis) => !analysis.evidenceManifestReady)).toBe(true);
    expect(gisCatalogData()).toHaveProperty("error");
  });
});
