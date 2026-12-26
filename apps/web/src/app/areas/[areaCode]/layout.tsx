import type { ReactNode } from 'react';

import { RememberViewedPrefecture } from '@/features/theme-dashboard/region-memory';

/** 県の下のページ (県・県×テーマ・市区町村) を開いた県を覚える。ランキングのページがこの県を強調する */
export default async function AreaCodeLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ areaCode: string }>;
}) {
  const { areaCode } = await params;
  return (
    <>
      <RememberViewedPrefecture areaCode={areaCode} />
      {children}
    </>
  );
}
