import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const precisionMedicalInstrumentSeaborneCargo: MetricConfig = {
  "key": "precision-medical-instrument-seaborne-cargo",
  "title": "測量・光学・医療用機械の海上出入貨物量",
  "description": "県内の港で積み降ろした測量・光学・医療用機械の量。輸出、輸入、国内の移出と移入の合計。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。",
  "unit": "t",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130739",
    "cdCat01": "04263",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "110",
        "120",
        "130",
        "140"
      ]
    },
    "displayName": "港湾調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130739"
  },
  "denominator": "none",
  "surveyId": "port-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2006,
      2007,
      2011,
      2012,
      2014,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2023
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
        "unit": "t/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
