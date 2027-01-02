import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDestroyedOrWashedAwayHouseholdCount: MetricConfig = {
  "key": "flood-destroyed-or-washed-away-household-count",
  "title": "水害で住まいが全壊・流失した世帯の数",
  "description": "水害で住まいが全壊または流失した世帯の数。",
  "note": "1年間の洪水・内水・高潮・土砂災害などによる水害の合計。大きな水害があった年と無い年で順位が大きく変わる。",
  "unit": "世帯",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155664",
    "cdTab": "0120",
    "cdCat01": "1400",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003155664"
  },
  "surveyId": "flood-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2006,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
