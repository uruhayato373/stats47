import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestDisasterPreventionResearcherCount: MetricConfig = {
  "key": "forest-disaster-prevention-researcher-count",
  "title": "森林の働きと防災を専門とする研究者数",
  "description": "都道府県の農林水産の試験研究機関で、森林の働きと防災を専門とする研究職員の数。",
  "note": "都道府県が設置する農林水産の試験研究機関の分。国や大学の研究機関は含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003362716",
    "cdTab": "140",
    "cdCat01": "380",
    "displayName": "農林水産関係試験研究機関基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003362716"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001794927",
        "cdCat02": "028",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001794927"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003420919",
        "cdTab": "140",
        "cdCat01": "380",
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003420919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001910049",
        "cdCat02": "028",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001910049"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002001567",
        "cdCat02": "1028",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002001567"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002069592",
        "cdCat02": "1028",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002069592"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002120980",
        "cdCat02": "1028",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002120980"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004047203",
        "cdCat02": "1028",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農林水産関係試験研究機関基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004047203"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "agricultural-research-institute-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "yearFormat": "fiscal",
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
  "isActive": true
};
