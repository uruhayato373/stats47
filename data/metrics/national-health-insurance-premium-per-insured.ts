import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsurancePremiumPerInsured: MetricConfig = {
  "key": "national-health-insurance-premium-per-insured",
  "title": "加入者1人当たりの国民健康保険料",
  "subtitle": "医療分と後期高齢者支援金分",
  "description": "市町村の国民健康保険料（税）の医療分と後期高齢者支援金分の調定額を、被保険者数で割った金額。",
  "note": "市町村の国民健康保険の値で、国民健康保険組合は含まない。抽出した世帯・被保険者の調査による推計値。",
  "unit": "円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003404496",
    "valueScale": 10,
    "cdCat02": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "370",
        "500"
      ],
      "denominatorCodes": [
        "150"
      ]
    },
    "displayName": "国民健康保険実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003404496"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
