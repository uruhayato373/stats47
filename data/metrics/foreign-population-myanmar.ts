import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignPopulationMyanmar: MetricConfig = {
  "key": "foreign-population-myanmar",
  "title": "外国人人口",
  "subtitle": "ミャンマー",
  "description": "県内に住むミャンマー国籍の人の数。",
  "note": "国勢調査に回答した人の集計で、国籍が分からない人がいるため在留外国人統計の人数とは一致しない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066049",
    "cdCat02": "114",
    "cdCat01": "0",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066049"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445217",
        "cdCat03": "1114",
        "cdCat01": "0",
        "cdCat02": "00",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445217"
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
        "statsDataId": "0003197621",
        "cdCat02": "0630",
        "cdCat01": "0000",
        "cdCat03": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003197621"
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
        "statsDataId": "0000033606",
        "cdCat01": "000",
        "cdCat02": "T01",
        "cdCat03": "017",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033606"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070627",
        "cdCat03": "240",
        "cdCat01": "000",
        "cdCat02": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070627"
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
        "statsDataId": "0003004435",
        "cdCat01": "015",
        "cdCat02": "000",
        "cdCat03": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004435"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2000,
      2005,
      2010,
      2015,
      2020,
      2025
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
