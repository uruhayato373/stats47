import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newEstablishmentShareCensus: MetricConfig = {
  "key": "new-establishment-share-census",
  "title": "新しくできた事業所の割合",
  "subtitle": "総数",
  "description": "2014年の調査で確認した民営事業所のうち、2012年の調査の後に新しくできた事業所の割合。",
  "note": "経済センサスで2回の調査の間の約2年半の変化を見たもの。雇用保険の開業率とは対象も計算も違う。事業内容が分からない事業所は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111135",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "029"
      ],
      "denominatorCodes": [
        "027"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111135"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2014,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
