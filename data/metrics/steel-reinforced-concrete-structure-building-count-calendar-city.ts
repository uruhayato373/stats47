import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const steelReinforcedConcreteStructureBuildingCountCalendarCity: MetricConfig = {
  "key": "steel-reinforced-concrete-structure-building-count-calendar-city",
  "title": "1〜12月に着工した鉄骨鉄筋コンクリート造の建築物の棟数",
  "subtitle": "市区町村",
  "description": "1月から12月までに工事が始まった構造が鉄骨鉄筋コンクリート造の建築物の棟数。新築・増築・改築を合わせて数える。",
  "note": "値は建築工事届をもとにした着工ベースで、建物がある地域で数える。1月から12月までの合計で、年度 (4月〜翌3月) の合計とは値が違う。市区町村の値だけを載せる。熊本市と市内の区の2012年の値は、政令指定都市になった4月以降の分だけ。",
  "unit": "棟",
  "category": "construction",
  "surveyId": "housing-starts-statistics",
  "source": {
    "kind": "estat",
    "statsDataId": "0004019180",
    "cdTab": "12",
    "cdCat01": "13",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019180"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004019180",
    "cdTab": "12",
    "cdCat01": "13",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019180"
  },
  "supplementalSources": [
    {
      "years": [
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003114548",
        "cdTab": "12",
        "cdCat01": "13",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114548"
      },
      "reason": "2019年以前の値を、同じ項目・同じ単位の前の回の表から補う"
    }
  ],
  "entities": [
    "city"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "calendar",
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "棟/10万人",
        "decimalPlaces": 1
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
