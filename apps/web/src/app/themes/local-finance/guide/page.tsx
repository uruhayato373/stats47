import { hrefFor } from '@stats47/data-configs/content/href';

import { ArticleShell, Breadcrumbs, PageHeader } from '@/components/layout';

import { FinanceGuide } from '@/features/local-finance-dashboard/guide';

import { generateOGMetadata } from '@/lib/metadata/og-generator';
import { ogpImageKeys, ogpImageUrl } from '@/lib/metadata/ogp-image';

import { FINANCE_GUIDE_PATH } from '@/config/local-finance-guide';
import { SITE_ORIGIN } from '@/config/site';

import type { Metadata } from 'next';

const title = '地方財政講座｜自分のまちの決算を読む';
const description = '地方交付税の多さはどう比べる？ 黒字でも財政が厳しいのはなぜ？ 全8章24講で、予算と決算の違いから自治体の決算カードの読み方までを学びます。';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: FINANCE_GUIDE_PATH },
  ...generateOGMetadata({
    title, description,
    url: SITE_ORIGIN + FINANCE_GUIDE_PATH,
    imageUrl: ogpImageUrl(ogpImageKeys.theme('local-finance')),
  }),
};

export default function LocalFinanceGuidePage() {
  return (
    <ArticleShell
      breadcrumb={
        <Breadcrumbs items={[
          { label: 'ホーム', href: '/' },
          { label: 'テーマ', href: '/themes' },
          { label: '地方財政', href: hrefFor('theme', { themeSlug: 'local-finance' }) },
          { label: '地方財政講座' },
        ]} />
      }
      header={<PageHeader className="[&_h1]:text-balance" title={title} description={description} />}
    >
      <FinanceGuide />
    </ArticleShell>
  );
}
