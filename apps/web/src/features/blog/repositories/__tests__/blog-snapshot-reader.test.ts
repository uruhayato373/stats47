// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * `/blog` 一覧の snapshot 読み込み回数と pagination 判定を固定する。
 *
 * 個別 reader を並べると同一リクエスト内で full snapshot を 3 回取得していた
 * (記事 + meta + 次ページ判定)。module cache は re-push 直後の stale を招くため
 * 追加せず、1 回 load して必要なものを全部返す形にしている。
 */

const loadSnapshot = vi.fn();

vi.mock('server-only', () => ({}));
// 仮の slug を使うので、開ける記事の判定は「not-deployed 以外は開ける」に置き換える
vi.mock('../../../../config/known-published-blog-slugs', () => ({
  KNOWN_PUBLISHED_BLOG_SLUGS: { has: (slug: string) => slug !== 'not-deployed' },
}));
vi.mock('@stats47/r2-storage/server', () => ({
  createSnapshotReader: () => loadSnapshot,
}));
// 「よく読まれている記事」の順は 2026-11-12 から GA4 で週次に変わる (data/blog/popular-articles.json)。テストでは固定する
vi.mock('../../config/popular-articles', () => ({
  POPULAR_BLOG_ARTICLE_SLUGS: [
    'local-government-debt-burden',
    'livable-prefecture-composite-ranking',
    'childcare-friendly-prefecture-ranking',
  ],
}));

function article(
  slug: string,
  publishedAt: string,
  published = true,
  surveyIds?: string[]
) {
  return {
    slug,
    title: `${slug} のタイトル`,
    seoTitle: null,
    description: null,
    filePath: `blog/${slug}.md`,
    published,
    publishedAt,
    format: 'md',
    hasCharts: false,
    ogImageType: null,
    proofreadAt: null,
    createdAt: publishedAt,
    updatedAt: publishedAt,
    tags: [{ tagKey: 'population' }],
    ...(surveyIds ? { surveyIds } : {}),
  };
}

/** 公開 5 件 (新しい順に a5..a1) + 未公開 1 件 */
const SNAPSHOT = {
  generatedAt: '2026-07-29T00:00:00.000Z',
  tagMeta: [{ tagKey: 'population', articleCount: 5 }],
  articles: [
    article('a1', '2026-01-01'),
    article('a2', '2026-02-01'),
    article('draft', '2026-06-01', false),
    article('a3', '2026-03-01'),
    article('a4', '2026-04-01'),
    article('a5', '2026-05-01'),
  ],
};

async function importReader() {
  return import('../blog-snapshot-reader');
}

beforeEach(() => {
  vi.resetModules();
  loadSnapshot.mockReset();
  loadSnapshot.mockResolvedValue(SNAPSHOT);
});

