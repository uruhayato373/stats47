import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const theaterOldBuildingRate: MetricConfig = {
  "key": "theater-old-building-rate",
  "title": "築40年以上の劇場・音楽堂の割合",
  "description": "劇場・音楽堂等のうち、昭和50年（1975年）以前に建てられた施設の割合。",
  "note": "劇場・音楽堂等が対象。2015年10月1日時点で、昭和50年（1975年）以前に建てられた施設を築40年以上とした。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348978",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "050",
        "060",
        "070",
        "090",
        "110",
        "120"
      ],
      "denominatorCodes": [
        "035"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348978"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
  },
  "yearFormat": "fiscal",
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
