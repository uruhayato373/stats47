import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamagedHouseBuildingCount: MetricConfig = {
  "key": "flood-damaged-house-building-count",
  "title": "水害の被災家屋の棟数",
  "subtitle": "総数",
  "description": "水害で浸水や倒壊などの被害を受けた家屋の棟数。",
  "note": "1年間の洪水・内水・高潮・土砂災害などによる水害の合計。大きな水害があった県が上位になる。",
  "unit": "棟",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155664",
    "cdTab": "0110",
    "cdCat01": "400",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003155664"
  },
  "denominator": "none",
  "surveyId": "flood-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2006,
    "to": 2014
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
  "isActive": true
};
