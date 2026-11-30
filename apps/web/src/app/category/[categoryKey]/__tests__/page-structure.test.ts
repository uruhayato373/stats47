// @vitest-environment node
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { listCategories } from '@stats47/data-configs/categories';
import { describe, expect, it } from 'vitest';

import { CATEGORY_BLOG_TAG_KEYS } from '@/config/category-blog-tag-keys';

const PAGE = readFileSync(
  path.resolve(process.cwd(), 'src/app/category/[categoryKey]/page.tsx'),
  'utf8'
);

describe('category page featured ranking cards', () => {
  it('homeと同じカードmodel resolver・carousel・共通componentを使う', () => {
    const featuredSection =
      PAGE.match(
        /\{\/\* 注目ランキング \*\/\}([\s\S]*?)\{\/\* 全件テーブル \*\/\}/
      )?.[1] ?? '';

    expect(PAGE).toContain('buildFeaturedRankingCardModel({');
    expect(featuredSection).toContain('<FeaturedRankingCard');
    expect(featuredSection).toContain('model={item.model}');
    expect(featuredSection).toContain('<HorizontalCardCarousel');
    expect(featuredSection).not.toContain('fitHeight');
    expect(featuredSection).not.toContain('topAreaName=');
    expect(featuredSection).not.toContain('tileMapSvg=');
  });

  it('サイドバーと重複するカテゴリ一覧を置かず、出典調査と広告を右レールへ渡す', () => {
    expect(PAGE).not.toContain('leftRail');
    expect(PAGE).not.toContain('RailCategoryList');
    expect(PAGE).not.toContain('trackingSurface="category_sidebar"');
    // 右レールの列の高さまで伸ばす指定 (rail:h-full) とその説明のコメントを許す (2026-11-13。追従する広告のため)
    expect(PAGE).toMatch(/const rightRail = \(\s*(?:\/\/[^\n]*\n\s*)?<RailStack[\s>]/);
    expect(PAGE).toContain('<PageShell rightRail={rightRail}');
    const rightRailBlock =
      PAGE.match(/const rightRail = \(([\s\S]*?)<\/RailStack>/)?.[1] ?? '';
    expect(rightRailBlock).toContain('<SurveyCard');
    expect(rightRailBlock).toContain('surface="category_survey"');
    expect(rightRailBlock).toContain('<RailAdSlot slot={RAIL_RECT} />');
    expect(PAGE).not.toContain('lg:grid-cols-[264px_minmax(0,1fr)]');
    expect(PAGE).not.toContain('<PortalCategoryGrid');
    expect(PAGE).not.toContain('<aside');
    expect(PAGE).toContain('listArticlesByTagKey(blogTagKey, 8)');
    expect(PAGE).toContain('surface="category_blog"');
    expect(PAGE).toContain('title={`${category.categoryName}の新着ブログ`}');
    expect(PAGE).not.toContain('<HeroBanner');
    expect(PAGE).not.toContain('<RightRailWidgets');
    expect(PAGE).toContain('<PrefectureNavigator');
    expect(PAGE).toContain('surface="category"');
    expect(PAGE).not.toContain('REGIONS.map');
    expect(PAGE).not.toContain('prefMap');
  });

  it('名前の一覧は表の先頭 1 ページに出ない分だけ (表と同じリンクを重ねない・duplicate_link_ratio)', () => {
    expect(PAGE).toContain('allItems.slice(CATEGORY_RANKING_TABLE_PAGE_SIZE)');
    expect(PAGE).toContain('unlistedItems.length > 0');
    expect(PAGE).not.toMatch(/allItems\.map\(\(item\) => \(\s*<RailNavRow/);
  });

  it('パンくずと簡潔な見出しをメイン領域に置く', () => {
    expect(PAGE).toContain('<Breadcrumbs');
    expect(PAGE).toContain('<PageHeader');
    // 見出しは題名だけ。「〜を比較できます」のような案内文を置かない (2026-11-26 オーナー決定)
    expect(PAGE).not.toContain('地図やグラフで比較できます');
    expect(PAGE).not.toContain('eyebrow="カテゴリ"');
    expect(PAGE).not.toContain(
      'stats={`全${rankingItems.length}件のランキング`}'
    );
  });

  it('全カテゴリに関連記事タグを明示する', () => {
    const mappedCategoryKeys = Object.keys(CATEGORY_BLOG_TAG_KEYS).sort();
    const categoryKeys = listCategories()
      .map((category) => category.categoryKey)
      .sort();

    expect(mappedCategoryKeys).toEqual(categoryKeys);
  });

  it('本文の余白は main の p-4 だけに任せ、見出しの操作は共通部品で描く', () => {
    // パンくずと h1 は PageShell の header に渡し、右レールより上に全幅で置く
    expect(PAGE).toContain('<PageShell rightRail={rightRail} header={header}>');
    expect(PAGE).not.toMatch(/<PageShell[^>]*className=/);
    expect(PAGE).not.toMatch(/(もっと見る|すべての記事) →/);
    expect(PAGE).toContain('<SectionIndexLink');
    // 矢印は節のカード見出し (HorizontalCardCarouselFrame) の右端が描く
    expect(PAGE.match(/<HorizontalCardCarouselFrame\b/g)).toHaveLength(2);
  });

  it('全件readから派生値と地図を作り、1位batchを重複取得しない', () => {
    expect(PAGE).toContain('values: valuesResult.data');
    expect(PAGE).not.toContain('readTopRankingValuesBatchFromR2');
  });

  it('独立した情報セクションの見出しに連番を表示しない', () => {
    // 節はカードの見出し (SectionCard / HorizontalCardCarouselFrame の title) に置く
    const sectionHeadings = Array.from(
      PAGE.matchAll(/<(?:SectionCard|HorizontalCardCarouselFrame)\b([\s\S]*?)>/g),
      (match) => match[1]
    );

    expect(sectionHeadings.length).toBeGreaterThan(0);
    expect(PAGE).not.toContain('<SectionHeader');
    expect(sectionHeadings.every((props) => !/\bnumber=/.test(props))).toBe(
      true
    );
  });

  it('節のカードを線の格子で接ぎ (PageSections)、広告はカードの格子の外に置く', () => {
    expect(PAGE).toContain('<PageSections>');
    const grids = Array.from(PAGE.matchAll(/<PageSections\b[\s\S]*?<\/PageSections>/g), (m) => m[0]);
    expect(grids.length).toBeGreaterThan(0);
    for (const grid of grids) {
      expect(grid).not.toContain('AdSlot');
      expect(grid).not.toContain('<NativeAffiliateRow');
    }
  });
});
