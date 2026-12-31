import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallCount: MetricConfig = {
  "key": "public-hall-count",
  "title": "公民館数",
  "subtitle": "総数",
  "unit": "館",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225287",
    "cdCat01": "010",
    "displayName": "社会教育調査",
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079765",
        "cdCat02": "012",
        "cdTab": "320",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079765"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "館/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "館/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "groupKey": "education-facility-count",
  "isActive": true,
};
