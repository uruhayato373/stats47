import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodPowerOutageHouseholdCount: MetricConfig = {
  "key": "flood-power-outage-household-count",
  "title": "水害で停電した世帯の数",
  "description": "水害で1年間に停電した世帯の数。",
  "note": "水害統計調査の値。件数の多い年と少ない年がある。該当が無い県は0。",
  "unit": "世帯",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155740",
    "cdTab": "0180",
    "cdCat01": "40",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003155740"
  },
  "denominator": "none",
  "surveyId": "flood-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の県別の表が無い"
  }
};
