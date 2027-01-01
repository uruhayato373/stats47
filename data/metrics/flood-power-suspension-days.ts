import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodPowerSuspensionDays: MetricConfig = {
  "key": "flood-power-suspension-days",
  "title": "水害で電力の供給が止まった日数",
  "description": "水害で電力の供給が止まった1年間の日数の合計。",
  "note": "水害統計調査の値。件数の多い年と少ない年がある。該当が無い県は0。",
  "unit": "日",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155740",
    "cdTab": "0140",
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
      2008,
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
