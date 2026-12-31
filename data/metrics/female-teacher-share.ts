import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleTeacherShare: MetricConfig = {
  "key": "female-teacher-share",
  "title": "教員に占める女性の割合",
  "description": "職業が教員の人のうち、女性の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。幼稚園から大学までの教員を含む標本調査の推計値。学校基本調査の教員数とは数え方が異なる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008434",
    "cdTab": "001-2022",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat04": "024",
    "cdCat05": "00",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008434"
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
    "colorScheme": "interpolatePurples",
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
