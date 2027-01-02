import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const steelReinforcedConcreteStructureBuildingFloorAreaStarts: MetricConfig = {
  "key": "steel-reinforced-concrete-structure-building-floor-area-starts",
  "title": "鉄骨鉄筋コンクリート造の建築物の着工床面積",
  "description": "構造が鉄骨鉄筋コンクリート造の建物の、着工した床面積の合計。住宅と住宅以外の両方を含む。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。市区町村の値は2011年度から。合併前の旧市町村の値は載せていないため、市区町村の合計は都道府県の値と一致しないことがある。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119730",
    "cdTab": "13",
    "cdCat01": "13",
    "cdCat02": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119730"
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
        "cdCat01": "13",
        "cdCat02": "11",
        "cdTab": "13",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119768",
        "cdCat01": "13",
        "cdCat02": "11",
        "cdTab": "13",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119768"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "cdCat01": "13",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003117546"
      },
      "reason": "市区町村の2019年度以前の値を、同じ項目・同じ単位の前の回の表から補う (県内の市区町村の合計が都道府県の値とつながることを確認)",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1988,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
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
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004019380",
    "cdTab": "13",
    "cdCat01": "13",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019380"
  }
};
