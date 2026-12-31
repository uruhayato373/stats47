import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsuranceSelfEmployedHouseholdShare: MetricConfig = {
  "key": "national-health-insurance-self-employed-household-share",
  "title": "国民健康保険の世帯のうち世帯主が自営業（農林水産業を除く）の世帯の割合",
  "description": "市町村の国民健康保険の世帯のうち、世帯主の職業が自営業（農林水産業を除く）の世帯の割合（職業が分からない世帯を除く）。",
  "note": "市町村の国民健康保険の値で、国民健康保険組合は含まない。抽出した世帯・被保険者の調査による推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003404498",
    "cdCat02": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110",
        "120",
        "130",
        "140",
        "150"
      ]
    },
    "displayName": "国民健康保険実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003404498"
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
