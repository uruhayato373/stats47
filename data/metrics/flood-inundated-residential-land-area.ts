import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodInundatedResidentialLandArea: MetricConfig = {
  "key": "flood-inundated-residential-land-area",
  "title": "水害で浸水した宅地などの面積",
  "description": "水害で浸水した区域のうち、宅地などの面積。",
  "note": "1年間の洪水・内水・高潮・土砂災害などによる水害の合計。大きな水害があった県が上位になる。",
  "unit": "m²",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155664",
    "cdTab": "0100",
    "cdCat01": "200",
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
