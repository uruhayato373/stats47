import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bambooShootProduction: MetricConfig = {
  "key": "bamboo-shoot-production",
  "title": "たけのこの生産量",
  "description": "1年間に生産されたたけのこの重さ。",
  "note": "林野庁「特用林産基礎資料」の値。ねまがりたけは含まない。生産の報告がない県は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042782",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産基礎資料",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042782"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002114825",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002114825"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003446999",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003446999"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003290694",
        "cdCat01": "001",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003290694"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001784585",
        "cdCat02": "001",
        "cdCat03": "001",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001784585"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874327",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874327"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017118",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017118"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002065143",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "特用林産物生産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002065143"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "special-forest-products-statistics",
  "isActive": true,
};
