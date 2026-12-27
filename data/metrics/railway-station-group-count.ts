import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const railwayStationGroupCount: MetricConfig = {
  "key": "railway-station-group-count",
  "title": "鉄道の駅の数（乗換駅は1駅）",
  "subtitle": "同じ駅に乗り入れる路線をまとめて数えた数",
  "note": "同じ名前で300m以内にある駅を1駅にまとめた数。路線ごとに1駅と数える「鉄道駅数」より少なくなる。名前の違う乗換駅（例: 地下鉄と私鉄で駅名が違う場合）は別の駅として数える。路面電車・モノレール・ケーブルカーの駅も含む。駅の無い市区町村は0。",
  "description": "国土数値情報の鉄道（2025年度版）の駅を、同じ駅とみなすグループコードでまとめ、駅の位置が入る都道府県・市区町村ごとに数えた値。駅の位置は、グループを代表する駅の線の頂点の平均を使う。",
  "unit": "駅",
  "category": "infrastructure",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 鉄道（N02-25） × 行政区域（N03, 2024年1月1日）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html",
        "license": "N02-25: CC BY 4.0 / 行政区域: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2024.html",
        "table": "駅: gis/mlit-ksj/N02/25/N02-25_Station.topojson（駅グループコード）/ 境界: gis/mlit/20240101/jp_city.topojson",
        "valueColumn": "contents/blog/geo-municipalities-without-railway-station/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "駅: 2025年度 / 境界: 2024年1月1日",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/railway-stations.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "まとめた駅の数がグループコードの種類9,046と、路線別の行の合計が原典の行数と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/railway-stations.ts && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2025,
    "to": 2025,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "国土数値情報の位置・区画のデータから計算した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
