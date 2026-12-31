import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const spontaneousStillbirthRate: MetricConfig = {
  "key": "spontaneous-stillbirth-rate",
  "title": "自然死産率",
  "description": "出産数 (出生数と死産数の合計) 千当たりの自然死産の胎数。",
  "note": "死産は妊娠満12週以後の死児の出産。人工妊娠中絶などの人工死産は含まない。住所がある都道府県で数えた日本における日本人が対象。",
  "unit": "出産千対",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411801",
    "cdTab": "10230",
    "cdCat01": "00110",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411801"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1950,
      1955,
      1960,
      1965,
      1970,
      1975,
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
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
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
