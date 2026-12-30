// @vitest-environment node
import type { ReactNode } from 'react';

import { ok, err } from '@stats47/types';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FeaturedRankings } from '@/features/ranking/featured.server';

import AreaThemeCitiesPage from '../areas/[areaCode]/[themeSlug]/cities/page';
import AreaThemePage from '../areas/[areaCode]/[themeSlug]/page';
import CityThemePage from '../areas/[areaCode]/cities/[cityCode]/[themeSlug]/page';
import BlogIndexPage from '../blog/page';
import TagsIndexPage from '../blog/tags/page';
import GeoComparePage from '../geo/compare/page';
import GeoDataPage from '../geo/data/[analysisSlug]/[prefCode]/page';
import GeoLayerPage from '../geo/layers/[layerSlug]/page';
import { generateMetadata as municipalityRankingMetadata } from '../municipalities/ranking/[rankingKey]/page';
import HomePage from '../page';
import SurveyIndexPage from '../survey/page';
import ThemePage from '../themes/[themeSlug]/page';


/**
 * 守る意図: R2 の一時的な読み取り失敗で欠けた画面を 24 時間保存しない。
 * - 毎回描くページは `data-page-unavailable=` の印を出す (complete-page-response.ts が共有キャッシュから外す)。
 * - ISR のページは印が効かないので例外を投げる (500 は保存されない)。
 * 逆に、読めた結果が空のときは印も例外も出さない (空の画面が毎回描き直しになる)。
 */

