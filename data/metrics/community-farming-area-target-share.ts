import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingAreaTargetShare: MetricConfig = {
  "key": "community-farming-area-target-share",
  "title": "耕作面積の目標がある集落営農の割合",
  "description": "集落営農のうち、集積する面積の目標を定めている組織の割合。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003369971",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0100",
    "cdCat02": "150",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003369971"
  },
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Statのデータベースに、この区分を集計した県別の表は2015年より後が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2015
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
