import { createHash } from 'node:crypto';
import { PREFECTURE_AREA_CODES, to2DigitPrefCode } from '@stats47/area';
import { hrefFor } from '@stats47/data-configs/content/href';
import {
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  MUNICIPALITY_PREFECTURE_RANKING_KEYS,
  isMunicipalityPrefectureRankingPage,
} from '@stats47/data-configs/geo-scope';
import { GEO_INDEXABLE_ROUTES } from '@stats47/data-configs/geo';
import { publishedGeoQuestionPaths } from '@stats47/gis/geo-questions';
import {
  GIS_DATASETS,
  getKsjLicensePolicy,
} from '@stats47/gis/mlit-ksj/catalog';
import {
  INFRA_NETWORKS,
  INFRA_REGIONS,
  isInfraNetworkPublishable,
} from '@stats47/gis/infra-history';
import { readCatalogPages } from '../content-types/content-types-io.mjs';

type Page = {
  id: string;
  kind: string;
  key: string;
  title: string;
  href: string;
  published: boolean;
};

// 分析専用の索引。公開台帳に個別の行を持たない動的ページは、サイトマップと同じ公開条件に限定する。
// GA4 の未登録パスをそのまま公開ページとして取り込まない。
export function revenueCatalog(root: string) {
  const pages: Page[] = readCatalogPages(root);
  const known = new Set(pages.map((p) => p.href));
  const extras: Page[] = [];
  function add(href: string, title: string) {
    if (known.has(href)) return;
    known.add(href);
    extras.push({
      id: 'route:' + createHash('sha256').update(href).digest('hex'),
      kind: 'route',
      key: href,
      title,
      href,
      published: true,
    });
  }
  const areas = new Map(
    pages
      .filter((p) => p.kind === 'area' && p.published)
      .map((p) => [p.key, p.title])
  );
  for (const p of pages) {
    if (
      p.kind !== 'municipality-ranking' ||
      !p.published ||
      !KNOWN_MUNICIPALITY_RANKING_KEYS.has(p.key) ||
      !MUNICIPALITY_PREFECTURE_RANKING_KEYS.has(p.key)
    )
      continue;
    for (const prefCode of PREFECTURE_AREA_CODES) {
      if (!isMunicipalityPrefectureRankingPage(p.key, prefCode)) continue;
      const name = areas.get(prefCode);
      if (name)
        add(
          hrefFor('municipality-pref-ranking', { rankingKey: p.key, prefCode }),
          name + '内の' + p.title
        );
    }
  }
  for (const href of [...GEO_INDEXABLE_ROUTES, ...publishedGeoQuestionPaths()])
    add(href, href);
  for (const dataset of GIS_DATASETS) {
    if (
      getKsjLicensePolicy(dataset.license).sourcePublication !==
      'public-r2-eligible'
    )
      continue;
    add(
      hrefFor('geo-datasets', { dataId: dataset.dataId }),
      '地図データ ' + dataset.dataId
    );
  }
  const networks = INFRA_NETWORKS.filter(isInfraNetworkPublishable);
  if (networks.length === INFRA_NETWORKS.length)
    add('/geo/history', '交通網の変遷');
  for (const network of networks) {
    const base = '/geo/history/' + network.key;
    add(base, network.label);
    for (const region of INFRA_REGIONS)
      add(base + '/' + region.code, network.label + ' ' + region.code);
    for (const code of PREFECTURE_AREA_CODES)
      add(
        base + '/' + to2DigitPrefCode(code),
        network.label + ' ' + areas.get(code)
      );
  }
  return [...pages, ...extras];
}
