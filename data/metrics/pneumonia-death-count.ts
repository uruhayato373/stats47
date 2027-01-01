import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pneumoniaDeathCount: MetricConfig = {
  "key": "pneumonia-death-count",
  "title": "肺炎による死亡者数",
  "subtitle": "総数",
  "note": "2017年に死因の分類の規則が変わり、肺炎の死亡数が減る方向に動いた。2016年以前とはそのまま比べられない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412078",
    "cdCat01": "00100",
    "cdCat03": "10200",
    "cdCat02": "00100",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003412081",
    "cdCat01": "00100",
    "cdCat02": "Se26",
    "cdTab": "10100",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412081"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "人/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "人/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "groupKey": "pneumonia-death-count",
  "isActive": true,
};
