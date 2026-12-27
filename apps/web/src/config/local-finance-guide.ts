/** 講座は1ページ。団体や講によって別の検索対象にはしない。 */
export const FINANCE_GUIDE_PATH = '/themes/local-finance/guide';

export function financeGuideHref(lesson?: number, pref?: string | null): string {
  return FINANCE_GUIDE_PATH + (pref ? `?pref=${pref}` : '') + (lesson ? `#lesson-${lesson}` : '');
}
