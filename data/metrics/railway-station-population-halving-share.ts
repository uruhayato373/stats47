import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const railwayStationPopulationHalvingShare: MetricConfig = {
  "key": "railway-station-population-halving-share",
  "title": "周りの人口が将来半分以下になる駅の割合",
  "subtitle": "駅から1km以内の人口が2050年に2020年の半分以下になる駅の数 / 1km以内に200人以上が住む駅の数",
  "note": "駅は2025年度の場所のまま固定し、廃駅や路線の見直しの予定を示すものではない。人口は国土交通省の推計で、半分・1kmは集計のために置いた線であり公的な基準ではない。駅を利用する人の数ではない。2020年に1km以内に住む人が200人未満の駅は除く。市区町村の値は比べられる駅が3駅以上ある自治体に限る。",
  "description": "国土数値情報の鉄道（2025年度版）の駅を、同じ駅とみなすグループコードで1駅にまとめ、駅から1km以内に中心がある500mメッシュの人口を2020年と2050年で足し、2050年が2020年の半分以下になる駅の数を、2020年に200人以上が住む駅の数で割った割合。",
  "unit": "%",
  "category": "infrastructure",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 鉄道（N02-25）× 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2020年・2050年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html",
        "license": "N02-25: CC BY 4.0 / mesh500r6: CC BY 4.0",
      },
      "description": "国土数値情報から計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "駅: gis/mlit-ksj/N02/25/N02-25_Station.topojson（駅グループコード）/ 人口: gis/mlit-ksj/m500r6/24/<県>（PTN_2020, PTN_2050）",
        "valueColumn": "contents/blog/geo-railway-station-area-2050/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 2020年(令和2年国勢調査)と2050年の推計（令和6年推計） / 駅: 2025年度",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順は packages/gis/src/geo-analysis/growth/station-outlook.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の駅の数の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/station-outlook.ts && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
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
    "from": 2050,
    "to": 2050,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
  "surveyScopeReason": "国土数値情報の駅の位置と国勢調査基準のメッシュ人口を空間結合した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
