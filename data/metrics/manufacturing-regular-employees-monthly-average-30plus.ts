import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingRegularEmployeesMonthlyAverage30plus: MetricConfig = {
  "key": "manufacturing-regular-employees-monthly-average-30plus",
  "title": "製造業の常用雇用者の月平均の人数",
  "subtitle": "従業者30人以上の事業所",
  "description": "経済センサス‐活動調査による、従業者30人以上の製造業の事業所の、常用雇用者の年間の月平均の人数。",
  "note": "従業者30人以上の事業所の値。2011年の1年間の値。値が伏せられた都道府県は順位に含まれない。",
  "unit": "人",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389796",
    "cdCat01": "120",
    "cdCat02": "000",
    "cdCat03": "1750",
    "areaAxis": {
      "axis": "area",
      "scheme": "name",
      "yearOffset": -1
    },
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389796"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
