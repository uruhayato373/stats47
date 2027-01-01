import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryEntityCorporationShare: MetricConfig = {
  "key": "forestry-entity-corporation-share",
  "title": "林業経営体のうち法人の割合",
  "description": "林業経営体のうち、会社や森林組合などの法人の割合。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926083",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "004"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926083"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926083",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "008"
          ],
          "denominatorCodes": [
            "005"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072843",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1012"
      ],
      "denominatorCodes": [
        "1009"
      ]
    },
    "areaTables": "agri-census-2020-03",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072843"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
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
