import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const miningConstructionIndustryBuildingPlannedConstructionCost: MetricConfig = {
  "key": "mining-construction-industry-building-planned-construction-cost",
  "title": "鉱業・建設業用の建築物の工事費予定額",
  "description": "年度中に工事が始まった鉱業・採石業・砂利採取業・建設業に使う建築物の工事費の予定額の合計。新築・増築・改築を合わせて数える。",
  "note": "値は建築工事届をもとにした着工ベースで、建物がある地域で数える。工事費は着工前に届け出た予定額で、実際にかかった費用ではない。市区町村の値は2011〜2019年度だけ。建物が少ない市区町村などは原表で値が伏せられ、空欄になる。",
  "unit": "万円",
  "category": "construction",
  "surveyId": "housing-starts-statistics",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119730",
    "cdTab": "14",
    "cdCat01": "11",
    "cdCat02": "31",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119730"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003117502",
    "cdTab": "14",
    "cdCat01": "31",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117502"
  },
  "supplementalSources": [],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2003,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 1
        },
        "unit": "万円/人",
        "decimalPlaces": 2
      }
    ]
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
