import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inPrefectureMachineryInstallationPrimeCompletedConstruction: MetricConfig = {
  "key": "in-prefecture-machinery-installation-prime-completed-construction",
  "title": "県内で施工された機械装置などの工事の元請完成工事高",
  "description": "都道府県内で施工され、その年度に完成した元請の機械装置などの工事の金額。",
  "note": "建設業の許可を受けた業者が対象で、工事を施工した都道府県で数える。遡って集計し直した表の値で、2019年度以前の表とは水準が大きく違うためつなげていない。",
  "unit": "百万円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017140",
    "cdTab": "380",
    "cdCat01": "150",
    "cdCat02": "110",
    "cdCat03": "100",
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017140"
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
