import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const restaurantsEstablishmentCensus: MetricConfig = {
  "isActive": true,
  "key": "restaurants-establishment-census",
  "title": "飲食店数",
  "subtitle": "事業所・企業統計調査結果",
  "unit": "事業所",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H6102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005450",
        "cdCat02": "549",
        "cdCat01": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -2
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005450"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "事業所/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
