import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hillyAreaDirectPaymentAmount: MetricConfig = {
  "key": "hilly-area-direct-payment-amount",
  "title": "中山間地域の直接支払の交付金額",
  "description": "中山間地域等直接支払制度で交付された金額です。傾斜地などの条件が不利な農地を、協定にもとづいて維持する活動が対象です。",
  "note": "東京都は交付の実績がなく、値がありません。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047215",
    "cdCat02": "1080",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "中山間地域等直接支払制度の実施状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047215"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001672369",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001672369"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001723725",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001723725"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002079203",
        "cdCat02": "1080",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002079203"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004047215",
        "cdCat02": "1077",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004047215"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2014, 2015],
      "source": {
        "kind": "estat",
        "statsDataId": "0003360284",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003360284"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003360453",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003360453"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001923467",
        "cdCat02": "001",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001923467"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002001041",
        "cdCat02": "1080",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002001041"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003418880",
        "cdTab": "150",
        "cdCat01": "100",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003418880"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "hilly-area-direct-payment-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 2,
    "displayUnit": "億円"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
