import 'server-only';
import { findGeoSourcePage } from '@stats47/data-configs/geo';
import { GIS_DATASETS_BY_ID, getKsjLicensePolicy } from '@stats47/gis/mlit-ksj/catalog';
import { logger } from '@stats47/logger/server';
import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import {
  GEO_SOURCE_CATALOG_KEY,
  parseGeoSourceCatalog,
  parseGeoSourceItem,
} from './geo-source-catalog';
import { withReadableGeoSourceLabels } from './geo-source-label';
import { approvedAssets, permitsSourceMap } from './geo-source-publication';

export async function loadGeoSourceCatalog() {
  try {
    const catalog = parseGeoSourceCatalog(
      await fetchFromR2AsJson<unknown>(GEO_SOURCE_CATALOG_KEY)
    );
    if (!catalog) return null;
    return {
      ...catalog,
      items: catalog.items.flatMap((item) => {
        const meta = GIS_DATASETS_BY_ID.get(item.dataId);
        const page=findGeoSourcePage(item.dataId,item.version);
        if (!meta || !page || !permitsSourceMap(meta,page)) return [];
        const files=page.rollout.repairs?.flatMap(a=>a.files);
        return [{...item,assetCount:files?.length??item.assetCount}];
      }),
    };
  } catch (error) {
    logger.error({ error, key: GEO_SOURCE_CATALOG_KEY }, 'GISデータ一覧を読めませんでした');
    return null;
  }
}

export async function loadGeoSourceItem(dataId: string) {
  const meta = GIS_DATASETS_BY_ID.get(dataId);
  if (
    !meta ||
    getKsjLicensePolicy(meta.license).sourcePublication !== 'public-r2-eligible'
  )
    return null;
  try {
    const item = parseGeoSourceItem(
      await fetchFromR2AsJson<unknown>(`app/geo/datasets/${dataId}/item.json`)
    );
    return item?.dataId === dataId && item.version === meta.latestVersion
      ? approvedAssets(withReadableGeoSourceLabels(item), meta, findGeoSourcePage(dataId,item.version))
      : null;
  } catch (error) {
    logger.error({ error, dataId }, 'GISデータの項目を読めませんでした');
    return null;
  }
}
