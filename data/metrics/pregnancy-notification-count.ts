import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pregnancyNotificationCount: MetricConfig = {
  "isActive": true,
  "key": "pregnancy-notification-count",
  "title": "妊娠の届出数",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010109",
    "cdCat01": "I2201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004065622",
    "cdCat01": "100",
    "cdTab": "470",
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065622"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044989",
        "cdCat01": "100",
        "cdTab": "470",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044989"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027754",
        "cdCat01": "100",
        "cdTab": "470",
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027754"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
