
import { GIS_DATASETS } from '@stats47/gis/mlit-ksj/catalog';

import { ExternalAnchor } from "@/components/atoms/ExternalAnchor";
import Link from '@/components/atoms/SiteLink';
import { ContentDisclosure } from '@/components/content';
import { Breadcrumbs, PageHeader, PageShell, PanelGrid } from '@/components/layout';
import { SectionHeader } from '@/components/section';
import { SurfaceCard } from '@/components/surface';

import {
  GeoLayerCards,
  GeoSourceDirectory,
  GeoSourceNavigation,
  loadGeoSourceCatalog,
  findGeoSourceThumbnail,
} from '@/features/geo-analysis';

import type { Metadata } from 'next';

// 一覧 (app/geo/layers/items.json) と下の 3 枚の地図プレビューは R2 を読む。build 環境は R2 を読めず、
// 静的 prerender だと「公開GIS一覧を取得できませんでした」とプレビュー失敗 3 件が焼き込まれ、
// 毎日の deploy で焼き直されるので 24 時間の再生成でも直らなかった (2026-12-21 本番で確認・GEO-LAYERS-CATALOG-01)。
// `/geo` (2026-09-23 に同じ障害) と同じくランタイム描画にする。
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'GISを探す',
  description:
    '土地・自然、区域・防災、施設、交通、統計のGISを一覧から選び、位置・形状・属性を単体の地図で確認できます。',
  alternates: { canonical: '/geo/layers' },
};
export default async function GeoLayersPage() {
  const catalog = await loadGeoSourceCatalog();
  const sources =
    catalog?.items.flatMap((item) => {
      const meta = GIS_DATASETS.find((d) => d.dataId === item.dataId);
      return meta
        ? [
            {
              dataId: meta.dataId,
              name: meta.name,
              category: meta.category,
              geometryType: meta.geometryType,
              latestVersion: item.version,
              sourcePageUrl: item.sourceUrl,
              href: `/geo/datasets/${item.dataId}`,
              assetCount: item.assetCount,
              thumbnailLabel: findGeoSourceThumbnail(item.dataId, item.version)
                ?.label,
            },
          ]
        : [];
    }) ?? [];
  return (
    <PageShell
      className="py-4 sm:py-5"
      rightRail={<GeoSourceNavigation catalog={catalog} />}
    >
      <Breadcrumbs
        className="mb-2"
        items={[
          { label: 'ホーム', href: '/' },
          { label: '地域分析', href: '/geo' },
          { label: 'GISを探す' },
        ]}
      />
      <PageHeader
        title="GISを探す"
        className="mb-4"
      />
      <GeoSourceNavigation catalog={catalog} mobile />
      <PanelGrid as="section" aria-label="公開GIS一覧">
        <ContentDisclosure title="画像の読み方・出典">
          <p className="text-sm leading-relaxed">
            画像はカードに記した範囲の表示例です。全国図・都道府県・地域の拡大図では縮尺が異なり、点の数や面積をカード間で比較できません。配布区画の一部だけを使う場合もあります。空白はデータの不存在や安全を意味しません。
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            青は位置・形状の表示です。標高メッシュは緑から茶へ高くなる5段階（50m未満・50〜200m・200〜500m・500〜1,000m・1,000m以上）。土地利用は森林＝緑、農地＝黄緑、建物用地＝赤茶、水域＝青など、原典の区分で色分けしています。1km土地利用は区画内で面積が最大の区分を表示します。詳しい値・属性はリンク先の単体地図で確認できます。
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            出典：各GISの国土交通省「国土数値情報」（原典・利用条件はリンク先に掲載）。stats47が表示範囲・配色を加工。背景の境界：
            <ExternalAnchor className="underline" href="https://geoshape.ex.nii.ac.jp/">
              NII 日本の行政区画（2023年）
            </ExternalAnchor>
            を加工（
            <ExternalAnchor
              className="underline"
              href="https://creativecommons.org/licenses/by-sa/4.0/"
            >
              CC BY-SA 4.0
            </ExternalAnchor>
            ）。
          </p>
        </ContentDisclosure>
        {catalog ? (
          <GeoSourceDirectory entries={sources} />
        ) : (
          <p role="alert" data-page-unavailable="geo-catalog">
            公開GIS一覧を取得できませんでした。再読み込みしてください。
          </p>
        )}
      </PanelGrid>
      <SectionHeader title="人口との重ね合わせに使う3つの表示" />
      <GeoLayerCards />
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        カードは兵庫県（淡路島を含む）の表示例です。各地図で47都道府県に切り替えられます。原典から抽出・整理した範囲を表示します。境界：国土数値情報をもとに{' '}
        <ExternalAnchor href="https://geoshape.ex.nii.ac.jp/" className="underline">
          NIIが加工
        </ExternalAnchor>
        （2023年、表示用に加工、
        <ExternalAnchor
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          className="underline"
        >
          CC BY-SA 4.0
        </ExternalAnchor>
        ）。
      </p>
      <SurfaceCard className="mt-6">
        <h3 className="font-semibold">洪水浸水想定区域</h3>
        <p className="mt-2 text-sm leading-relaxed">
          洪水浸水想定（A31a・A31b）や内水浸水想定（A51）を、上の一覧から選べます。浸水区域の位置・形状を確かめた後、人口と重なる範囲を分析ページで確認できます。人口メッシュの判定結果は、原典の区域形状とは異なります。
        </p>
        <Link
          href="/geo/population-flood-risk"
          className="mt-3 inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          人口との重ね合わせ・原典を確認する
        </Link>
      </SurfaceCard>
      <ContentDisclosure
        title={`登録カタログ（公開対象外を含む${GIS_DATASETS.length}件）`}
        className="mt-6"
        bordered={false}
      >
        <p className="mb-4 text-sm">
          収録候補を含む登録一覧です。すべてがサイト内で閲覧できるわけではありません。年度・範囲・利用条件は原典の確認が必要です。
        </p>
        <GeoSourceDirectory
          entries={GIS_DATASETS.map(
            ({
              dataId,
              name,
              category,
              geometryType,
              latestVersion,
              sourcePageUrl,
            }) => ({
              dataId,
              name,
              category,
              geometryType,
              latestVersion,
              sourcePageUrl,
            })
          )}
        />
      </ContentDisclosure>
    </PageShell>
  );
}
