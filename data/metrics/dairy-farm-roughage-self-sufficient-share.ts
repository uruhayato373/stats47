import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyFarmRoughageSelfSufficientShare: MetricConfig = {
  "key": "dairy-farm-roughage-self-sufficient-share",
  "title": "牧草などのえさの9割以上を自給する酪農家の割合",
  "description": "乳用牛を飼う戸のうち、牧草やわらなどの粗飼料の9割以上を自分でまかなう戸の割合。",
  "note": "自給の割合を階級で聞いた結果のうち「90％以上」の戸の割合。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003238208",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "160"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003238208"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "畜産統計調査で飼料の自給割合の県別の表があるのは2007年調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2007
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