describe('readBlogIndexPageFromR2', () => {
  it('限定保守は承認した終了記事だけ除き、他の終了記事と公開記事を変更しない', async () => {
    const { excludeGoneBlogArticles } =
      await import('../../utils/exclude-gone-blog-articles');
    const target = 'dam-count-prefecture-gap';
    const unrelated = 'job-salary-39-comparison';
    const snapshot = {
      ...SNAPSHOT,
      tagMeta: [{ tagKey: 'population', articleCount: 7 }],
      articles: [
        ...SNAPSHOT.articles,
        article(target, '2026-09-06'),
        article(unrelated, '2026-09-06'),
      ],
      surveyArticleIndex: { 'mlit-ksj': [target, unrelated, 'a1'] },
    };
    const result = excludeGoneBlogArticles(snapshot, new Set([target, 'a1']));
    expect(result.articles).toEqual(
      snapshot.articles.filter((row) => row.slug !== target)
    );
    expect(result.tagMeta).toEqual([{ tagKey: 'population', articleCount: 6 }]);
    expect(result.surveyArticleIndex).toEqual({
      'mlit-ksj': [unrelated, 'a1'],
    });
    expect(snapshot.articles).toHaveLength(8);
    expect(excludeGoneBlogArticles(result, new Set([target]))).toBe(result);
  });

  it.each([
    'airport-count-vs-wind-power-plant-count-facility',
    'dam-count-prefecture-gap',
    'dam-count-vs-road-expressway-length',
  ])(
    '旧索引の終了記事 %s を一覧・タグ・調査・詳細の全導線から除く',
    async (slug) => {
      loadSnapshot.mockResolvedValue({
        ...SNAPSHOT,
        articles: [
          ...SNAPSHOT.articles,
          article(slug, '2026-09-06', true, ['mlit-ksj']),
        ],
        tagMeta: [{ tagKey: 'population', articleCount: 6 }],
        surveyArticleIndex: { 'mlit-ksj': [slug] },
      });
      const reader = await importReader();
      expect(
        (await reader.readBlogIndexPageFromR2(10, 0)).articles.map(
          (a) => a.slug
        )
      ).not.toContain(slug);
      expect(
        (await reader.readArticlesByTagKeyFromR2('population')).map(
          (a) => a.slug
        )
      ).not.toContain(slug);
      expect(
        await reader.readArticleSummariesBySurveyIdFromR2('mlit-ksj')
      ).toEqual([]);
      expect(await reader.readArticleBySlugFromR2(slug)).toBeNull();
      expect(await reader.readArticleTitlesBySlugsFromR2([slug, 'a1'])).toEqual(
        { a1: 'a1 のタイトル' }
      );
      expect(await reader.readAllTagsWithCountFromR2()).toEqual([
        { tag: '人口', tagKey: '人口', count: 5 },
      ]);
    }
  );

  it('1 リクエストにつき snapshot を 1 回だけ読む', async () => {
    const { readBlogIndexPageFromR2 } = await importReader();

    await readBlogIndexPageFromR2(2, 0);

    expect(loadSnapshot).toHaveBeenCalledTimes(1);
  });

  it('未公開を除き公開日の新しい順に返す', async () => {
    const { readBlogIndexPageFromR2 } = await importReader();

    const { articles } = await readBlogIndexPageFromR2(10, 0);

    expect(articles.map((a) => a.slug)).toEqual(['a5', 'a4', 'a3', 'a2', 'a1']);
  });

  it('総ページ数は公開記事の件数から出し、記事が無くても 1 を返す', async () => {
    const { readBlogIndexPageFromR2 } = await importReader();

    // fixture の公開記事は 5 件。
    expect((await readBlogIndexPageFromR2(2, 0)).totalPages).toBe(3);
    expect((await readBlogIndexPageFromR2(5, 0)).totalPages).toBe(1);
    expect((await readBlogIndexPageFromR2(10, 40)).totalPages).toBe(1);
  });

  it('個別 reader と同じ記事列を返す', async () => {
    const { readBlogIndexPageFromR2, readLatestArticlesFromR2 } =
      await importReader();

    const aggregate = await readBlogIndexPageFromR2(2, 2);
    const individual = await readLatestArticlesFromR2(2, 2);

    expect(aggregate.articles).toEqual(individual);
  });

  it('人気記事は計測順を優先し、欠落分を新着で3件まで補完する', async () => {
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [
        ...SNAPSHOT.articles,
        article('livable-prefecture-composite-ranking', '2025-01-01'),
        article('local-government-debt-burden', '2025-02-01'),
      ],
    });
    const { readBlogIndexPageFromR2 } = await importReader();

    const { popularArticles } = await readBlogIndexPageFromR2(2, 0);

    expect(popularArticles.map((article) => article.slug)).toEqual([
      'local-government-debt-burden',
      'livable-prefecture-composite-ranking',
      'a5',
    ]);
  });

  it('記事ページの右レールの人気記事は、閲覧数の順のまま表示中の記事と非公開の記事を除いて件数まで返す', async () => {
    const withPopular = (debtPublished: boolean) => ({
      ...SNAPSHOT,
      articles: [
        ...SNAPSHOT.articles,
        article('local-government-debt-burden', '2025-02-01', debtPublished),
        article('livable-prefecture-composite-ranking', '2025-01-01'),
        article('childcare-friendly-prefecture-ranking', '2025-03-01'),
      ],
    });
    const { readPopularArticlesFromR2 } = await importReader();

    // 1 位は非公開・3 位は表示中の記事なので、2 位だけが残る
    loadSnapshot.mockResolvedValueOnce(withPopular(false));
    const popular = await readPopularArticlesFromR2('childcare-friendly-prefecture-ranking', 5);
    expect(popular).toEqual([
      { slug: 'livable-prefecture-composite-ranking', title: 'livable-prefecture-composite-ranking のタイトル' },
    ]);

    // 件数で切る (順は閲覧数の順のまま)
    loadSnapshot.mockResolvedValueOnce(withPopular(true));
    expect((await readPopularArticlesFromR2('a1', 2)).map((a) => a.slug)).toEqual([
      'local-government-debt-burden',
      'livable-prefecture-composite-ranking',
    ]);
  });

  it('右レールの人気記事の題は単位を半角へそろえて返す (ページの % と ％ の混在を作らない)', async () => {
    const { readPopularArticlesFromR2 } = await importReader();
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [{ ...article('local-government-debt-burden', '2025-02-01'), title: '舗装率100％の県が4つ' }],
    });
    const [first] = await readPopularArticlesFromR2('a1', 1);
    expect(first.title).toBe('舗装率100%の県が4つ');
  });

  it('先頭・途中・最終ページで hasNextPage を正しく判定する', async () => {
    const { readBlogIndexPageFromR2 } = await importReader();

    const first = await readBlogIndexPageFromR2(2, 0);
    const middle = await readBlogIndexPageFromR2(2, 2);
    const last = await readBlogIndexPageFromR2(2, 4);

    expect(first.articles.map((a) => a.slug)).toEqual(['a5', 'a4']);
    expect(first.hasNextPage).toBe(true);
    expect(middle.articles.map((a) => a.slug)).toEqual(['a3', 'a2']);
    expect(middle.hasNextPage).toBe(true);
    expect(last.articles.map((a) => a.slug)).toEqual(['a1']);
    expect(last.hasNextPage).toBe(false);
  });

  it('ちょうど割り切れる最終ページでは次ページなしとする', async () => {
    const { readBlogIndexPageFromR2 } = await importReader();

    const page = await readBlogIndexPageFromR2(5, 0);

    expect(page.articles).toHaveLength(5);
    expect(page.hasNextPage).toBe(false);
  });

  it('meta は記事と同じ snapshot 由来', async () => {
    const { readBlogIndexPageFromR2, readBlogSnapshotMetaFromR2 } =
      await importReader();

    const { meta } = await readBlogIndexPageFromR2(2, 0);

    expect(meta).toEqual(await readBlogSnapshotMetaFromR2());
    expect(meta.generatedAt).toBe(SNAPSHOT.generatedAt);
  });

  it('読み込み失敗は throw し、page 側の fallback に委ねる', async () => {
    const { readBlogIndexPageFromR2 } = await importReader();
    loadSnapshot.mockRejectedValueOnce(new Error('R2 unavailable'));

    await expect(readBlogIndexPageFromR2(2, 0)).rejects.toThrow(
      'R2 unavailable'
    );
  });
});

