import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nearestLargeHospitalOutsidePrefectureShare: MetricConfig = {
  "key": "nearest-large-hospital-outside-prefecture-share",
  "title": "最寄りの大きな病院が県外にある人の割合",
  "subtitle": "200床以上の病院のうち直線でいちばん近い1か所が別の都道府県にある人口 / 総人口",
  "note": "実際に受診した県ではなく、直線でいちばん近い200床以上の病院が県境の外にある人の割合。病床数には精神科や療養の病床を含み、救急を受け入れるかどうかは分けていない。200床は集計のために置いた線で、公的な基準ではない。県境の近くに人が集まる県ほど高くなりやすい。市区町村の値は、境をまたぐ区画を中心のある側に数え、人の住む区画が20以上あり、区画から足した人口と国勢調査の差が1割未満の自治体に限る。",
  "description": "国土数値情報の医療機関（2020年度版）から200床以上の病院を選び、500mメッシュの中心から直線でいちばん近い病院が別の都道府県にある区画の2020年人口（令和2年国勢調査）を合計して、総人口で割った割合。",
  "unit": "%",
  "category": "socialsecurity",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 医療機関（P04-20） × 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2020年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P04-2020.html",
        "license": "P04-20: CC BY 4.0 / mesh500r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P04-2020.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "病院: gis/mlit-ksj/P04/20/<県>（種別=病院・病床数200以上）/ 人口: gis/mlit-ksj/m500r6/24/<県>（PTN_2020）",
        "valueColumn": "contents/blog/geo-nearest-hospital-outside-prefecture/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 病院: 2020年度",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/distance-metrics.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/distance-metrics.ts outside-hospital && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P04-2020.html",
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
