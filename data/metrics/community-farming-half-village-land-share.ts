import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingHalfVillageLandShare: MetricConfig = {
  "key": "community-farming-half-village-land-share",
  "title": "集落の耕地の半分以上を担う集落営農の割合",
  "description": "集落営農のうち、集落内の総耕地面積の50%以上を経営や農作業受託で担っている組織の割合。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001871529",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "003",
        "004",
        "005",
        "006",
        "007",
        "008"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "集落営農実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001871529"
  },
  "denominator": "none",
  "surveyId": "community-farming-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003427261",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003427261"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003370161",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "180",
            "190",
            "200",
            "210",
            "220",
            "250"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003370161"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2020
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