describe('tag identity and canonical navigation', () => {
  it('旧タグ別名・現在のキー・不変IDで同じ記事を返し、別名の二重カウントを防ぐ', async () => {
    loadSnapshot.mockResolvedValue({
      ...SNAPSHOT,
      articles: [{ ...article('same', '2026-01-01'), tags: [{ tagKey: 'population' }, { tagKey: '人口' }] }],
    });
    const reader = await importReader();
    for (const value of ['population', '人口', 'tag:population']) {
      expect((await reader.readArticlesByTagKeyFromR2(value)).map(row => row.slug)).toEqual(['same']);
    }
    expect(await reader.readAllTagsWithCountFromR2()).toEqual([{ tag: '人口', tagKey: '人口', count: 1 }]);
    expect(await reader.readTagKeysForArticleFromR2('same')).toEqual([{ tagKey: '人口' }]);
  });

  it('旧索引に残る転送元・下書き・終了記事を回遊へ復活させない', async () => {
    loadSnapshot.mockResolvedValue({
      ...SNAPSHOT,
      articles: [article('aging-society-ranking', '2026-01-01'), article('dam-count-prefecture-gap', '2026-01-01'), article('draft', '2026-01-01', false), article('live', '2026-01-01')],
    });
    const reader = await importReader();
    expect((await reader.readNavigationArticlesFromR2()).map(row => row.slug)).toEqual(['live']);
  });
});

