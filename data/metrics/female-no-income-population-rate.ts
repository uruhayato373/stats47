import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleNoIncomePopulationRate: MetricConfig = {
  "key": "female-no-income-population-rate",
  "title": "収入がない女性の割合",
  "description": "15歳以上の女性のうち、収入がないと答えた人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。学生も含む。収入の種類が不詳の人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008427",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "9"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "41",
        "42",
        "43",
        "5",
        "6",
        "7",
        "8",
        "9"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008427"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
