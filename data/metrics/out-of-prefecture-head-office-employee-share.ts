import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const outOfPrefectureHeadOfficeEmployeeShare: MetricConfig = {
  "key": "out-of-prefecture-head-office-employee-share",
  "title": "県外に本社がある事業所で働く人の割合",
  "description": "民営事業所で働く人のうち、本所・本社・本店がほかの都道府県にある支所・支店で働く人の割合。",
  "note": "雇用者のいない個人経営の事業所、外国の会社、法人でない団体は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040099",
    "cdTab": "103-2024",
    "cdCat01": "AR",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "32"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040099"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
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
