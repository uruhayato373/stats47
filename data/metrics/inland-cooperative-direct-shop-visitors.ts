import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inlandCooperativeDirectShopVisitors: MetricConfig = {
  "key": "inland-cooperative-direct-shop-visitors",
  "title": "川や湖の漁協の直売所の利用者数",
  "description": "内水面の漁業協同組合が関係する水産物直売所の延べ利用者数。",
  "note": "内水面（川や湖）の漁業協同組合が対象。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003123757",
    "cdTab": "141",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003123757"
  },
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124175",
        "cdTab": "141",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124175"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422151",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "except-okinawa"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422151"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004030996",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004030996"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "fishery-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013,
      2018,
      2023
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
  "isActive": true
};
