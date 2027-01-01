import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryLeasedLandLocationCount: MetricConfig = {
  "key": "factory-leased-land-location-count",
  "title": "土地を借りて工場が立地した件数",
  "description": "1年間に、土地を買わずに借りて工場の用地とした件数。",
  "note": "工場を建てるために1,000平方メートル以上の用地を取得した（借りた場合を含む）件数。件数が少なく、年ごとの変動が大きい。該当が無い県は0。",
  "unit": "件",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411477",
    "cdTab": "100",
    "displayName": "工場立地動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411477"
  },
  "denominator": "none",
  "surveyId": "factory-location-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
