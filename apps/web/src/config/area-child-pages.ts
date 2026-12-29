/**
 * 都道府県のページ (`/areas/<県>`) から分けた子ページの一覧 (AREA-PAGE-SPLIT-01)。
 * middleware・sitemap・ページ内ナビが同じ一覧を使う。テーマ (`/areas/<県>/<テーマ>`) と同じ階層なので、
 * slug はテーマ・旧カテゴリの名前と重ねない (area-child-pages.test.ts が検査)。
 */
export const AREA_CHILD_PAGES = [
  { slug: 'no1', route: 'area-no1', label: '全国1位' },
  { slug: 'food', route: 'area-food', label: '特産品と食' },
  { slug: 'databook', route: 'area-databook', label: 'データブック' },
] as const;

export type AreaChildPage = (typeof AREA_CHILD_PAGES)[number];
export type AreaChildRoute = AreaChildPage['route'];

export const AREA_CHILD_PAGE_SLUGS: ReadonlySet<string> = new Set(AREA_CHILD_PAGES.map((page) => page.slug));

/** データブックのテンプレートの節 (sectionKey) を、どのページに出すか。1 つの節は 1 つのページだけに出す */
export const AREA_DATABOOK_SECTION_KEYS = {
  profile: ['symbols', 'folktales'],
  food: ['specialties', 'food', 'consumption-items', 'agriculture'],
  databook: [
    'civic-population',
    'civic-economy',
    'civic-living',
    'safety-living',
    'civic-industry',
    'household',
    'education-facility',
    'climate',
    'land-nature',
    'gender',
    'tourism',
    'consumption',
  ],
} as const;
