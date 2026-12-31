import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inPrefecturePublicConstructionShare: MetricConfig = {
  "key": "in-prefecture-public-construction-share",
  "title": "県内の元請工事に占める公共工事の割合",
  "description": "都道府県内で施工された元請完成工事高のうち、公共が発注した工事が占める割合。",
  "note": "建設業の許可を受けた業者が対象で、工事を施工した都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004016774",
    "cdTab": "380",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004016774"
  },
  "denominator": "none",
  "surveyId": "construction-orders-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
