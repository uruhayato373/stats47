import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const logProductionEntrustedShare: MetricConfig = {
  "key": "log-production-entrusted-share",
  "title": "丸太生産のうち請負や立木買いの割合",
  "description": "林業経営体が生産した丸太のうち、他人の山の伐採を請け負ったり立ち木を買って生産した量の割合。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。経営体の所在地で集計する。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926093",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "006"
      ],
      "denominatorCodes": [
        "002"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926093"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072894",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1006"
      ],
      "denominatorCodes": [
        "1002"
      ]
    },
    "areaTables": "agri-census-2020-54",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072894"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [2010, 2015],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168878",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "002"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061405",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "002"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061405"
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
