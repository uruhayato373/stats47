import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netMigrationAged65Plus: MetricConfig = {
  "key": "net-migration-aged-65-plus",
  "title": "転入超過数",
  "subtitle": "65歳以上",
  "description": "1年間に他の市区町村から転入した65歳以上の人数から、他の市区町村へ転出した人数を引いた値。0より大きければ転入のほうが多い。",
  "note": "国内の移動だけを数え、国外からの転入と国外への転出は含まない。外国人を含む。都道府県の値は、県内の市区町村どうしの移動が打ち消し合うので、県をまたぐ移動の差になる。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003419945",
    "cdCat01": "401",
    "cdCat02": "0",
    "cdCat03": "60000",
    "cdTab": "04",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003419945"
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420482",
        "cdTab": "04",
        "cdCat02": "0",
        "cdCat03": "60000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "214",
            "215",
            "216",
            "217",
            "218",
            "402"
          ]
        },
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420482",
        "cdTab": "04",
        "cdCat02": "0",
        "cdCat03": "60000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "214",
            "215",
            "216",
            "217",
            "218",
            "402"
          ]
        },
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420482",
        "cdTab": "04",
        "cdCat02": "0",
        "cdCat03": "60000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "214",
            "215",
            "216",
            "217",
            "218",
            "402"
          ]
        },
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420482",
        "cdTab": "04",
        "cdCat02": "0",
        "cdCat03": "60000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "214",
            "215",
            "216",
            "217",
            "218",
            "402"
          ]
        },
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420482",
        "cdTab": "04",
        "cdCat02": "0",
        "cdCat03": "60000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "214",
            "215",
            "216",
            "217",
            "218",
            "402"
          ]
        },
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420482",
        "cdTab": "04",
        "cdCat02": "0",
        "cdCat03": "60000",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "214",
            "215",
            "216",
            "217",
            "218",
            "402"
          ]
        },
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003461889",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdCat03": "401",
        "cdTab": "04",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003461889"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003419945",
    "cdCat01": "401",
    "cdCat02": "0",
    "cdCat03": "60000",
    "cdTab": "04",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003419945"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2014,
    "to": 2025
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "zero",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "resident-registry-migration-report",
  "isActive": true,
};
