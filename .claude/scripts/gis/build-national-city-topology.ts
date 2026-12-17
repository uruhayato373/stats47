/**
 * 全国の市区町村地図の軽い形データを作る (npm run gis:national-city-topology)。
 *
 * 形は県ごとの地図と同じ共通の部品 (`fetchMunicipalityTopologyForWardMode`) から取る。政令指定都市は市全体にまとめ、
 * 東京の特別区は区のまま残す。2026-12-16 までは自前の統合版 (jp_city_dc) を元にしていて、23 区が「特別区部」1 つに
 * 潰れ、区ごとの値があるのに全国の地図で灰色になっていた (MUNI-WARD-MODE-READERS-01)。
 *
 * 元は約 6MB で、全国を 1 枚で見るには細かすぎる。海岸線を簡略化して apps/web/public/ へ置く
 * (属性は元から県名・市区町村名・コードの 3 つだけ)。ページは地図が画面に入ってから読む。境界の出典は国土数値情報。形が更新されたらこのスクリプトで作り直す。
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

import { quantize } from "topojson-client";
import { presimplify, quantile, simplify } from "topojson-simplify";

import { fetchMunicipalityTopologyForWardMode } from "../../../packages/gis/src/mlit/fetch-ward-mode-topology";
import { R2_PUBLIC_BASE_URL } from "../../../packages/types/mirror/site-config.cjs";

import type { GeometryCollection, Objects, Topology } from "topojson-specification";

type Properties = Record<string, unknown>;

const ROOT = resolve(__dirname, "../../..");
const OUT = "apps/web/public/municipalities.topojson";
/** 残す点の割合。2026-11-06 に 0.05 で 722KB (gzip 183KB)、全 1,731 自治体が残ることを確かめた */
const KEEP = 0.05;
/** 差分と整数へ戻すときの段階数。全国の地図は 1 万段階の解像度で足りる */
const QUANTIZE_LEVELS = 1e4;

async function main() {
  process.env.NEXT_PUBLIC_R2_PUBLIC_URL ??= R2_PUBLIC_BASE_URL;
  const topology = (await fetchMunicipalityTopologyForWardMode(undefined, "merged")) as unknown as Topology<Objects<Properties>>;
  const pre = presimplify(topology);
  const simplified = simplify(pre, quantile(pre, KEEP));
  const arcs = simplified.arcs.map((arc) => arc.map(([x, y]) => [x, y]));
  const thin = quantize({ ...simplified, arcs } as Topology<Objects<Properties>>, QUANTIZE_LEVELS);
  const geometries = Object.values(thin.objects).flatMap((object) => (object as GeometryCollection<Properties>).geometries);
  const body = JSON.stringify(thin);
  writeFileSync(resolve(ROOT, OUT), body);
  const kb = (bytes: number) => Math.round(bytes / 1024);
  console.log(`${OUT}: ${kb(body.length)}KB / gzip ${kb(gzipSync(body).length)}KB (keep ${KEEP}, ${geometries.length} 自治体)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
