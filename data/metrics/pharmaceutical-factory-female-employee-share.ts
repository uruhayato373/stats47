import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pharmaceuticalFactoryFemaleEmployeeShare: MetricConfig = {
  "key": "pharmaceutical-factory-female-employee-share",
  "title": "医薬品製造所の従業者に占める女性の割合",
  "description": "医薬品の製造所の従業者のうち、女性の割合。",
  "unit": "％",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003139176",
    "cdTab": "250",
    "cdCat02": "20",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "30"
      ],
      "denominatorCodes": [
        "10"
      ]
    },
    "displayName": "薬事工業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003139176"
  },
  "denominator": "none",
  "surveyId": "pharmaceutical-production-statistics",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の年間の県別の表が無い（月ごとの表だけになった）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015]},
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
