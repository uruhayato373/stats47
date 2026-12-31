import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryCooperativeFemaleMemberShare: MetricConfig = {
  "key": "fishery-cooperative-female-member-share",
  "title": "漁協の正組合員の漁民に占める女性の割合",
  "description": "沿海の漁協の正組合員のうち個人の漁民に占める女性の割合。",
  "note": "海沿いの地区を持つ出資制の漁業協同組合(沿海地区出資漁協)の集計。海のない県は含まれず、合併で1県1漁協の県もある。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004044043",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1005"
      ],
      "denominatorCodes": [
        "1004"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004044043"
  },
  "denominator": "none",
  "surveyId": "fishery-cooperative-staff-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002123688",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1004"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002123688"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002122329",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1004"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002122329"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001996455",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1005"
          ],
          "denominatorCodes": [
            "1004"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001996455"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016,
        2017,
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404516",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "160"
          ],
          "denominatorCodes": [
            "150"
          ]
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404516"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2018,
      2020,
      2021,
      2022,
      2023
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
