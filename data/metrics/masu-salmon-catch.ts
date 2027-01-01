import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const masuSalmonCatch: MetricConfig = {
  "key": "masu-salmon-catch",
  "title": "さくらますの漁獲量",
  "description": "海でとれたさくらますの量。",
  "note": "養殖で育てたものは含まない。海に面していない8県は対象外。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043249",
    "cdCat02": "1006",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043249"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2023
    ]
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
