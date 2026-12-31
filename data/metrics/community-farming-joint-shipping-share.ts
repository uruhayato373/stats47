import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingJointShippingShare: MetricConfig = {
  "key": "community-farming-joint-shipping-share",
  "title": "共同の名義で出荷する集落営農の割合",
  "description": "集落営農のうち、生産物を組織の名義や共同の名義で出荷している組織の割合。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408333",
    "areaRemap": "single-prefecture-region",
    "cdTab": "1210",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408333"
  },
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Statのデータベースに、この区分を集計した県別の表は2006年より後が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2006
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
