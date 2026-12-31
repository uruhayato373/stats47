import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorceRateHusband50OrOlder: MetricConfig = {
  "key": "divorce-rate-husband-50-or-older",
  "title": "50歳以上で離婚した夫の割合",
  "description": "離婚した夫のうち、離婚届を出したときの年齢が50歳以上だった人の割合。",
  "note": "日本における日本人の離婚届を、夫の住所がある都道府県で数える。年齢不詳は分母に含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411958",
    "cdCat02": "00100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00630",
        "00640",
        "00650",
        "00660",
        "00670",
        "00690",
        "00700",
        "00710",
        "00720",
        "00730",
        "00740",
        "00750",
        "00760",
        "00770",
        "00780",
        "00790",
        "00800",
        "00810",
        "00820",
        "00830",
        "00840",
        "00850",
        "00860",
        "00870",
        "00880",
        "00890",
        "00900",
        "00910",
        "00920",
        "00930",
        "00940"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411958"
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
