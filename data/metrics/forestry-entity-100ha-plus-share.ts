import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryEntity100haPlusShare: MetricConfig = {
  "key": "forestry-entity-100ha-plus-share",
  "title": "山林を100ha以上持つ林業経営体の割合",
  "description": "林業経営体のうち、保有する山林が100ヘクタール以上のものの割合。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926086",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "010",
        "011",
        "012"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926086"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926086",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "022",
            "023",
            "024"
          ],
          "denominatorCodes": [
            "013"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926086"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061402",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010",
            "011",
            "012"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061402"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061402",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010",
            "011",
            "012"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061402"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
