import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uninhabitedLandShare: MetricConfig = {
  "key": "uninhabited-land-share",
  "title": "人が住んでいない土地の割合",
  "subtitle": "2020年に人口が0の500m区画の面積 / 総面積",
  "note": "500m四方の区画に1人も住んでいない場所の割合で、山林・農地・湖・工業地帯・空港などを含む。区画の大きさを変えると値も変わる。中心が海に出る海岸の区画は、市区町村の面積に入らない。",
  "description": "市区町村の境界に中心が入る500m区画をすべて数え、国土数値情報の500mメッシュ別将来推計人口で2020年人口（令和2年国勢調査）が0か、人口の記録が無い区画の面積を合計して、区画の面積の合計で割った割合。",
  "unit": "%",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2020年人口） × 行政区域（N03, 2024年1月1日）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "license": "mesh500r6: CC BY 4.0 / 行政区域: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "人口: gis/mlit-ksj/m500r6/24/<県>（PTN_2020）/ 境界: gis/mlit/20240101/jp_city.topojson",
        "valueColumn": "contents/blog/geo-uninhabited-land-prefectures/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 境界: 2024年1月1日",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/settlement-density.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "区画を足した面積が47県とも公表の総面積と3%以内で一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/settlement-density.ts uninhabited && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2020,
    "to": 2020,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "国土数値情報の位置・区画のデータから計算した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
