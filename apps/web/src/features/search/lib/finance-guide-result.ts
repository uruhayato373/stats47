import { financeGuideHref } from '@/config/local-finance-guide';

import guide from '../../../../../../data/themes/local-finance-guide.json';

/** 講座はランキングや記事の件数に含めず、用語に一致したときだけ別枠で案内する。 */
export function financeGuideResult(query: string) {
  const word = query.normalize('NFKC').replace(/\s+/g, '');
  if (['地方財政', '地方財政講座', '自治体財政', 'ちほうざいせい'].includes(word)) {
    return { href: financeGuideHref(), title: '地方財政講座でまちの決算を読む' };
  }
  const entry = guide.terms.find(({ term, reading }) => term === word || reading === word);
  if (!entry) return null;
  return {
    href: financeGuideHref(entry.lesson),
    title: `地方財政講座の第${entry.lesson}講で「${entry.term}」を学ぶ`,
  };
}
