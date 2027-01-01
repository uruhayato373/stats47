import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const housingAgencyFinancedHousingStarts: MetricConfig = {
  "key": "housing-agency-financed-housing-starts",
  "title": "住宅金融支援機構の融資を使う住宅の着工戸数",
  "description": "着工した新設住宅のうち、住宅金融支援機構の融資を使う住宅の戸数。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114540",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat02": "11",
    "cdCat03": "14",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114540"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003114522",
    "cdCat01": "10",
    "cdCat02": "14",
    "cdCat04": "10",
    "cdTab": "19",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114522"
  },
  "supplementalSources": [
    {
      "years": [
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019,
        2020,
        2021,
        2022,
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003114522",
        "cdCat01": "11",
        "cdCat02": "14",
        "cdCat04": "11",
        "cdTab": "19",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114522"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2011,
    "to": 2024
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
        "unit": "戸/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
