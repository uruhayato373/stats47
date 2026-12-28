import { KNOWN_MUNICIPALITY_RANKING_KEYS, isMunicipalityPrefectureRankingKey } from '@stats47/data-configs/geo-scope';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readMunicipalityRanking } from '@/features/municipalities/server';

import MunicipalityRankingPage, * as pageModule from '../page';

/**
 * 守る意図: 全国版の市区町村ランキングは 1 指標 1 URL でキャッシュする (2026-11-13)。
 * サーバーが出す HTML に ?pref= / ?page= / ?q= のリンクやフォームがあると、クローラーがそれを総なめにして
 * 1 回 1.5〜2 秒の描画を何千回も起こす。HTML にはクエリ付きの href を 1 つも出さず、上位 50 件だけを静的な表で出す。
 */

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/features/municipalities/server', () => ({
  readMunicipalityRanking: vi.fn(),
  readMunicipalityRankingCommentary: vi.fn(async () => null),
  getComparableMunicipalityCodes: () => new Set<string>(),
  getSpecialWardCodes: () => new Set<string>(),
  MunicipalityRankingMapSection: () => <div data-testid="prefecture-map" />,
}));
vi.mock('@/features/municipalities', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/municipalities')>()),
  MunicipalityNationalMap: () => <div data-testid="national-map" />,
}));
vi.mock('@/features/content-navigation/RelatedContentNavigation', () => ({
  RelatedContentNavigation: () => null,
}));
vi.mock('@/features/content-navigation/NeighborMunicipalityRankings', () => ({
  NeighborMunicipalityRankings: () => null,
}));
vi.mock('@/features/ads', () => ({
  AdRow: () => null,
  RailAdSlot: () => null,
  composeAdRows: () => [[], []],
}));
vi.mock('@/features/products', () => ({
  findDataProductForMunicipalityRanking: () => null,
  TrackedProductLink: () => null,
}));
vi.mock('@stats47/data-configs/geo-scope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@stats47/data-configs/geo-scope')>()),
  isMunicipalityPrefectureRankingKey: vi.fn(),
}));

const rankingKey = [...KNOWN_MUNICIPALITY_RANKING_KEYS][0]!;

const values = Array.from({ length: 120 }, (_, index) => ({
  areaCode: String(10000 + index),
  areaName: `${index < 60 ? '北海道' : '青森県'} 自治体${index}`,
  prefectureCode: index < 60 ? '01000' : '02000',
  value: 1200 - index,
  rank: index + 1,
}));

const item = {
  schemaVersion: 1 as const,
  generatedAt: '2026-11-01T00:00:00Z',
  rankingKey,
  title: '試験の指標',
  visualization: {} as never,
  description: '国の統計から市・町・村の値を比較します。',
  unit: '人',
  latestYear: { yearCode: '2020', yearName: '2020年' },
  entityPolicyKey: 'municipality',
  entityCount: 120,
  valueCount: 120,
  excludedEntityCount: 0,
  source: { name: '社会・人口統計体系', url: 'https://www.e-stat.go.jp/regional-statistics/ssdsview' },
};

const snapshot = {
  schemaVersion: 1 as const,
  generatedAt: '2026-11-01T00:00:00Z',
  rankingKey,
  yearCode: '2020',
  yearName: '2020年',
  unit: '人',
  count: values.length,
  values,
};

async function renderPage() {
  const element = await MunicipalityRankingPage({ params: Promise.resolve({ rankingKey }) });
  return renderToStaticMarkup(element);
}

beforeEach(() => {
  vi.mocked(readMunicipalityRanking).mockResolvedValue({ item, values: snapshot });
});

