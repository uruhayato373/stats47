import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignResidentAverageAge: MetricConfig = {
  "key": "foreign-resident-average-age",
  "title": "外国人の平均年齢",
  "description": "県内に住む外国人の年齢の平均。",
  "note": "年齢が分からない人は除いて計算する。",
  "unit": "歳",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066050",
    "cdTab": "2025_38",
    "cdCat02": "1",
    "cdCat01": "0",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066050"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003153680",
    "cdCat01": "00710",
    "cdCat02": "1500",
    "cdCat03": "0000",
    "cdCat04": "0000",
    "cdTab": "204",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003153680"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445247",
        "cdTab": "2020_38",
        "cdCat02": "1",
        "cdCat01": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445247"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003153680",
        "cdCat01": "00710",
        "cdCat02": "1500",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003153680"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
