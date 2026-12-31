import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurserySchoolAttendanceAge5: MetricConfig = {
  "key": "nursery-school-attendance-age-5",
  "title": "保育園・保育所に通う5歳児の割合",
  "description": "5歳の子のうち、保育園・保育所に通っている子の割合。",
  "note": "ふだん住んでいる県で数える。分母は小学校に入る前の同じ年齢の子で、通園先が分からない子も含む。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450545",
    "cdCat01": "0",
    "cdCat02": "06",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "22"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450545"
  },
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
