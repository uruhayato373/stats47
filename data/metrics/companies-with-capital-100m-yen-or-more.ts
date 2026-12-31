import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWithCapital100mYenOrMore: MetricConfig = {
  "key": "companies-with-capital-100m-yen-or-more",
  "title": "資本金1億円以上の会社の数",
  "description": "資本金が1億円以上の会社企業の数。",
  "note": "本社の所在地の都道府県で数える。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004028864",
    "cdTab": "202-2024",
    "cdCat01": "AR",
    "cdCat02": "0",
    "cdCat03": "00",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "07",
        "08",
        "09",
        "10"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004028864"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003111179",
        "cdTab": "040",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003111179"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032665",
        "cdTab": "040",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "007",
            "008",
            "009",
            "010"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032665"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2009,
      2014,
      2024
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
        "unit": "社/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
