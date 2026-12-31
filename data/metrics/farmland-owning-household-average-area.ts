import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandOwningHouseholdAverageArea: MetricConfig = {
  "key": "farmland-owning-household-average-area",
  "title": "農地を持つ世帯の1世帯当たり所有面積",
  "description": "農地を所有する世帯の、1世帯当たりの農地の所有面積。",
  "note": "世帯が住んでいる都道府県で集計した値で、県外に持つ土地も含む。標本調査にもとづく推計値。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350169",
    "cdTab": "240",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "世帯土地統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350169"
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
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
