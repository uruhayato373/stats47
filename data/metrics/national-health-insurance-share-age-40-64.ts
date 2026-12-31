import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsuranceShareAge4064: MetricConfig = {
  "key": "national-health-insurance-share-age-40-64",
  "title": "国民健康保険の加入者に占める40〜64歳の割合",
  "description": "市町村の国民健康保険の被保険者のうち、40〜64歳の人の割合。",
  "note": "市町村の国民健康保険の値で、国民健康保険組合は含まない。抽出した世帯・被保険者の調査による推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003404481",
    "cdCat02": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "220",
        "230",
        "240",
        "250",
        "260"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民健康保険実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003404481"
  },
  "denominator": "none",
  "surveyId": "national-health-insurance-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2019
  },
  "yearFormat": "fiscal",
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
