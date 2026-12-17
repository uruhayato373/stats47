import { hrefFor } from '@stats47/data-configs/content/href';
import { GEO_ANALYSES } from '@stats47/data-configs/geo';

import Link from '@/components/atoms/SiteLink';
import { SectionHeader } from '@/components/section';
import { SurfaceSection } from '@/components/surface';

import { loadGeoAnalysisBundle } from '../lib/load-geo-analysis-snapshot';

import { ThemeGeoStationAccessClientLazy } from './ThemeGeoStationAccessClientLazy';

export async function ThemeGeoStationAccessSection() {
  const slug = 'population-station-access';
  const spec = GEO_ANALYSES.find(
    (analysis) => analysis.slug === slug
  );
  const bundle = await loadGeoAnalysisBundle(slug);
  if (!spec || !bundle) {
    return (
      <SurfaceSection>
        <SectionHeader title="駅800m圏の人口" hideRule />
        <p className="text-sm text-muted-foreground">
          現在、検証済みの駅アクセス分析データを取得できません。
        </p>
        <Link
          className="mt-3 inline-block text-sm text-primary underline"
          href={hrefFor('geo', { analysisSlug: slug })}
        >
          駅アクセスの分析詳細を見る
        </Link>
      </SurfaceSection>
    );
  }
  return (
    <ThemeGeoStationAccessClientLazy
      analysisId={spec.id}
      snapshot={bundle.snapshot}
      manifest={bundle.manifest}
    />
  );
}
