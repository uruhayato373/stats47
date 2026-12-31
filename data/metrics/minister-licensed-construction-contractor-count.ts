import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ministerLicensedConstructionContractorCount: MetricConfig = {
  "key": "minister-licensed-construction-contractor-count",
  "title": "国土交通大臣の許可を受けた建設業者の数",
  "description": "2つ以上の都道府県に営業所を置き、国土交通大臣の許可を受けている建設業者の数。",
  "note": "建設業の許可を受けた業者が対象で、工事の場所ではなく業者の所在地の都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。",
  "unit": "業者",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017120",
    "cdTab": "100",
    "cdCat03": "110",
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017120"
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
