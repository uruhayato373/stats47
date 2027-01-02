import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingValueAddedRatio: MetricConfig = {
  "key": "manufacturing-value-added-ratio",
  "title": "製造業の付加価値率",
  "description": "製造業の全事業所の粗付加価値額を製造品出荷額等で割った割合。出荷額のうち、原材料・燃料・電力などの投入を差し引いて事業所が生み出した価値がどれだけかを示す。",
  "note": "2025年経済構造実態調査（製造業事業所調査）の二次集計で、値は2024年1年間の実績。分子と分母は同じ表・同じ年の値で、小数1桁に丸めている。粗付加価値額か製造品出荷額等が秘匿の市区町村は値なしとして扱う。",
  "unit": "％",
  "category": "miningindustry",
  "surveyId": "economic-structure-survey",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068343",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "000004080080"
      ],
      "denominatorCodes": [
        "000004080070"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "compound-name",
      "separator": "_",
      "fields": [
        "time",
        "year",
        "area",
        "areaName",
        "class",
        "className"
      ],
      "classCode": "00"
    },
    "displayName": "経済構造実態調査（製造業事業所調査）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068343"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004068343",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "000004080080"
      ],
      "denominatorCodes": [
        "000004080070"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "compound-name",
      "separator": "_",
      "fields": [
        "time",
        "year",
        "area",
        "areaName",
        "class",
        "className"
      ],
      "classCode": "00"
    },
    "displayName": "経済構造実態調査（製造業事業所調査）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068343"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2024,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "subtitle": "総数"
};
