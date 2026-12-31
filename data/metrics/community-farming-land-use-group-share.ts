import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityFarmingLandUseGroupShare: MetricConfig = {
  "key": "community-farming-land-use-group-share",
  "title": "農地の使い方を話し合う団体がある集落の集落営農の割合",
  "description": "集落営農のうち、構成する集落の中に、農地の使い方を地権者らで決める団体 (農用地利用改善団体) がある組織の割合。",
  "note": "集落営農は、集落を単位に農家が共同で農業生産に取り組む組織。毎年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001871510",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "002"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001871510"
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
        "statsDataId": "0003427242",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "002"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003427242"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003370154",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003370154"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321239",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321239"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217777",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217777"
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
        "statsDataId": "0003369962",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "集落営農実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003369962"
      },
      "areaRemap": "single-prefecture-region",
      "entities": ["prefecture"],
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