describe('readArticleSummariesBySurveyIdFromR2', () => {
  it('公開記事だけを surveyId で逆引きし、新しい順と limit を守る', async () => {
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [
        article('old', '2026-01-01', true, ['kakei-chousa']),
        article('new', '2026-05-01', true, ['kakei-chousa']),
        article('other', '2026-06-01', true, ['school-basic-survey']),
        article('draft', '2026-07-01', false, ['kakei-chousa']),
      ],
    });
    const { readArticleSummariesBySurveyIdFromR2 } = await importReader();

    const articles = await readArticleSummariesBySurveyIdFromR2(
      'kakei-chousa',
      1
    );

    expect(articles.map((article) => article.slug)).toEqual(['new']);
  });

  it('編集で選んだ公開記事を与えた順に先頭へ置き、未公開の指定は無視する', async () => {
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [
        article('newest', '2026-09-01', true, ['kakei-chousa']),
        article('pick-b', '2026-01-01', true, ['kakei-chousa']),
        article('pick-a', '2026-02-01', true),
        article('pick-draft', '2026-03-01', false, ['kakei-chousa']),
      ],
    });
    const { readArticleSummariesBySurveyIdFromR2 } = await importReader();

    const articles = await readArticleSummariesBySurveyIdFromR2('kakei-chousa', 6, [
      'pick-a',
      'pick-draft',
      'pick-b',
    ]);

    expect(articles.map((article) => article.slug)).toEqual(['pick-a', 'pick-b', 'newest']);
  });

  it('旧 snapshot の surveyIds 欠落を安全に空配列として扱う', async () => {
    const { readArticleSummariesBySurveyIdFromR2 } = await importReader();

    await expect(
      readArticleSummariesBySurveyIdFromR2('kakei-chousa')
    ).resolves.toEqual([]);
  });

  it('v2 snapshot は逆引き索引を優先し、記事行の再走査契約に依存しない', async () => {
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      schemaVersion: 2,
      articles: [article('indexed', '2026-08-01', true)],
      surveyArticleIndex: { 'city-planning-survey': ['indexed'] },
    });
    const { readArticleSummariesBySurveyIdFromR2 } = await importReader();

    await expect(
      readArticleSummariesBySurveyIdFromR2('city-planning-survey')
    ).resolves.toEqual([
      { slug: 'indexed', title: 'indexed のタイトル', description: null },
    ]);
  });
});

