import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const scaffoldingEarthworkConcreteContractorCount: MetricConfig = {
  "key": "scaffolding-earthwork-concrete-contractor-count",
  "title": "とび・土工・コンクリート工事業の建設業者数",
  "description": "建設業の許可業者のうち、業種がとび・土工・コンクリート工事業の業者の数。",
  "note": "建設業の許可を受けた業者が対象で、工事の場所ではなく業者の所在地の都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。",
  "unit": "業者",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017126",
    "cdTab": "100",
    "cdCat03": "220",
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017126"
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
        "unit": "業者/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
