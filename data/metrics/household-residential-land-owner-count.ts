import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdResidentialLandOwnerCount: MetricConfig = {
  "key": "household-residential-land-owner-count",
  "title": "宅地を持つ世帯の数",
  "description": "住まいの敷地を含めて、宅地などを所有している世帯の数。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。",
  "unit": "世帯",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350161",
    "cdTab": "140",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350161"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "世帯/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
