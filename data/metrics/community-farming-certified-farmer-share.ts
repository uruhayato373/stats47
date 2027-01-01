import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingCertifiedFarmerShare: MetricConfig = {
  "key": "community-farming-certified-farmer-share",
  "title": "認定農業者が参加する集落営農の割合",
  "description": "集落営農のうち、市町村が経営改善の計画を認めた農業者 (認定農業者) が参加している組織の割合。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001871515",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "010"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001871515"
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
        "statsDataId": "0003427247",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003427247"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321244",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321244"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217800",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "009"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217800"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003369965",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "220"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003369965"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003365848",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "220"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003365848"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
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
