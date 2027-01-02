import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherStructureBuildingPlannedConstructionCostCalendarCity: MetricConfig = {
  "key": "other-structure-building-planned-construction-cost-calendar-city",
  "title": "1〜12月に着工したその他の構造の建築物の工事費予定額",
  "subtitle": "市区町村",
  "description": "1月から12月までに工事が始まった構造が木造・鉄骨鉄筋コンクリート造・鉄筋コンクリート造・鉄骨造・コンクリートブロック造のいずれでもない建築物の工事費の予定額の合計。新築・増築・改築を合わせて数える。",
  "note": "値は建築工事届をもとにした着工ベースで、建物がある地域で数える。1月から12月までの合計で、年度 (4月〜翌3月) の合計とは値が違う。市区町村の値だけを載せる。熊本市と市内の区の2012年の値は、政令指定都市になった4月以降の分だけ。工事費は着工前に届け出た予定額で、実際にかかった費用ではない。建物が少ない市区町村などは原表で値が伏せられ、空欄になる。",
  "unit": "万円",
  "category": "construction",
  "surveyId": "housing-starts-statistics",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114548",
    "cdTab": "14",
    "cdCat01": "17",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114548"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003114548",
    "cdTab": "14",
    "cdCat01": "17",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114548"
  },
  "entities": [
    "city"
  ],
  "years": {
    "from": 2011,
    "to": 2019
  },
  "yearFormat": "calendar",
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
