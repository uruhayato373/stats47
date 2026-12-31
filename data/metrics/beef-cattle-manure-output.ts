import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beefCattleManureOutput: MetricConfig = {
  "key": "beef-cattle-manure-output",
  "title": "肉用牛のふん尿の排出量",
  "description": "肉用牛から1年度に出るふん尿の量の推計。",
  "note": "飼っている頭羽数に1頭あたりの排出量を掛けた推計値。",
  "unit": "t",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003233966",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "00150",
        "00160",
        "00170"
      ]
    },
    "displayName": "産業廃棄物排出・処理状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003233966"
  },
  "denominator": "none",
  "surveyId": "industrial-waste-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
