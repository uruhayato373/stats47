import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const heavyDrinkerShareAmongDrinkers: MetricConfig = {
  "key": "heavy-drinker-share-among-drinkers",
  "title": "お酒を飲む人のうち1日3合以上飲む人の割合",
  "subtitle": "12歳以上",
  "description": "お酒を飲む12歳以上の人のうち、飲酒日の1日の飲酒量が3合以上の人の割合。",
  "note": "2001年の大規模調査の値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003136694",
    "cdTab": "1160",
    "cdCat02": "010",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "150",
        "160",
        "170"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003136694"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "e-Stat のデータベースに2001年より後の飲酒量の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
  },
  "yearFormat": "calendar",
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
