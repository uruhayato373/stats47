import { notFound } from 'next/navigation';

import { findGeoSourcePage } from '@stats47/data-configs/geo';
import { findInfraNetworksForDataset } from '@stats47/gis/infra-history';
import { GIS_DATASETS_BY_ID, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj/catalog';
import { findKsjClassification } from '@stats47/gis/mlit-ksj/classifications';

import { ExternalAnchor } from "@/components/atoms/ExternalAnchor";
import Link from '@/components/atoms/SiteLink';
import { ContentDisclosure } from '@/components/content';
import { Breadcrumbs, PageHeader, PageShell } from '@/components/layout';
import { SurfaceCard } from '@/components/surface';

import {
  datasetJson,
  pointExportFor,
  GeoSourceExplorer,
  GeoSourceNavigation,
  GeoSourceReading,
  loadGeoSourceCatalog,
  loadGeoSourceItem,
} from '@/features/geo-analysis';
import { infraHistoryPath, infraNetworkNoun } from '@/features/infra-history';

import { SITE_ORIGIN } from '@/config/site';

import type { Metadata } from 'next';
type Props = { params: Promise<{ dataId: string }> };
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dataId } = await params;
  const meta = GIS_DATASETS_BY_ID.get(dataId);
  const content = findGeoSourcePage(dataId, meta?.latestVersion);
  return {
    title: meta ? `${meta.name}のGIS地図` : 'GISが見つかりません',
    description: content?.summary,
    alternates: { canonical: `${SITE_ORIGIN}/geo/datasets/${dataId}` },
  };
}
export default async function GeoDatasetPage({ params }: Props) {
  const { dataId } = await params;
  const meta = GIS_DATASETS_BY_ID.get(dataId);
  if (
    !meta ||
    getKsjLicensePolicy(meta.license).sourcePublication !== 'public-r2-eligible'
  )
    notFound();
  const [catalog, item] = await Promise.all([
    loadGeoSourceCatalog(),
    loadGeoSourceItem(dataId),
  ]);
  const content = findGeoSourcePage(dataId, meta.latestVersion);
  const sourcePageHref = meta.sourcePageUrl || item?.sourceUrl;
  const structured = item && content && item.version === content.version ? datasetJson(meta, content, SITE_ORIGIN) : null;
  const held = content?.rollout.delivery==='hold';
  const partial = item?.sourceCount && item.assets.length < item.sourceCount;
  const terms = !content || ['review', 'conditions'].includes(content.rollout.rights)
    ? '原典の年度・地域ごとの利用条件を確認してください'
    : meta.license === 'cc-by-4.0' ? 'CC BY 4.0' : '商用利用可能（個別条件あり）';
  // 同じものの変遷ページ (交通網の変遷)。現況の単体ページから時系列へ移れるようにする
  const historyNetworks = findInfraNetworksForDataset(dataId);
  return (
    <PageShell
      className="py-4 sm:py-5"
      rightRail={
        <GeoSourceNavigation catalog={catalog} currentDataId={dataId} />
      }
    >
      {structured && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structured }} />}
      <Breadcrumbs
        className="mb-2"
        items={[
          { label: 'ホーム', href: '/' },
          { label: '地域分析', href: '/geo' },
          { label: 'GISを探す', href: '/geo/layers' },
          { label: meta.name },
        ]}
      />
      <PageHeader
        className="mb-3"
        title={meta.name}
        description={
          content?.summary ??
          '原典から取得・変換したGISの位置・形状と属性を確認できます。'
        }
        meta={`${dataId}・原典版 ${meta.latestVersion}${item ? `・${item.assets.length}配布ファイル` : ''}`}
      />
      <GeoSourceNavigation catalog={catalog} currentDataId={dataId} mobile />
      {partial && item && (
        <p className="mb-3 text-sm leading-relaxed">
          全{item.sourceCount}ファイルのうち、原典と照合した{item.assets.length}ファイルを表示します。未掲載地域は
          {sourcePageHref ? <ExternalAnchor href={sourcePageHref} className="text-primary underline">国土交通省の原典</ExternalAnchor> : '国土交通省の原典'}
          でご確認ください。
        </p>
      )}
      {held ? (
        <SurfaceCard>
          <p data-geo-held={dataId}>{content.rollout.basis}</p>
          {sourcePageHref && <ExternalAnchor href={sourcePageHref} className="text-primary underline">国土交通省で対象地域の情報を確認する</ExternalAnchor>}
        </SurfaceCard>
      ) : item ? (
        <GeoSourceExplorer
          key={`${item.dataId}/${item.version}`}
          item={item}
          fields={content?.fields}
          pointExport={pointExportFor(meta, content)}
          classification={findKsjClassification(dataId)}
        />
      ) : catalog &&
        !catalog.items.some((source) => source.dataId === dataId) ? (
        <SurfaceCard className="space-y-3">
          <h3 data-page-unavailable="geo-source" className="font-semibold">地図を準備中</h3>
          <p className="text-sm leading-relaxed">
            {meta.name}
            を単体で確認できるページです。現在、原典データを地図で表示できる形式に整えています。準備ができ次第、このページから閲覧できます。
          </p>
          <Link
            href="/geo/layers"
            className="inline-flex min-h-11 items-center text-sm text-primary underline"
          >
            地図のあるGISを探す
          </Link>
        </SurfaceCard>
      ) : (
        <SurfaceCard>
          <p role="alert" data-page-unavailable="geo-source">
            このデータの地図ファイルを確認できませんでした。再読み込みしてください。
          </p>
        </SurfaceCard>
      )}
      {content && <GeoSourceReading content={content} />}
      {historyNetworks.length > 0 && (
        <SurfaceCard className="mt-3 space-y-2">
          <h3 className="font-semibold">時系列で見る</h3>
          {historyNetworks.map((network) => (
            <p key={network.key} className="text-sm leading-relaxed">
              <Link href={infraHistoryPath(network.key)} className="text-primary underline">
                {infraNetworkNoun(network)}の変遷（{network.years.first}〜{network.years.last}年）
              </Link>
              ：年を動かして、{network.label}がどこで増え、どこで消えたかを全国・地方・都道府県の地図で確かめられます。
            </p>
          ))}
        </SurfaceCard>
      )}
      <ContentDisclosure
        title="出典・利用条件"
        description={`国土交通省「国土数値情報」・${terms}`}
        className="mt-3"
        contentClassName="space-y-2"
      >
        <p className="text-sm">
          国土交通省「国土数値情報」{meta.name}
          。stats47が表示用に座標・形状・属性を変換しています。変換・簡略化後の地物を表示し、原典の全精度を保証するものではありません。
        </p>
        <p className="text-sm">
          {terms}。{content?.rollout.reviewedAt && `利用条件の確認日 ${content.rollout.reviewedAt}。`}
          {!held && content?.rollout.basis}
          {meta.license==='commercial-ok' && ' 位置や時点に誤差があります。再利用時には出典・加工者と適用限界、権利の所在を次の利用者に伝えてください。'}
        </p>
        <ExternalAnchor href={meta.license==='commercial-ok'?'https://nlftp.mlit.go.jp/ksj/other/agreement_02.html':'https://nlftp.mlit.go.jp/ksj/other/agreement.html'} className="mr-3 text-sm text-primary underline">
          国土数値情報の利用規約
        </ExternalAnchor>
        {sourcePageHref && (
          <ExternalAnchor
            href={sourcePageHref}
            className="inline-flex min-h-11 items-center text-sm text-primary underline"
          >
            原典・属性項目・利用条件を確認する
          </ExternalAnchor>
        )}
        {content?.additionalSources?.map((source) => (
          <ExternalAnchor
            key={source.url}
            href={source.url}
            className="flex min-h-11 items-center text-sm text-primary underline"
          >
            {source.label}
          </ExternalAnchor>
        ))}
        <p className="text-xs text-muted-foreground">
          一覧検証日：{catalog?.generatedAt.slice(0, 10) ?? '不明'}
        </p>
        <Link
          href="/geo/layers"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          ほかのGISを探す
        </Link>
      </ContentDisclosure>
    </PageShell>
  );
}
