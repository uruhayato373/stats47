import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newJobReasonBetterConditionsRate: MetricConfig = {
  "key": "new-job-reason-better-conditions-rate",
  "title": "よりよい条件の仕事が見つかって今の仕事に就いた人の割合",
  "description": "この5年ほどの間に今の仕事に就いた人のうち、就いた理由が「よりよい条件の仕事が見つかった」の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。対象は2017年10月以降に今の仕事に就いた人。理由が分からない人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008531",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "8"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008531"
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
