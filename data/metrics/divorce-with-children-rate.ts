import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceWithChildrenRate: MetricConfig = {
  "key": "divorce-with-children-rate",
  "title": "子どものいる夫婦の離婚の割合",
  "description": "離婚した夫婦のうち、親権を行う子 (未成年の子) がいた夫婦の割合。",
  "note": "日本における日本人の離婚届を、夫の住所がある都道府県で数える。2022年に成年年齢が18歳になり、親権を行う子の範囲が変わった。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412072",
    "cdCat02": "00100",
    "cdCat03": "00100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00140",
        "00150",
        "00170",
        "00180",
        "00200",
        "00210",
        "00220",
        "00230",
        "00240",
        "00250"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412072"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
