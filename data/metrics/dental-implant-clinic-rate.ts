import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalImplantClinicRate: MetricConfig = {
  "key": "dental-implant-clinic-rate",
  "title": "インプラント手術をする歯科診療所の割合",
  "subtitle": "歯科診療所に占める割合",
  "description": "インプラント手術を行っている歯科診療所が、歯科診療所全体に占める割合。",
  "note": "2023年10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024925",
    "cdTab": "30",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024925"
  },
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "medical-facility-survey",
  "isActive": true,
};