describe('readMetricPairArticlesFromR2', () => {
  it('相手指標つきで公開記事だけを新しい順に返す', async () => {
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [
        article('old', '2026-01-01'),
        article('new', '2026-05-01'),
        article('draft', '2026-07-01', false),
      ],
      metricPairArticleIndex: {
        income: { savings: ['old', 'draft'], rent: ['new', 'missing'] },
      },
    });
    const { readMetricPairArticlesFromR2 } = await importReader();

    await expect(readMetricPairArticlesFromR2('income')).resolves.toEqual([
      { pairKey: 'rent', slug: 'new', title: 'new のタイトル', description: null },
      { pairKey: 'savings', slug: 'old', title: 'old のタイトル', description: null },
    ]);
  });

  it('索引を持たない旧 snapshot では空配列を返す', async () => {
    const { readMetricPairArticlesFromR2 } = await importReader();

    await expect(readMetricPairArticlesFromR2('income')).resolves.toEqual([]);
  });

  it('終了記事は索引に残っていても返さない', async () => {
    const gone = 'dam-count-vs-road-expressway-length';
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [...SNAPSHOT.articles, article(gone, '2026-09-06')],
      metricPairArticleIndex: { 'dam-count': { 'road-expressway-length': [gone] } },
    });
    const { readMetricPairArticlesFromR2 } = await importReader();

    await expect(readMetricPairArticlesFromR2('dam-count')).resolves.toEqual([]);
  });
});

describe('readArticleSummariesByTagKeyFromR2', () => {
  // タグの記事一覧は「公開日の新しい順」と画面に出し、各カードに公開日を出す (HUB-LIST-FINDABILITY-01)。
  // 並び順の基準を画面で確かめられるよう、並べた基準の値 (publishedAt) を一覧へ渡す
  it('公開日の新しい順に並べ、各記事の公開日を返す', async () => {
    const { readArticleSummariesByTagKeyFromR2 } = await importReader();

    const articles = await readArticleSummariesByTagKeyFromR2('population', 3);

    expect(articles).toEqual([
      { slug: 'a5', title: 'a5 のタイトル', description: null, publishedAt: '2026-05-01' },
      { slug: 'a4', title: 'a4 のタイトル', description: null, publishedAt: '2026-04-01' },
      { slug: 'a3', title: 'a3 のタイトル', description: null, publishedAt: '2026-03-01' },
    ]);
  });
});

describe('readArticleSummariesByTagKeysFromR2', () => {
  it('複数タグを1回のsnapshot取得で集約し、タグ順・重複除去・上限を守る', async () => {
    loadSnapshot.mockResolvedValueOnce({
      ...SNAPSHOT,
      articles: [
        {
          ...article('both', '2026-05-01'),
          tags: [{ tagKey: 'population' }, { tagKey: 'economy' }],
        },
        { ...article('economy', '2026-04-01'), tags: [{ tagKey: 'economy' }] },
        article('population', '2026-03-01'),
      ],
    });
    const { readArticleSummariesByTagKeysFromR2 } = await importReader();

    const articles = await readArticleSummariesByTagKeysFromR2(
      ['population', 'economy'],
      3,
      2
    );

    expect(loadSnapshot).toHaveBeenCalledTimes(1);
    expect(articles.map((item) => item.slug)).toEqual([
      'both',
      'population',
      'economy',
    ]);
  });
});

// 2026-12-30: 記事一覧だけ先に新しくなってデプロイが失敗し、/blog の 28 件中 24 件が 410 の記事を指した
describe('この版のサイトが開けない記事', () => {
  it('R2 の一覧に載っていても、一覧・タグ・題の読み取りに出さない', async () => {
    loadSnapshot.mockResolvedValue({
      ...SNAPSHOT,
      articles: [...SNAPSHOT.articles, article('not-deployed', '2026-12-30')],
    });
    const reader = await importReader();

    const index = await reader.readBlogIndexPageFromR2(10, 0);
    expect(index.articles.map((row) => row.slug)).toEqual(['a5', 'a4', 'a3', 'a2', 'a1']);
    expect(index.meta.tagMeta.map((tag) => tag.articleCount)).toEqual([5]);
    expect((await reader.readNavigationArticlesFromR2()).map((row) => row.slug)).not.toContain('not-deployed');
    expect(await reader.readArticleTitlesBySlugsFromR2(['not-deployed'])).toEqual({});
  });
});
