import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const slopingLandPopulationShare: MetricConfig = {
  "key": "sloping-land-population-share",
  "title": "平均の傾きが5度以上の土地に住む人の割合",
  "subtitle": "1km区画の平均傾斜角度が5度以上の区画の人口 / 総人口",
  "note": "傾きは1km四方の平均で、住宅の敷地や道の傾きではない。区画の中の平地に人が集まっていても、区画全体の平均で分ける。5度は集計のために置いた線で、土砂災害の危険や住宅の規制の線ではない。市区町村の値は、境をまたぐ区画を中心のある側に数え、人の住む区画が20以上あり、区画から足した人口と国勢調査の差が1割未満の自治体に限る。",
  "description": "国土数値情報の標高・傾斜度3次メッシュ（2011年度版）の平均傾斜角度が5度以上の1kmメッシュについて、2020年人口（令和2年国勢調査）を合計して、総人口で割った割合。人口の按分はしない。",
  "unit": "%",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 標高・傾斜度3次メッシュ（G04-a-11） × 1kmメッシュ別将来推計人口（mesh1000r6, R6国政局推計の2020年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-G04-a.html",
        "license": "G04-a-11: 商用可（国土地理院長の承認番号の表示あり） / mesh1000r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-G04-a.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh1000r6.html",
        "table": "傾斜: gis/mlit-ksj/G04-a/11/<1次メッシュ>（G04a_010 平均傾斜角度）/ 人口: gis/mlit-ksj/mesh1000r6/24/<県>（PTN_2020）",
        "valueColumn": "contents/blog/geo-sloping-land-population/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 令和2年(2020)国勢調査 / 傾斜: 2011年度版（2009年の標高）",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/terrain-population.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/terrain-population.ts slope && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-G04-a.html",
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
  "surveyScopeReason": "国土数値情報の施設・区域と国勢調査基準のメッシュ人口を空間結合した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
