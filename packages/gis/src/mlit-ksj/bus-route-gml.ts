import type { Feature, LineString } from 'geojson';

/**
 * N07 (バスルート) の県別 GML を地物にする。県別の配布には GeoJSON が無く、配信中の属性
 * (featureType / gmlId / boc) も GML の名前を使っているため、GML から直接読む。
 * 線への参照が切れているもの、点が 2 つ未満のものは推測で補わず失敗にする。
 */
export function parseBusRouteGml(xml: string): Feature<LineString>[] {
  const curves = new Map<string, [number, number][]>();
  for (const [, id, body] of xml.matchAll(
    /<gml:Curve gml:id="([^"]+)"[^>]*>([\s\S]*?)<\/gml:Curve>/g
  )) {
    const lists = [...body.matchAll(/<gml:posList[^>]*>([\s\S]*?)<\/gml:posList>/g)];
    if (lists.length !== 1 || curves.has(id)) throw Error('線の定義が 1 つに決まりません ' + id);
    const values = lists[0][1].trim().split(/\s+/).map(Number);
    if (values.length < 4 || values.length % 2 || !values.every(Number.isFinite))
      throw Error('線の座標が不正 ' + id);
    // GML は緯度・経度の順。
    const line: [number, number][] = [];
    for (let i = 0; i < values.length; i += 2) line.push([values[i + 1], values[i]]);
    curves.set(id, line);
  }
  return [...xml.matchAll(/<ksj:BusRoute gml:id="([^"]+)"[^>]*>([\s\S]*?)<\/ksj:BusRoute>/g)].map(
    ([, gmlId, body]) => {
      const href = body.match(/<ksj:loc xlink:href="#([^"]+)"/)?.[1];
      const boc = body.match(/<ksj:boc>([^<]*)<\/ksj:boc>/)?.[1];
      const coordinates = href && curves.get(href);
      if (!coordinates || boc === undefined) throw Error('路線の線か事業者が不明 ' + gmlId);
      return {
        type: 'Feature',
        properties: { featureType: 'BusRoute', gmlId, boc: unescapeXml(boc) },
        geometry: { type: 'LineString', coordinates },
      };
    }
  );
}

const XML_ENTITIES: Record<string, string> = {
  '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&',
};
const unescapeXml = (value: string) => value.replace(/&(?:lt|gt|quot|apos|amp);/g, (m) => XML_ENTITIES[m]);
