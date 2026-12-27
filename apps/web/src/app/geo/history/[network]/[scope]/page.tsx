import { notFound } from 'next/navigation';

import { findInfraNetwork, isInfraNetworkPublishable } from '@stats47/gis/infra-history';

import {
  InfraHistoryPage,
  buildInfraHistoryDescription,
  infraHistoryPath,
  infraNetworkNoun,
  loadAirportNearest,
  loadInfraHistoryEvidence,
  loadInfraHistorySummary,
  loadStationOutlook,
  resolveInfraScope,
  seriesForScope,
} from '@/features/infra-history';

import type { Metadata } from 'next';

// R2 の summary を実行時に読む。build 時は R2 を読めないので静的化しない (nextjs-ssg-preservation.md)
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ network: string; scope: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { network: networkKey, scope: scopeSlug } = await params;
  const network = findInfraNetwork(networkKey);
  const scope = network ? resolveInfraScope(network.key, scopeSlug) : null;
  if (!network || !scope) return { title: 'ページが見つかりません' };
  const [summary, nearest] = await Promise.all([
    loadInfraHistorySummary(network.key),
    loadAirportNearest(network.key, scopeSlug),
  ]);
  return {
    title: `${scope.name}の${infraNetworkNoun(network)}の変遷`,
    description: buildInfraHistoryDescription(network, scope, summary ? seriesForScope(summary, scope) : null, nearest),
    alternates: { canonical: infraHistoryPath(network.key, scope.slug) },
    // 非商用原典の公開承認が出るまで検索に出さない (台帳 publication と了承の範囲。isInfraNetworkPublishable)
    ...(isInfraNetworkPublishable(network) ? {} : { robots: 'noindex, follow' }),
  };
}

export default async function InfraHistoryScopePage({ params }: Props) {
  const { network: networkKey, scope: scopeSlug } = await params;
  const network = findInfraNetwork(networkKey);
  const scope = network ? resolveInfraScope(network.key, scopeSlug) : null;
  if (!network || !scope) notFound();
  const [summary, evidence, nearest, stations] = await Promise.all([
    loadInfraHistorySummary(network.key),
    loadInfraHistoryEvidence(network.key),
    loadAirportNearest(network.key, scopeSlug),
    loadStationOutlook(network.key, scopeSlug),
  ]);
  return <InfraHistoryPage network={network} scope={scope} summary={summary} evidence={evidence} nearest={nearest} stations={stations} />;
}
