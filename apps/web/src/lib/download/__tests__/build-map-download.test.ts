// @vitest-environment node
import { feature } from "topojson-client";
import { describe, expect, it } from "vitest";

import bundled from "../../../../../../packages/visualization/src/server/prefecture-topology.generated.json";
import { buildMapGeoJson, buildMapKml, MAP_BOUNDARY_ATTRIBUTION } from "../build-map-download";

import type { RankingValue } from "@stats47/ranking";
import type { Feature } from "geojson";
import type { Topology, GeometryCollection } from "topojson-specification";


const square = (x: number): Feature => ({
  type: "Feature",
  geometry: { type: "Polygon", coordinates: [[[x, 35], [x + 1, 35], [x + 1, 36], [x, 35]]] },
  properties: {},
});

const features: Feature[] = [
  { ...square(139), properties: { N03_001: "東京都", N03_007: "13" } },
  { ...square(135), properties: { N03_001: "大阪府", N03_007: "27" } },
  { ...square(141), properties: { N03_001: "北海道", N03_007: "01" } },
];

const value = (areaCode: string, areaName: string, yearCode: string, v: number | null, rank: number): RankingValue =>
  ({ areaCode, areaName, yearCode, yearName: `${yearCode.slice(0, 4)}年`, value: v, unit: "人", rank, categoryCode: "", categoryName: "", areaType: "prefecture" }) as unknown as RankingValue;

const values: RankingValue[] = [
  value("13000", "東京都", "2023100000", 14000000, 1),
  value("27000", "大阪府", "2023100000", 8800000, 2),
  value("13000", "東京都", "2020100000", 1, 47), // 古い年は使わない
];

const meta = { rankingKey: "total-population", pageUrl: "https://stats47.jp/ranking/total-population" };

describe("build-map-download", () => {
  it("実境界47県で島と穴の数を保ち、全国概観のKMLだけを4万点以内に収める", () => {
    const topology = bundled as unknown as Topology;
    const input = { features: feature(topology, topology.objects.pref as GeometryCollection).features, values, meta };
    const geo = buildMapGeoJson(input);
    const kml = buildMapKml(input);
    expect(kml.match(/<Placemark>/g)).toHaveLength(47);
    expect(kml.match(/<Polygon>/g)).toHaveLength(geo.features.flatMap(f => f.geometry.coordinates).length);
    const rings = geo.features.flatMap(f => f.geometry.coordinates.flat());
    const exported = [...kml.matchAll(/<coordinates>([^<]+)<\/coordinates>/g)];
    expect(exported).toHaveLength(rings.length);
    expect(rings.flat().length).toBeGreaterThan(50000);
    expect(exported.reduce((n,m) => n + m[1].split(" ").length, 0)).toBeLessThanOrEqual(40000);
    expect(Buffer.byteLength(kml)).toBeLessThan(4000000);
    expect(kml).toContain("14,000,000 人");
  });
  it("最新年の値だけを県コードで境界に結合し、値の無い県は null にする", () => {
    const geo = buildMapGeoJson({ features, values, meta });
    const byName = Object.fromEntries(geo.features.map((f) => [f.properties?.prefName, f.properties]));
    expect(byName["東京都"]).toMatchObject({ value: 14000000, rank: 1, year: "2023年", prefCode: "13" });
    expect(byName["大阪府"]?.value).toBe(8800000);
    expect(byName["北海道"]).toMatchObject({ value: null, fill: "#d9d9d9" });
    expect(geo.features[0].properties?.boundarySource).toBe(MAP_BOUNDARY_ATTRIBUTION);
    // 境界の元データ (geoshape) の提供元が求めるクレジットとライセンス
    expect(MAP_BOUNDARY_ATTRIBUTION).toContain("『歴史的行政区域データセットβ版』（CODH作成");
    expect(MAP_BOUNDARY_ATTRIBUTION).toContain("CC BY-SA 4.0");
  });

  it("KML は各県を Placemark にし、値・出典・境界の出典を説明に入れる", () => {
    const kml = buildMapKml({ features, values, meta });
    expect(kml.startsWith('<?xml version="1.0" encoding="UTF-8"?><kml')).toBe(true);
    expect(kml.match(/<Placemark>/g)).toHaveLength(3);
    expect(kml).toContain("<name>東京都</name>");
    expect(kml).toContain("14,000,000 人");
    expect(kml).toContain(meta.pageUrl);
    expect(kml).toContain("国土数値情報");
    expect(kml).not.toContain("47位"); // 古い年の順位を使っていない
  });

  it("丸めで点が 3 つ未満に潰れた小島と穴を落とし、残りの面は保つ", () => {
    // 1e-6 度の小島は 5 桁に丸めると 1 点に潰れる。マイマップはこれを含む県を線として読み込む
    const tiny = [[139.500001, 35.500001], [139.500002, 35.500001], [139.500002, 35.500002], [139.500001, 35.500001]];
    const island: Feature = {
      type: "Feature",
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          [[[139, 35], [140, 35], [140, 36], [139, 35]], tiny],
          [tiny],
        ],
      },
      properties: { N03_001: "東京都", N03_007: "13" },
    };
    const geo = buildMapGeoJson({ features: [island], values, meta });
    const polygons = (geo.features[0].geometry as { coordinates: number[][][][] }).coordinates;
    expect(polygons).toHaveLength(1); // 潰れた小島 (外周) を落とした
    expect(polygons[0]).toHaveLength(1); // 潰れた穴も落とした
    const kml = buildMapKml({ features: [island], values, meta });
    expect(kml.match(/<Polygon>/g)).toHaveLength(1);
    expect(kml).not.toContain("<innerBoundaryIs>");
  });

  it("参考値は値を残して順位と色を付けず、印を付ける (RANKING-DOWNLOAD-PARITY-01)", () => {
    const reference = { ...value("01000", "北海道", "2023100000", 491.4, 0), rank: null, reference: true as const };
    const input = { features, values: [...values, reference], meta };
    const hokkaido = buildMapGeoJson(input).features[2].properties;
    expect(hokkaido).toMatchObject({ value: 491.4, rank: null, reference: true, fill: "#d9d9d9" });
    const kml = buildMapKml(input);
    expect(kml).toContain("順位から外した参考値");
    expect(kml).toContain("順位: 1位 / 2");
  });

  it("家計調査は境界の県名を残し、値の地域として県庁所在市を書く", () => {
    const input = { features, values: [value("27000", "大阪市", "2023100000", 10, 1)], meta };
    expect(buildMapGeoJson(input).features[1].properties).toMatchObject({ prefName: "大阪府", areaName: "大阪市" });
    expect(buildMapKml(input)).toContain("値の地域: 大阪市");
  });
});
