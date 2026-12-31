import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const productionForestryCooperativePlantedForestShare: MetricConfig = {
  "key": "production-forestry-cooperative-planted-forest-share",
  "title": "生産森林組合の森林の人工林の割合",
  "description": "生産森林組合が経営する森林のうち、人工林の面積の割合。",
  "note": "生産森林組合（組合員が森林を出資し共同で経営する組合）のうち調査票を出した組合の集計。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043688",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1014"
      ],
      "denominatorCodes": [
        "1012"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林組合一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043688"
  },
  "denominator": "none",
  "surveyId": "forest-owners-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111307",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1014"
          ],
          "denominatorCodes": [
            "1012"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111307"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002065886",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1014"
          ],
          "denominatorCodes": [
            "1012"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002065886"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006713",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1014"
          ],
          "denominatorCodes": [
            "1012"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006713"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2023
  },
  "yearFormat": "fiscal",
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
