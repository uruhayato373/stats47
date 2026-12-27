import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const airportOver50kmPopulationShare: MetricConfig = {
  "key": "airport-over-50km-population-share",
  "title": "定期便のある空港まで50km超に住む人口の割合",
  "subtitle": "500m区画の中心から最寄りの空港までの直線距離で分けた人口 / 総人口",
  "note": "距離は直線で、鉄道や道路での所要時間ではない。空港は2021年度版の原典で供用中かつ定期便（ジェット機・プロペラ機）が就航しているものに限る。便の数や行き先は分けていない。50kmは集計のために置いた線で、公的な基準ではない。市区町村の値は、境をまたぐ区画を中心のある側に数え、人の住む区画が20以上あり、区画から足した人口と国勢調査の差が1割未満の自治体に限る。",
  "description": "国土数値情報の空港時系列（2021年度版）から、供用中で定期便が就航している空港を選び、500mメッシュの中心から最寄りの空港の標点までの直線距離が50kmを超える区画の2020年人口（令和2年国勢調査）を合計して、総人口で割った割合。県境の外の空港も最寄りに含める。",
  "unit": "%",
  "category": "infrastructure",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 空港時系列（N08-21）× 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2020年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N08-2021.html",
        "license": "N08-2021: 商用可（原典表示あり） / mesh500r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N08-2021.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "空港: gis/mlit-ksj/N08/21/national/data.topojson（標点と定期便就航の区分）/ 人口: gis/mlit-ksj/m500r6/24/<県>（PTN_2020）",
        "valueColumn": "contents/blog/geo-airport-distance-prefectures/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 空港: 2021年度",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/distance-metrics.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/distance-metrics.ts airport && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N08-2021.html",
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
    "colorScheme": "interpolateBlues",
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
  "surveyScopeReason": "国土数値情報の施設・区域と国勢調査基準のメッシュ人口を空間結合した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
