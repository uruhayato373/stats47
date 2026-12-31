import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilerShipmentCount: MetricConfig = {
  "key": "broiler-shipment-count",
  "title": "ブロイラーの出荷羽数",
  "description": "肉用に育てた若鶏（ブロイラー）の1年間の出荷羽数。",
  "note": "調査年の2月1日までの1年間の出荷。年間の出荷羽数が3,000羽以上の飼養者を対象にした調査。2024年の値では、出荷のない秋田・東京・神奈川・富山・石川・大阪と、値が公表されない栃木・埼玉・滋賀・奈良は、順位に含まない。",
  "unit": "千羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004041881",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004041881"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002115790",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002115790"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017759",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017759"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001923952",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001923952"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001871807",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001871807"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003274476",
        "cdCat01": "002",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003274476"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218136",
        "cdCat01": "002",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996,
        1997,
        1998,
        1999,
        2000,
        2001,
        2002,
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001882577",
        "cdCat02": "001",
        "areaTables": "broiler-processing",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001882577"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      1997,
      1998,
      1999,
      2000,
      2001,
      2002,
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2017,
      2018,
      2019,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
