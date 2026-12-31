import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeCompanyShareOfNewHires: MetricConfig = {
  "key": "large-company-share-of-new-hires",
  "title": "就職・転職した人のうち大企業に入った人の割合",
  "description": "1年間に入職した人のうち、従業員1,000人以上の企業の事業所に入った人の割合。",
  "note": "常用労働者が5人以上の事業所の抽出調査の推計値で、事業所がある都道府県で数える。県ごとの値は年による変動が大きい。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003376331",
    "cdCat02": "S100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "雇用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003376331"
  },
  "denominator": "none",
  "surveyId": "employment-trends-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2021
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
