import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hillyAreaDirectPaymentArea: MetricConfig = {
  "key": "hilly-area-direct-payment-area",
  "title": "中山間地域の直接支払の交付面積",
  "subtitle": "協定にもとづく農用地",
  "description": "傾斜の多い地域で農業を続ける協定を結び、交付金の対象になった農用地の面積。",
  "note": "東京は交付の実績がなく、値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047215",
    "cdCat02": "1030",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "中山間地域等直接支払制度の実施状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047215"
  },
  "supplementalSources": [
    {
      "years": [2014, 2015],
      "source": {
        "kind": "estat",
        "statsDataId": "0003360280",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003360280"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003360449",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003360449"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001672365",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001672365"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001723721",
        "cdCat01": "001",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001723721"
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
        "cdCat02": "1030",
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
        "cdCat02": "1023",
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
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001923463",
        "cdCat02": "001",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001923463"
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
        "cdCat02": "1030",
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
        "statsDataId": "0003418876",
        "cdTab": "110",
        "cdCat01": "100",
        "displayName": "中山間地域等直接支払制度の実施状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003418876"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
  "yearFormat": "fiscal",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
