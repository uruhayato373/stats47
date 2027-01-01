import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const containerizedSeaborneCargo: MetricConfig = {
  "key": "containerized-seaborne-cargo",
  "title": "コンテナで運ばれる海上貨物の量",
  "description": "県内の港で積み降ろした貨物のうち、コンテナで運んだ分の量。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。輸出、輸入、移出、移入の合計。",
  "unit": "t",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130793",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat03": "110",
    "displayName": "港湾調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130793"
  },
  "denominator": "none",
  "surveyId": "port-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2019, 2020, 2021, 2022, 2023]},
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
