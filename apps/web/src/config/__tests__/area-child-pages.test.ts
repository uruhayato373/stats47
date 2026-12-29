import { AREA_DATABOOK_TEMPLATE } from '@stats47/data-configs';
import { describe, expect, it } from 'vitest';


import { ALL_THEMES } from '@/features/theme-dashboard/config/all-themes';

import { AREA_CHILD_PAGES, AREA_DATABOOK_SECTION_KEYS } from '../area-child-pages';
import { LEGACY_CATEGORY_KEYS_SET } from '../legacy-category-keys';
import { AREA_CATEGORY_TO_THEME } from '../legacy-theme-redirects';

describe('県の子ページ', () => {
  it('slug が /areas/<県>/<テーマ> や旧カテゴリの転送と重ならない (重なると片方のページが出なくなる)', () => {
    const taken = new Set([
      'cities',
      ...ALL_THEMES.map((theme) => theme.themeKey),
      ...LEGACY_CATEGORY_KEYS_SET,
      ...Object.keys(AREA_CATEGORY_TO_THEME),
    ]);
    expect(AREA_CHILD_PAGES.map((page) => page.slug).filter((slug) => taken.has(slug))).toEqual([]);
  });

  it('データブックの全ての節が、ちょうど 1 つのページに入る', () => {
    const assigned = Object.values(AREA_DATABOOK_SECTION_KEYS).flat().sort();
    const template = AREA_DATABOOK_TEMPLATE.sections.map((section) => section.sectionKey).sort();
    expect(assigned).toEqual(template);
  });
});
