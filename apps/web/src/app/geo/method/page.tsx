import { hrefFor } from '@stats47/data-configs/content/href';
import { GEO_PUBLISHED_ANALYSES } from '@stats47/data-configs/geo';

import Link from '@/components/atoms/SiteLink';
import { Breadcrumbs, PageHeader, PageShell } from '@/components/layout';
import { PanelGrid } from '@/components/layout/PageShell';
import { SectionHeader } from '@/components/section';
import { SurfaceCard, SurfaceSection } from '@/components/surface';

import { GeoAnalysisTracker, toGeoReaderTerms } from '@/features/geo-analysis';

import { navSurfaceProps } from '@/lib/analytics/events';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '地域分析の方法・限界',
  description:
    '人口メッシュ、地価地点、洪水ポリゴン、駅代表点をどう重ね、何を判定できないのかを分析別に説明します。',
  alternates: { canonical: '/geo/method' },
};

const crossAnalyses = GEO_PUBLISHED_ANALYSES.filter(
  (analysis) => analysis.analysisKind === 'spatial-cross',
);

export default function GeoMethodPage() {
  return (
    <PageShell>
      <GeoAnalysisTracker
        analysisId="m1-geo-method"
        analysisSlug="method"
        geography="prefecture"
        dataVersion="2020-2050"
      />
      <Breadcrumbs
        items={[
          { label: 'ホーム', href: '/' },
          { label: '地域分析', href: '/geo' },
          { label: '方法・限界' },
        ]}
      />
      <PageHeader
        title="地図の答えと、答えられないことを分ける"
        description="地点がメッシュに入るか、メッシュの中心が浸水区域に入るか、駅まで直線800m以内か。分析ごとの判定方法と、その近似が結果に与える影響を説明します。"
      />

      <SectionHeader
        title="今回使う3つの空間処理"
        description="同じ地図に見えても、問いごとに演算と近似条件が違います。"
      />
      <PanelGrid className="md:grid-cols-3" {...navSurfaceProps('geo_analysis_list')}>
        {crossAnalyses.map((analysis) => (
          <SurfaceCard key={analysis.slug} className="p-5">
            <p className="text-xs font-semibold text-primary">
              {analysis.sourceLayers.map((layer) => layer.geometry).join(' × ')}
            </p>
            <h3 className="mt-2 font-bold">{analysis.title}</h3>
            <ol className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
              {analysis.spatialOperations.map((operation, index) => (
                <li key={operation}>
                  {index + 1}. {toGeoReaderTerms(operation)}
                </li>
              ))}
            </ol>
            <Link
              className="mt-4 inline-block text-sm font-medium text-primary underline"
              href={hrefFor('geo', { analysisSlug: analysis.slug })}
            >
              結果・出典・データ品質を見る →
            </Link>
          </SurfaceCard>
        ))}
      </PanelGrid>

      <SurfaceSection className="mt-6">
        <SectionHeader title="この分析だけでは判断できないこと" hideRule />
        <div className="mt-3 grid gap-5 md:grid-cols-3">
          {crossAnalyses.map((analysis) => (
            <div key={analysis.slug}>
              <h3 className="text-sm font-bold">{analysis.title}</h3>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
                {analysis.caveats.map((caveat) => (
                  <li key={caveat}>・{toGeoReaderTerms(caveat)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SurfaceSection>

      <SurfaceSection className="mt-6">
        <SectionHeader title="同じ結果を確かめられるようにしていること" hideRule />
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
          <li>・入力データの名称、版、ライセンス、取得元を保存する</li>
          <li>・空間の判定と集計は、同じ入力なら必ず同じ結果になるプログラムで行い、AIに計算させない</li>
          <li>・47都道府県がそろっているかと値の欠けを検査し、欠けた値を0として扱わない</li>
          <li>・集計結果とSNS画像に、使った入力ファイルの指紋（SHA-256）を記録する</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-5 text-sm">
          <Link className="font-medium text-primary underline" href="/geo/compare">
            1県を4つの問いで比較する
          </Link>
          <Link className="font-medium text-primary underline" href="/geo/data-catalog">
            GISデータカタログを見る
          </Link>
        </div>
      </SurfaceSection>
    </PageShell>
  );
}
