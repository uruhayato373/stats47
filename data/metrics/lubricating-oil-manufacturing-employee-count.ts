import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lubricatingOilManufacturingEmployeeCount: MetricConfig = {
  "key": "lubricating-oil-manufacturing-employee-count",
  "title": "潤滑油・グリース製造業の従業者数",
  "description": "産業小分類「潤滑油・グリース製造業」の民営事業所で働く人の数。",
  "note": "働いている場所の都道府県で数える。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。該当する事業所が無い県は0。",
  "unit": "人",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005689",
    "cdTab": "113-2021",
    "cdCat01": "172",
    "cdCat02": "1",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005689"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218645",
        "cdTab": "833",
        "cdCat03": "04430",
        "cdCat01": "000",
        "cdCat02": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218645"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003353932",
        "cdTab": "189",
        "cdCat01": "1330",
        "cdCat02": "001",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353932"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090063",
        "cdTab": "005",
        "cdCat02": "5190",
        "cdCat01": "000",
        "cdCat03": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040853",
        "cdCat01": "110",
        "cdCat02": "013",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040853"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040709",
        "cdCat01": "115",
        "cdCat02": "004",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1981
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040051",
        "cdCat01": "118",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040051"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture"
  ],
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "次の回からは、値のある県が5県に満たないか、この業種の県別の値が無い"
  },
  "years": {
    "years": [
      1981,
      1986,
      1994,
      2012,
      2014,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
  "subtitle": "総数"
};
