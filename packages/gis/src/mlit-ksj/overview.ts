import { feature } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, quantile, simplify } from 'topojson-simplify';
import { hasBrokenArea } from './geometry';

import type { Objects, Topology } from 'topojson-specification';
import type { FeatureCollection, MultiPolygon } from 'geojson';

/** 全国概観用。県境を共有したまま簡略化し、短い島や穴は arc 全体を残す。 */
export function overviewGeometry(collection: FeatureCollection<MultiPolygon>) {
  const count = (data: FeatureCollection<MultiPolygon>) => data.features.reduce(
    (total, f) => total + f.geometry.coordinates.reduce(
      (n, polygon) => n + polygon.reduce((m, ring) => m + ring.length, 0), 0), 0);
  if (count(collection) <= 40000) return collection;
  const weighted = presimplify(topology({ areas: collection }) as Topology<Objects>);
  const result = simplify(weighted, quantile(weighted, 0.24));
  result.arcs.forEach((arc, i) => {
    if (arc.length < 4) result.arcs[i] = weighted.arcs[i].map(([x, y]) => [x, y]);
  });
  const decoded = feature(result, result.objects.areas) as FeatureCollection<MultiPolygon>;
  if (decoded.features.length !== collection.features.length || count(decoded) > 40000 ||
      decoded.features.some((f, i) => hasBrokenArea(f.geometry) ||
        f.geometry.coordinates.length !== collection.features[i].geometry.coordinates.length ||
        f.geometry.coordinates.some((rings, j) => rings.length !== collection.features[i].geometry.coordinates[j].length))) {
    throw new Error('全国概観の頂点数または面・穴の保持条件を満たしていません。');
  }
  return decoded;
}
