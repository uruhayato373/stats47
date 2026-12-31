import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionTemporaryDayWorkerCount: MetricConfig = {
  "key": "construction-temporary-day-worker-count",
  "title": "建設業者の臨時・日雇の労働者数",
  "description": "建設業者の建設部門で、臨時や日雇で働く人の数。",
  "note": "建設業の許可を受けた業者が対象で、工事の場所ではなく業者の所在地の都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。",
  "unit": "人",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017122",
    "cdTab": "110",
    "cdCat01": "170",
    "cdCat04": "100",
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017122"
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
      }
    ]
  },
  "isActive": true
};