describe('市区町村ランキング全国版のページ', () => {
  it('URL のクエリで描き分けず、1 日キャッシュする (毎回描画にしない)', async () => {
    const mod = pageModule as Record<string, unknown>;
    expect(mod.revalidate).toBe(86400);
    expect(mod.dynamic).toBeUndefined();
    // 空配列を返す generateStaticParams が無いと実行時の ISR が効かない。キー列を返すとビルド時に notFound が焼かれる (CF-CPU-ISR-01)
    expect(typeof mod.generateStaticParams).toBe('function');
    await expect((mod.generateStaticParams as () => Promise<unknown>)()).resolves.toEqual([]);
  });

  it.each([true, false])(
    '県別ページの有無 (%s) にかかわらず、HTML にクエリ付きの href と GET のフォームを出さない',
    async (hasPrefectureRankings) => {
      vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(hasPrefectureRankings);
      const html = await renderPage();
      const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((match) => match[1]);
      expect(hrefs.length).toBeGreaterThan(0);
      expect(hrefs.filter((href) => href.includes('?'))).toEqual([]);
      expect(html).not.toMatch(/<form\b/);
      expect(html).not.toContain('ランキングのページ');
    }
  );

  it('上位 50 件だけを静的な表で出し、全国地図を出す (県内の地図は出さない)', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const html = await renderPage();
    const tableRows = html.match(/<th[^>]*scope="row"/g) ?? [];
    expect(tableRows).toHaveLength(50);
    expect(html).toContain('50位');
    expect(html).not.toContain('51位');
    expect(html).toContain('data-testid="national-map"');
    expect(html).not.toContain('data-testid="prefecture-map"');
    // 見えているのは 10 件なので、開くと出る件数はボタンに書く (#1364)
    expect(html).toContain('全120市区町村');
    expect(html).toContain('上位50件まで見る');
  });

  // 題が「ランキング」のページなので、地図と表を 1 つの枠で最初に出し、分布の要点はその後に置く
  // (2026-11-26 オーナー指摘。以前は表が分布・地図・広告の後ろで、画面 2 枚目より下だった)
  it('地図と表を同じ枠に並べ、分布の要点より前に出す。狭い幅のタブは表から始める', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const html = await renderPage();
    const table = html.indexOf('<table');
    const map = html.indexOf('data-testid="national-map"');
    const summary = html.indexOf('aria-label="分布の要点"');
    expect(table).toBeGreaterThan(-1);
    expect(map).toBeGreaterThan(-1);
    expect(table).toBeLessThan(summary);
    expect(map).toBeLessThan(summary);
    // 都道府県のランキングと同じ枠 (部品の幅 640px 以上で横並び、未満はタブ)
    expect(html).toContain('@container/viz');
    const selectedTab = html.match(/<button[^>]*aria-selected="true"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
    expect(selectedTab).toContain('表');
  });

  // 題は都道府県のランキングと同じ「◯◯ランキング」(地域の単位を重ねない)。説明文は出典の前に残す (検索エンジンと読者向けの本文)
  it('題は都道府県と同じ「…ランキング」にし、指標の説明は表より後ろに出す', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const html = await renderPage();
    expect(html).toMatch(/<h1[^>]*>試験の指標ランキング<\/h1>/);
    // 構造化データにも同じ文があるので、画面に出す側 (最後の出現) の位置で確かめる
    expect(html.lastIndexOf(item.description)).toBeGreaterThan(html.indexOf('<table'));
    // 題のブロック (header) の中には出さない
    expect(html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '').not.toContain(item.description);
  });

  // 最小・最大の値だけでは、どの自治体かが分からなかった。1 位と最下位は名前を書き、市区町村のページへ結ぶ
  it('分布の要点に 1 位と最下位の自治体名を書き、市区町村のページへ結ぶ', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const html = await renderPage();
    const summary = html.slice(html.indexOf('aria-label="分布の要点"'), html.indexOf('aria-label="全国分布"'));
    expect(summary).toContain('1位');
    expect(summary).toContain('自治体0');
    expect(summary).toContain('120位');
    expect(summary).toContain('自治体119');
    expect(summary).toContain('中央値');
    expect(summary).toContain('href="/areas/01000/cities/10000"');
    expect(summary).toContain('href="/areas/02000/cities/10119"');
  });

  it('表のどの行にも県名を小さく添える (名前だけではどこの自治体か分からない。#1362)', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const html = await renderPage();
    expect(html).toContain('<small>北海道</small>');
  });

  it('最下位が同じ値で並ぶときは、ほかに何市区町村が同順位かを書く', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const tied = values.map((row) => (row.rank > 117 ? { ...row, value: 0, rank: 118 } : row));
    vi.mocked(readMunicipalityRanking).mockResolvedValue({ item, values: { ...snapshot, values: tied } });
    const html = await renderPage();
    expect(html).toContain('118位');
    expect(html).toContain('ほか2市区町村が同順位');
  });

  it('県別ページがある指標だけ、右レールの県チップを県別のパスへ結ぶ', async () => {
    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(true);
    const withChips = await renderPage();
    expect(withChips).toContain(`href="/municipalities/ranking/${rankingKey}/01000"`);
    expect(withChips).toContain(`href="/municipalities/ranking/${rankingKey}/47000"`);

    vi.mocked(isMunicipalityPrefectureRankingKey).mockReturnValue(false);
    const withoutChips = await renderPage();
    expect(withoutChips).not.toContain(`/municipalities/ranking/${rankingKey}/01000`);
    expect(withoutChips).not.toContain('都道府県で絞り込む</');
  });
});
