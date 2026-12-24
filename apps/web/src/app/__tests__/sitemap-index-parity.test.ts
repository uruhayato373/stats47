// @vitest-environment node
import { GEO_INDEXABLE_ROUTES } from '@stats47/data-configs/geo';
import { publishedGeoQuestionPaths } from '@stats47/gis/geo-questions';
import { GIS_DATASETS, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj';
import { describe, expect, it, vi } from "vitest";

import { infraHistoryIndexablePaths } from "@/features/infra-history";

import { SITEMAP_SEGMENTS } from "@/config/sitemap-segments";

// この試験はstatic集合とindexを検証する。R2や全テーマの読み込みは対象外。
vi.mock('@stats47/category/server', () => ({ readCategoriesFromR2: vi.fn() }));
vi.mock('@stats47/ranking/server', () => ({ readActiveKeysForSitemapFromR2: vi.fn(), readSurveysFromR2: vi.fn() }));
vi.mock('@/features/blog/server', () => ({ listLatestArticles: vi.fn(), listAllTagsWithCount: vi.fn() }));
vi.mock('@/features/theme-dashboard/config/all-themes', () => ({ ALL_THEMES: [] }));
vi.mock('@stats47/data-configs', () => ({ CATEGORY_KEYS: [] }));
vi.mock('@stats47/data-configs/geo-scope', () => ({ KNOWN_MUNICIPALITY_RANKING_KEYS: [], MUNICIPALITY_THEME_PAGE_SLUGS: [], MUNICIPALITY_PREFECTURE_RANKING_KEYS: [], isMunicipalityPrefectureRankingPage: () => true, listJapanCatalogThemes: () => [] }));

/**
 * sitemap index (`/sitemap.xml`) と各 shard (`/sitemap/<id>.xml`) の件数一致を固定する。
 *
 * ★なぜ要るか (2026-08-20 実測):
 *   index 側が `const SEGMENT_COUNT = 8` とハードコードされ、「追加時は両方を更新」
 *   というコメントだけで同期を担保していた。実際には守られず、
 *   **cities (1,080 URL) が 2 か月・japan (19 URL) が新設直後から index に載らず**、
 *   Google に一度も提出されていなかった。shard 自体は 200 で配信されていたため、
 *   ページを直接叩く監視では発見できない (index を経由して初めて分かる)。
 *
 * ★この検査は「件数」ではなく「同じ配列を読んでいること」を担保する方向で書く。
 *   数値を書くと、それ自体が 3 つ目の手動同期先になる。
 */
describe("sitemap index ↔ shard の件数整合", () => {
  it("index route が SITEMAP_SEGMENTS.length ぶんの <sitemap> を出す", async () => {
    const { GET } = await import("@/app/sitemap-index.xml/route");
    const xml = await (await GET()).text();
    const count = (xml.match(/<sitemap>/g) ?? []).length;
    expect(count).toBe(SITEMAP_SEGMENTS.length);
  });

  // ★時間予算を明示する。generateSitemaps 自体は SEGMENTS.map() だけだが、
  //   `@/app/sitemap` の import が R2 reader・blog reader・data-configs を丸ごと引くため
  //   コールドな transform に時間がかかる (Windows 実測 25.5s / 既定の 10s では timeout)。
  //   assert している内容は id の並びであって速度ではないので、予算だけ広げる。
  it("generateSitemaps が SITEMAP_SEGMENTS.length ぶんの id を返す", { timeout: 60_000 }, async () => {
    const { generateSitemaps } = await import("@/app/sitemap");
    const ids = await generateSitemaps();
    expect(ids.length).toBe(SITEMAP_SEGMENTS.length);
    // id は配列 index と 1:1 (順序を変えると公開済み URL が変わるため)
    expect(ids.map((x) => x.id)).toEqual(SITEMAP_SEGMENTS.map((_, i) => i));
  });

  it("単一指標だった旧Geo URLをsitemapへ戻さない", { timeout: 60_000 }, async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const staticSegmentId = SITEMAP_SEGMENTS.indexOf("static");
    expect(staticSegmentId).toBeGreaterThanOrEqual(0);

    const paths = (await sitemap({ id: staticSegmentId })).map(
      (entry) => new URL(entry.url).pathname,
    );
    expect(paths).not.toContain("/geo/2050-population");
    // 原典カタログは分析ルートとは別に、公開可能なライセンスだけを提出する。
    const sourcePaths = GIS_DATASETS
      .filter((dataset) => getKsjLicensePolicy(dataset.license).sourcePublication === 'public-r2-eligible')
      .map((dataset) => `/geo/datasets/${dataset.dataId}`);
    const geoPaths = paths.filter((path) => path === '/geo' || path.startsWith('/geo/'));
    // インフラの変遷 (/geo/history) は、ページが index を出す範囲と同じ集合を載せる (2026-11-11)
    expect(geoPaths).toEqual([...GEO_INDEXABLE_ROUTES, ...infraHistoryIndexablePaths(), ...publishedGeoQuestionPaths(), ...sourcePaths]);
    // 問いのページは公開 (status が first) の ic-population だけ。試作の 3 本は sitemap に入れない (GEO-QUESTION-DESIGN-01)
    expect(publishedGeoQuestionPaths()).toEqual(['/geo/ic-population']);
    for (const slug of ['ic-manufacturing', 'shinkansen-population', 'airport-tourism']) expect(paths).not.toContain(`/geo/${slug}`);
    expect(new Set(geoPaths).size).toBe(geoPaths.length);
    for (const dataset of GIS_DATASETS.filter((entry) => getKsjLicensePolicy(entry.license).sourcePublication !== 'public-r2-eligible')) {
      expect(paths).not.toContain(`/geo/datasets/${dataset.dataId}`);
    }
    expect(paths).toEqual(
      expect.arrayContaining([
        "/geo/population-land-price",
        "/geo/population-flood-risk",
        "/geo/population-station-access",
      ]),
    );
  });

  it("index が列挙する URL に全 shard が含まれる (欠番なし)", async () => {
    const { GET } = await import("@/app/sitemap-index.xml/route");
    const xml = await (await GET()).text();
    for (let id = 0; id < SITEMAP_SEGMENTS.length; id += 1) {
      expect(xml).toContain(`/sitemap/${id}.xml`);
    }
  });

  it("追加segmentを末尾へ足し、japanとmunicipalitiesをともに維持する", () => {
    expect(SITEMAP_SEGMENTS.at(-1)).toBe("municipalities");
    expect(SITEMAP_SEGMENTS).toContain("japan");
    expect(SITEMAP_SEGMENTS).toContain("municipalities");
  });
});
