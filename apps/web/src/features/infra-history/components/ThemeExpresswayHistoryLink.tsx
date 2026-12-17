import { findInfraNetwork } from '@stats47/gis/infra-history';

import Link from '@/components/atoms/SiteLink';

import { infraHistoryPath } from '../lib/infra-history-scope';

const EXPRESSWAY_NETWORK_KEY = 'expressway';

/**
 * 道路テーマ (/themes/roads) に置く、高速道路網の変遷のページ (/geo/history/expressway) への入口。
 *
 * 2026-11-03 から変遷の地図 (InfraHistoryExplorer) と 47 都道府県の表をそのまま埋め込んでいたが、
 * 節だけで約 3,700px あり、ページの契約の高さ (1280px 幅で 6,500px) を超えたので、
 * 2026-12-12 のオーナー決定でリンクに替えた。地図と表は変遷のページが受け持つ。
 */
export function ThemeExpresswayHistoryLink() {
  const network = findInfraNetwork(EXPRESSWAY_NETWORK_KEY);
  if (!network) return null;

  return (
    <section className="p-4">
      <p className="text-sm text-muted-foreground">
        {network.years.first}年に最初の区間が開通してからの高速道路網の広がりは、年ごとの地図で見られます。
      </p>
      <Link href={infraHistoryPath(network.key)} className="mt-1 inline-block text-sm text-primary underline">
        高速道路網の変遷を地図で見る
      </Link>
    </section>
  );
}
