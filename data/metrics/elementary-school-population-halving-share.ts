import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolPopulationHalvingShare: MetricConfig = {
  "key": "elementary-school-population-halving-share",
  "title": "周りの人口が将来半分以下になる小学校の割合",
  "subtitle": "公立小学校から2km以内の人口が2050年に2020年の半分以下になる学校数 / 公立小学校数",
  "note": "小学校は2023年度の場所のまま固定し、閉校や統合の予定を示すものではない。人口は国土交通省の推計で、半分・2kmは集計のために置いた線であり公的な基準ではない。周りの総人口で分けており、児童数ではない。市区町村の値は小学校が5校以上ある自治体に限る。",
  "description": "国土数値情報の学校（2023年度版）の公立小学校と義務教育学校について、代表点から2km以内に中心がある500mメッシュの人口を2020年と2050年で足し、2050年が2020年の半分以下になる学校の数を、公立小学校の数で割った割合。休校中の学校は除く。",
  "unit": "%",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 学校（P29-23）× 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2020年・2050年人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P29-2023.html",
        "license": "P29-2023: CC BY 4.0 / mesh500r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P29-2023.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "学校: gis/mlit-ksj/P29/23/<県>.topojson（P29_003=16001 小学校・16014 義務教育学校、公立）/ 人口: gis/mlit-ksj/m500r6/24/<県>（PTN_2020, PTN_2050）",
        "valueColumn": "contents/blog/geo-halving-area-elementary-schools/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 2020年(令和2年国勢調査)と2050年の推計（令和6年推計） / 学校: 2023年度",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/halving-facilities.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/halving-facilities.ts && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
      },
    },
    "displayName": "国土数値情報",
    "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P29-2023.html",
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
  "surveyScopeReason": "国土数値情報の施設・区域と国勢調査基準のメッシュ人口を空間結合した派生値で、統計調査そのものの集計表ではないため",
  "isActive": false,
};
