import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdOtherResidentialLandOwnershipRate: MetricConfig = {
  "key": "household-other-residential-land-ownership-rate",
  "title": "住まい以外の宅地を持つ世帯の割合",
  "description": "世帯のうち、現在住んでいる住居の敷地以外に宅地などを所有している世帯の割合。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350138",
    "cdCat02": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "200"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350138"
  },
  "denominator": "none",
  "surveyId": "household-land-statistics",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、世帯土地統計の2013年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
