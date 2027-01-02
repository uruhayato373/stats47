import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentForeignerPopulation: MetricConfig = {
  "key": "resident-foreigner-population",
  "title": "在留外国人数",
  "subtitle": "総数",
  "unit": "人",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A3200",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2012,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003147283",
    "cdTab": "101",
    "cdCat01": "000",
    "displayName": "在留外国人統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003147283"
  },
  "cityYearExclusions": [
    {
      "years": [
        2013,
        2014,
        2015,
        2016,
        2017
      ],
      "kind": "cadence-alignment",
      "reason": "市区町村の表は6月末と12月末の値を同じ表に持つ。2013〜2016年は取り込みが12月末を選べず、2017年は6月末の値しか無いため、年末の値だけがある2012年を載せる"
    }
  ]
};
