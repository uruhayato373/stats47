import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inPrefectureWorkingContractorCount: MetricConfig = {
  "key": "in-prefecture-working-contractor-count",
  "title": "県内で工事を施工した建設業者の数",
  "description": "その年度に都道府県内で元請の工事を施工した建設業者の数。県外に本社のある業者も含む。",
  "note": "建設業の許可を受けた業者が対象で、工事を施工した都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。1つの業者が複数の県で施工すると、県ごとに数えられる。",
  "unit": "業者",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017139",
    "cdTab": "100",
    "cdCat01": "100",
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017139"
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
