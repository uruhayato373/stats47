import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNeedsSchoolOver10kmChildShare: MetricConfig = {
  "key": "special-needs-school-over-10km-child-share",
  "title": "特別支援学校まで10km超に住む5〜19歳の割合",
  "subtitle": "500m区画の中心から最寄りの特別支援学校までの直線距離で分けた5〜19歳人口 / 5〜19歳人口",
  "note": "距離は直線で、通学の時間ではない。学校の対象とする障害の種類や学部（小学部・高等部など）は分けておらず、分母は学校に通う子どもではなく5〜19歳の全員。人口は2025年の推計値。10kmは集計のために置いた線で、公的な基準ではない。市区町村の値は、境をまたぐ区画を中心のある側に数え、人の住む区画が20以上あり、区画から足した人口と国勢調査の差が1割未満の自治体に限る。",
  "description": "国土数値情報の学校（2023年度版）から特別支援学校を選び、500mメッシュの中心から最寄りの学校までの直線距離が10kmを超える区画の2025年の5〜19歳推計人口を合計して、5〜19歳推計人口で割った割合。県境の外の学校も最寄りに含める。",
  "unit": "%",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土数値情報 学校（P29-23） × 500mメッシュ別将来推計人口（mesh500r6, R6国政局推計の2025年の年齢階級別人口）",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P29-2023.html",
        "license": "P29-23: CC BY 4.0 / mesh500r6: CC BY 4.0",
      },
      "description": "国土数値情報を重ねて計算した県別・市区町村別の集計を、計算の検査に通った版から読む",
      "provenance": {
        "publicationIndexUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-P29-2023.html",
        "url": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html",
        "table": "特別支援学校: gis/mlit-ksj/P29/23/<県>（P29_003=16012）/ 人口: gis/mlit-ksj/m500r6/24/<県>（PT02_2025・PT03_2025・PT04_2025）",
        "valueColumn": "contents/blog/geo-special-needs-school-distance-prefectures/data/evidence/metric-values.json の prefectures・cities",
        "dataYear": "人口: 2025年の推計（令和6年国政局推計）/ 学校: 2023年度",
        "accessedAt": "2026-12-27",
        "extraction": "計算の手順と感度は packages/gis/src/geo-analysis/growth/distance-metrics.ts の冒頭と、記事の data/evidence/summary.json に置く",
        "verification": "メッシュ人口の合計が2020年国勢調査の総人口126,146,099人と一致し、市区町村・県・全国の合計が一致する（data/evidence/conservation.json）",
        "restore": "node --max-old-space-size=8192 --import tsx packages/gis/src/geo-analysis/growth/distance-metrics.ts special-needs && node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs --write-local --out <report>",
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
    "from": 2025,
    "to": 2025,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
