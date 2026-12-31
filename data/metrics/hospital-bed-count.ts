import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalBedCount: MetricConfig = {
  "key": "hospital-bed-count",
  "title": "病院病床数",
  "subtitle": "6月末現在・全病床",
  "description": "病院報告における各年6月末現在の病院病床数。精神病床、感染症病床、結核病床、療養病床、一般病床を含む全病床の合計。",
  "unit": "床",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004045406",
    "cdTab": "280",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "病院報告",
    "url": "https://www.mhlw.go.jp/toukei/saikin/hw/byouin/m24/dl/9912kekka.pdf",
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004029025",
        "cdTab": "280",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029025"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024165",
        "cdTab": "280",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024165"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019977",
        "cdTab": "280",
        "cdCat01": "100",
        "cdCat02": "100",
        "displayName": "病院報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019977"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2021,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
        "unit": "床/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "床/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "groupKey": "hospital-bed-count",
  "isActive": true,
};
