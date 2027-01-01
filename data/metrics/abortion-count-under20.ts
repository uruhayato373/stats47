import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const abortionCountUnder20: MetricConfig = {
  "key": "abortion-count-under20",
  "title": "20歳未満の人工妊娠中絶の件数",
  "description": "医師などから届出のあった人工妊娠中絶のうち、20歳未満の人の件数。",
  "note": "手術を受けた場所の都道府県で数える。",
  "unit": "件",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066900",
    "cdTab": "1650",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "Y_LE12",
        "Y13",
        "Y14",
        "Y15",
        "Y16",
        "Y17",
        "Y18",
        "Y19"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066900"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048062",
        "cdTab": "1650",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "Y_LE12",
            "Y13",
            "Y14",
            "Y15",
            "Y16",
            "Y17",
            "Y18",
            "Y19"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048062"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026887",
        "cdTab": "1650",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "Y_LE12",
            "Y13",
            "Y14",
            "Y15",
            "Y16",
            "Y17",
            "Y18",
            "Y19"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026887"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
    "isCalculated": false
  },
  "isActive": true
};
