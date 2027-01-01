import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const heartFailureDeathCount: MetricConfig = {
  "key": "heart-failure-death-count",
  "title": "心不全による死亡者数",
  "description": "人口動態調査の死因簡単分類で、死因が「心不全」に分類された人の数。",
  "note": "亡くなった人の住所がある都道府県で数えた日本人の実数。年齢構成の違いは調整していない。2017年に死因の分類の基準が変わったため、2016年以前との比較には注意する。1995・2000・2005・2010年は、その年の4月から翌年3月までに亡くなった15歳以上の人の数。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411701",
    "cdCat02": "09207"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003412081",
    "cdCat01": "00100",
    "cdCat02": "Se20",
    "cdTab": "10100",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412081"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404310",
        "cdTab": "20200",
        "cdCat03": "0770",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404310"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404510",
        "cdTab": "20200",
        "cdCat03": "0770",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404510"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404314",
        "cdTab": "20200",
        "cdCat03": "0770",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404314"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404316",
        "cdTab": "20200",
        "cdCat03": "0770",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "人口動態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404316"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1995,
      2000,
      2005,
      2010,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
