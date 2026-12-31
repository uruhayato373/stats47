import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workHoursReductionWishRate: MetricConfig = {
  "key": "work-hours-reduction-wish-rate",
  "title": "労働時間を減らしたい人の割合",
  "description": "今の仕事を続けたい人のうち、就業時間を減らしたいと考えている人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。転職や副業を希望する人は含まない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008520",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat05": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008520"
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
    "colorScheme": "interpolateReds",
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
