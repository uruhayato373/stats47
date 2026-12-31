import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const subcontractCompletedConstructionShare: MetricConfig = {
  "key": "subcontract-completed-construction-share",
  "title": "完成工事高に占める下請工事の割合",
  "description": "建設業者の完成工事高のうち、下請として施工した工事が占める割合。",
  "note": "建設業の許可を受けた業者が対象で、工事の場所ではなく業者の所在地の都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017121",
    "cdTab": "380",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat05": "100",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "170"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017121"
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
