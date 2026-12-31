import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisherySpeciesCatchRedGurnard: MetricConfig = {
  "key": "fishery-species-catch-red-gurnard",
  "title": "カナガシラ類漁獲量",
  "description": "海の漁業でとれたカナガシラ類の量。",
  "note": "養殖で育てたものは含まない。海に面していない8県は対象外。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003238633",
    "cdCat01": "0640",
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003238633"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "seriesEnd": {
    "lastYear": 1967,
    "reason": "海面漁業生産統計調査でカナガシラ類の県別の漁獲量があるのは1967年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1956,
    "to": 1967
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
