import type { Geometry, Position } from 'geojson';

/** 座標が潰れた外周も穴も不正。穴だけを外すと対象区域が広がってしまう。 */
export function isAreaRing(ring: Position[]): boolean {
  if (ring.length < 4) return false;
  const [x, y] = ring[0];
  const last = ring[ring.length - 1];
  if (last[0] !== x || last[1] !== y) return false;
  let area = 0;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1];
    const [c, d] = ring[i];
    area += (a - x) * (d - y) - (b - y) * (c - x);
  }
  return Number.isFinite(area) && area !== 0;
}

export function hasBrokenArea(geometry: Geometry): boolean {
  switch (geometry.type) {
    case 'Polygon':
      return !geometry.coordinates.length || geometry.coordinates.some(ring => !isAreaRing(ring));
    case 'MultiPolygon':
      return !geometry.coordinates.length || geometry.coordinates.some(
        polygon => !polygon.length || polygon.some(ring => !isAreaRing(ring))
      );
    case 'GeometryCollection':
      return geometry.geometries.some(hasBrokenArea);
    default:
      return false;
  }
}

/** 線は異なる2点以上が要る。同じ位置だけの線は経路を表さないため、推定で補わずに表示から外す。 */
function isLine(line: Position[]): boolean {
  if (line.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y))) return false;
  return line.some(([x, y]) => x !== line[0][0] || y !== line[0][1]);
}

export function hasBrokenLine(geometry: Geometry): boolean {
  switch (geometry.type) {
    case 'LineString':
      return !isLine(geometry.coordinates);
    case 'MultiLineString':
      return !geometry.coordinates.length || geometry.coordinates.some(line => !isLine(line));
    case 'GeometryCollection':
      return geometry.geometries.some(hasBrokenLine);
    default:
      return false;
  }
}
