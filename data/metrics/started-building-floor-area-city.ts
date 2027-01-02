import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const startedBuildingFloorAreaCity: MetricConfig = {
  "key": "started-building-floor-area-city",
  "title": "着工建築物の床面積",
  "subtitle": "市区町村・住宅以外も含む",
  "description": "1年間に工事が始まった建築物の床面積の合計。住宅のほか、店舗・工場・倉庫・病院などを含む。",
  "note": "国土交通省「建築着工統計調査」の建築物着工統計。年は1〜12月の合計。大きな工場や物流施設が1棟建つだけで、その年の値が大きく増える。熊本市と市内の区の2012年の値は、政令指定都市になった4月以降の分だけ。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004019181",
    "cdTab": "13",
    "cdCat01": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019181"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004019181",
    "cdTab": "13",
    "cdCat01": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019181"
  },
  "entities": [
    "city"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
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
        "statsDataId": "0003114492",
        "cdTab": "13",
        "cdCat01": "11",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114492"
      },
      "reason": "2019年以前の値を、同じ項目・同じ単位の前の回の表から補う"
    }
  ]
};
