import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsurancePremiumPerHouseholdLevyShare: MetricConfig = {
  "key": "national-health-insurance-premium-per-household-levy-share",
  "title": "国民健康保険料に占める平等割（1世帯ごとに同じ額）の割合",
  "description": "市町村の国民健康保険料（税）の算定額のうち、1世帯ごとに同じ額がかかる平等割の額の割合。",
  "note": "市町村の国民健康保険の値で、国民健康保険組合は含まない。抽出した世帯・被保険者の調査による推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003404497",
    "cdCat01": "110",
    "cdCat02": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "280"
      ],
      "denominatorCodes": [
        "200"
      ]
    },
    "displayName": "国民健康保険実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003404497"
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
