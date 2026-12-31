import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryCooperativeYoungEmployeeShare: MetricConfig = {
  "key": "fishery-cooperative-young-employee-share",
  "title": "漁協の職員に占める30歳未満の割合",
  "description": "漁業協同組合の職員のうち30歳未満の人の割合。",
  "note": "海沿いの地区を持つ出資制の漁業協同組合(沿海地区出資漁協)の調査票を出した組合の集計。海のない県は含まれない。組合が少ない県は値が大きく振れる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0002123693",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1005",
        "1008"
      ],
      "denominatorCodes": [
        "1002"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002123693"
  },
  "denominator": "none",
  "surveyId": "fishery-cooperative-staff-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001996450",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005",
            "1008"
          ],
          "denominatorCodes": [
            "1002"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001996450"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404519",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "140",
            "170"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404519"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2018,
      2020,
      2022
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
