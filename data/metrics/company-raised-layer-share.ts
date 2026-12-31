import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companyRaisedLayerShare: MetricConfig = {
  "key": "company-raised-layer-share",
  "title": "採卵鶏のうち会社が飼っている割合",
  "description": "採卵鶏の成鶏めすの羽数のうち、会社が経営する所の羽数の割合。",
  "note": "成鶏めすが1,000羽未満の戸は調査の対象外。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003274470",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "003"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003274470"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003177982",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003,
        2006,
        2007,
        2008,
        2009,
        2011,
        2012,
        2013,
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238260",
        "cdTab": "180",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238260"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218130",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218130"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "畜産統計調査の採卵鶏の経営組織別の県別の表は2018年調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2006,
      2007,
      2008,
      2009,
      2011,
      2012,
      2013,
      2014,
      2016,
      2017,
      2018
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
