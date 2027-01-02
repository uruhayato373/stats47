import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherStructureBuildingFloorAreaStarts: MetricConfig = {
  "key": "other-structure-building-floor-area-starts",
  "title": "その他の構造の建築物の着工床面積",
  "description": "年度中に工事が始まった構造が木造・鉄骨鉄筋コンクリート造・鉄筋コンクリート造・鉄骨造・コンクリートブロック造のいずれでもない建築物の床面積の合計。新築・増築・改築を合わせて数える。",
  "note": "値は建築工事届をもとにした着工ベースで、建物がある地域で数える。市区町村の値は2011年度から。合併前の旧市町村の値は載せていないため、市区町村の合計は都道府県の値と一致しないことがある。",
  "unit": "m²",
  "category": "construction",
  "surveyId": "housing-starts-statistics",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119730",
    "cdTab": "13",
    "cdCat01": "17",
    "cdCat02": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119730"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004019380",
    "cdTab": "13",
    "cdCat01": "17",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019380"
  },
  "supplementalSources": [
    {
      "years": [
        1988,
        1989,
        1990,
        1991,
        1992,
        1993,
        1994,
        1995,
        1996,
        1997,
        1998,
        1999,
        2000,
        2001,
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119709",
        "cdTab": "13",
        "cdCat01": "17",
        "cdCat02": "11",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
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
        "statsDataId": "0003117546",
        "cdTab": "13",
        "cdCat01": "17",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003117546"
      },
      "reason": "市区町村の2019年度以前の値を、同じ項目・同じ単位の前の回の表から補う (県内の市区町村の合計が都道府県の値とつながることを確認)",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1988,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "m²/10万人",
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
