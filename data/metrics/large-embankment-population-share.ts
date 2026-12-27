import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeEmbankmentPopulationShare: MetricConfig = {
  "key": "large-embankment-population-share",
  "title": "大規模盛土造成地に住む人口の割合",
  "subtitle": "250m区画の人口を、盛土の範囲に入る面積の割合で分けた人口 / 総人口",
  "note": "大規模盛土造成地は、谷や沢を埋めた3,000m²以上の盛土と、傾いた地盤に高く盛った盛土の範囲で、直ちに危険な場所を示すものではない。自治体の調査ですべての盛土が抽出されているわけではなく、県の差には調査の方法の差も混ざる。区画の中で人が均等に住むとみなした推計で、個別の宅地の判定には使えない。",
  "description": "国土数値情報の大規模盛土造成地（2023年3月時点）の範囲を250mメッシュに重ね、区画の2020年人口（令和2年国勢調査）を範囲に入る面積の割合で分けて合計し、総人口で割った割合。面積は区画を10×10の点に分けて求める。",
  "unit": "%",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 大規模盛土造成地（A54-23）× 250mメッシュ別将来推計人口（mesh250r6, R6国政局推計の2020年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A54-2023.html",
        "license": "A54-2023: CC BY 4.0 / mesh250r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A54-2023.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh250r6.html",
        "table": "盛土: https://nlftp.mlit.go.jp/ksj/gml/data/A54/A54-23/A54-23_GML.zip（47県のGML）/ 人口: gis/mlit-ksj/m250r6/24/<県>（PTN_2020）",
        "valueColumn": "contents/blog/geo-embankment-population-prefectures/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 盛土: 2023年3月31日時点",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/embankment-population.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/embankment-population.ts && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A54-2023.html",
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
    "colorScheme": "interpolateOranges",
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
