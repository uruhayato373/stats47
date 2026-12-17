import { ChartPanel } from '@stats47/components';
import { GEO_ANALYSES } from '@stats47/data-configs/geo';


import { loadGeoAnalysisBundle } from '../lib/load-geo-analysis-snapshot';

import { ThemeGeoSnowDesignationClientLazy } from './ThemeGeoSnowDesignationClientLazy';
export async function ThemeGeoSnowDesignationSection() {
  const slug = 'population-snow-designation';
  const spec = GEO_ANALYSES.find((s) => s.slug === slug),
    bundle = await loadGeoAnalysisBundle(slug);
  return spec && bundle ? (
    <ThemeGeoSnowDesignationClientLazy
      analysisId={spec.id}
      snapshot={bundle.snapshot}
      manifest={bundle.manifest}
    />
  ) : (
    <ChartPanel title="豪雪指定区域と人口">
      <p role="status" className="text-sm text-muted-foreground">
        現在、検証済みの豪雪指定区域と人口のデータを取得できません。
      </p>
    </ChartPanel>
  );
}
