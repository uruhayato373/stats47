import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignPopulationVietnam: MetricConfig = {
  "key": "foreign-population-vietnam",
  "title": "外国人人口",
  "subtitle": "ベトナム",
  "description": "国勢調査で国籍がベトナムの人の数です。",
  "note": "国籍が分からない人は含みません。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445246",
    "cdCat01": "0",
    "cdCat02": "106",
    "cdCat03": "00",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445246"
  },
  "supplementalSources": [
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066065",
        "cdCat02": "106",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat03": "00",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066065"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2025
    ]
  },
  "yearFormat": "calendar",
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
  "isActive": true,
};
