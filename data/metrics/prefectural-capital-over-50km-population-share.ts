import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefecturalCapitalOver50kmPopulationShare: MetricConfig = {
  "key": "prefectural-capital-over-50km-population-share",
  "title": "県庁所在地まで50km超に住む人の割合",
  "subtitle": "500m区画の中心から同じ県の県庁所在地の市役所までの直線距離で分けた人口 / 総人口",
  "note": "距離は直線で、鉄道や道路での所要時間ではない。県庁の建物ではなく、県庁所在地の市役所の本庁までの距離で、東京都は新宿区役所を使う。隣の県の県庁所在地のほうが近くても数えない。50kmは集計のために置いた線で、公的な基準ではない。市区町村の値は、境をまたぐ区画を中心のある側に数え、人の住む区画が20以上あり、区画から足した人口と国勢調査の差が1割未満の自治体に限る。",
  "description": "国土数値情報の市町村役場等（2022年度版）から47都道府県の県庁所在地の市役所の本庁を1か所ずつ選び、500mメッシュの中心から同じ県の市役所までの直線距離が50kmを超える区画の2020年人口（令和2年国勢調査）を合計して、総人口で割った割合。",
  "unit": "%",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 市町村役場等及び公的集会施設（P05-22） × 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2020年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P05-v3_0.html",
        "license": "P05-22: CC BY 4.0 / mesh500r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P05-v3_0.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "市役所: gis/mlit-ksj/P05/22/<県>（P05_002=1 の本庁）/ 人口: gis/mlit-ksj/m500r6/24/<県>（PTN_2020）",
        "valueColumn": "contents/blog/geo-prefectural-capital-distance/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 市役所: 2022年度",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/distance-metrics.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/distance-metrics.ts capital && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P05-v3_0.html",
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