const reads = vi.hoisted(() => ({
  blogIndex: vi.fn(),
  tags: vi.fn(),
  latest: vi.fn(),
  popular: vi.fn(),
  surveys: vi.fn(),
  surveyItems: vi.fn(),
  featured: vi.fn(),
  municipality: vi.fn(),
  theme: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
  permanentRedirect: vi.fn(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/features/blog/listing.server', async (original) => ({
  ...(await original<object>()),
  readBlogIndexPageFromR2: reads.blogIndex,
}));
vi.mock('@/features/blog/server', async (original) => ({
  ...(await original<object>()),
  listAllTagsWithCount: reads.tags,
  listLatestArticles: reads.latest,
  readPopularArticlesFromR2: reads.popular,
}));
vi.mock('@stats47/ranking/server', async (original) => ({
  ...(await original<object>()),
  readSurveysFromR2: reads.surveys,
  readRankingItemsBySurveyFromR2: reads.surveyItems,
  readFeaturedRankingItemsFromR2: reads.featured,
}));
vi.mock('@/features/municipalities/services/read-municipality-ranking', async (original) => ({
  ...(await original<object>()),
  readMunicipalityRanking: reads.municipality,
  // 失敗を投げることの検査は read-municipality-ranking.test.ts。ここではページが握りつぶさないことを見る
  pickFromMunicipalityRankings: async (keys: string[]) => {
    await Promise.all(keys.map((key) => reads.municipality(key)));
    return [];
  },
}));
vi.mock('@/features/geo-analysis', async (original) => ({
  ...(await original<object>()),
  loadGeoAnalysisPrefBundle: vi.fn(async () => null),
  loadGeoAnalysisSnapshot: vi.fn(async () => null),
}));

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('@/features/theme-dashboard/server', async (original) => ({
  ...(await original<object>()),
  loadThemeData: reads.theme,
  readAreaThemeCommentary: vi.fn(async () => null),
  ThemePageLayout: () => <main>テーマ</main>,
}));

const MARKER = 'data-page-unavailable=';
const failure = new Error('R2 timeout');

async function html(node: ReactNode) {
  const stream = await renderToReadableStream(<>{node}</>);
  await stream.allReady;
  return new Response(stream).text();
}

describe('読み取り失敗で欠けた画面を保存しない', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    reads.blogIndex.mockResolvedValue({ articles: [], popularArticles: [], meta: { tagMeta: [], generatedAt: '' }, hasNextPage: false, totalPages: 1 });
    reads.tags.mockResolvedValue([]);
    reads.latest.mockResolvedValue([]);
    reads.popular.mockResolvedValue([]);
    reads.surveys.mockResolvedValue(ok([]));
    reads.surveyItems.mockResolvedValue(ok([]));
    reads.featured.mockResolvedValue(ok([]));
    reads.municipality.mockResolvedValue({ item: null, values: null });
  });

  const blog = () => BlogIndexPage({ searchParams: Promise.resolve({}) });
  const survey = { id: 'census', name: '国勢調査', organization: '総務省' };

  it.each([
    ['ブログ一覧', blog, () => reads.blogIndex.mockRejectedValue(failure)],
    ['タグ一覧', TagsIndexPage, () => reads.tags.mockRejectedValue(failure)],
    ['調査一覧', SurveyIndexPage, () => reads.surveys.mockResolvedValue(err(failure))],
    ['調査の件数', SurveyIndexPage, () => {
      reads.surveys.mockResolvedValue(ok([survey]));
      reads.surveyItems.mockResolvedValue(err(failure));
    }],
    ['トップの新着記事', HomePage, () => reads.latest.mockRejectedValue(failure)],
    ['トップの人気記事', HomePage, () => reads.popular.mockRejectedValue(failure)],
    ['注目のランキング', () => FeaturedRankings({}), () => reads.featured.mockResolvedValue(err(failure))],
  ])('%s: 失敗したときだけ印を出す', async (_name, page, fail) => {
    expect(await html(await page())).not.toContain(MARKER);
    fail();
    expect(await html(await page())).toContain(MARKER);
  });

  it('Geo レイヤー: データを確認できないときは印を出す', async () => {
    const { GEO_LAYERS } = await import('@stats47/data-configs/geo');
    const page = await GeoLayerPage({ params: Promise.resolve({ layerSlug: GEO_LAYERS[0]!.slug }), searchParams: Promise.resolve({}) });
    expect(await html(page)).toContain(MARKER);
  });

  it.each([
    ['県の市区町村別テーマ', () => AreaThemeCitiesPage({ params: Promise.resolve({ areaCode: '28000', themeSlug: 'labor-wages' }) })],
    ['市区町村のテーマ', () => CityThemePage({ params: Promise.resolve({ areaCode: '28000', cityCode: '28204', themeSlug: 'labor-wages' }) })],
  ])('%s: 読み取りの失敗は投げ、値が無いだけなら描く', async (_name, page) => {
    await expect(page()).resolves.toBeTruthy();
    reads.municipality.mockRejectedValue(failure);
    await expect(page()).rejects.toThrow('R2 timeout');
  });

  it.each([
    ['県を4つの問いで比較', () => GeoComparePage({ searchParams: Promise.resolve({}) })],
    ['県別の検算データ', () => GeoDataPage({ params: Promise.resolve({ analysisSlug: 'population-land-price', prefCode: '13' }) })],
  ])('%s: 公開中のデータを読めないとき「見つかりません」にせず投げる', async (_name, page) => {
    await expect(page()).rejects.toThrow('地域分析のデータを読めませんでした');
  });

  it('市区町村ランキング: 配信ファイルがまだ無い間は検索結果に出さない', async () => {
    const params = Promise.resolve({ rankingKey: 'total-population' });
    expect((await municipalityRankingMetadata({ params })).robots).toMatchObject({ index: false });
  });

  it('テーマ: 一部の指標を読めなかったときだけ印を出す', async () => {
    const page = () => ThemePage({ params: Promise.resolve({ themeSlug: 'population-dynamics' }), searchParams: Promise.resolve({}) });
    reads.theme.mockResolvedValue({ indicatorDataMap: {} });
    expect(await html(await page())).not.toContain(MARKER);
    reads.theme.mockResolvedValue({ indicatorDataMap: {}, hasFailedReads: true });
    expect(await html(await page())).toContain(MARKER);
  });

  it('県のテーマ: 一部の指標でも読めなければ投げ、そろっていれば描く', async () => {
    const page = () => AreaThemePage({ params: Promise.resolve({ areaCode: '28000', themeSlug: 'labor-wages' }) });
    reads.theme.mockResolvedValue({ indicatorDataMap: {} });
    await expect(page()).resolves.toBeTruthy();
    reads.theme.mockResolvedValue({ indicatorDataMap: {}, hasFailedReads: true });
    await expect(page()).rejects.toThrow('area theme data unavailable');
  });
});
