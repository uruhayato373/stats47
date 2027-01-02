import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureForestryFisheryBuildingFloorAreaStarts: MetricConfig = {
  "key": "agriculture-forestry-fishery-building-floor-area-starts",
  "title": "農林水産業の建物の着工床面積",
  "description": "年度中に工事が始まった農林水産業用建築物の床面積の合計。",
  "note": "年度 (4月〜翌3月) の合計。新築・増築・改築を合わせた値。大きな建物が1棟着工するだけで、その年度の値が大きく増える。市区町村の値は2011年度から。合併前の旧市町村の値は載せていないため、市区町村の合計は都道府県の値と一致しないことがある。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003117503",
    "cdTab": "13",
    "cdCat01": "11",
    "cdCat02": "30",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117503"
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
        "cdCat01": "11",
        "cdCat02": "21",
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
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119730",
        "cdTab": "13",
        "cdCat01": "11",
        "cdCat02": "30",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119730"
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
        "statsDataId": "0003114493",
        "cdCat01": "11",
        "cdCat02": "30",
        "cdTab": "13",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114493"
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
        "statsDataId": "0003117502",
        "cdTab": "13",
        "cdCat01": "30",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003117502"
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
        "decimalPlaces": 0
      }
    ]
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004019381",
    "cdTab": "13",
    "cdCat01": "30",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019381"
  }
};
