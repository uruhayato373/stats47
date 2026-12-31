import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryCooperativeLossMakingShare: MetricConfig = {
  "key": "fishery-cooperative-loss-making-share",
  "title": "赤字の漁協の割合",
  "description": "沿海の漁協のうち、その年度の決算が損失だった組合の割合。",
  "note": "組合の数が少ない県では1組合の違いで大きく動く。海沿いの地区を持つ出資制の漁業協同組合(沿海地区出資漁協)の集計。海のない県は含まれず、合併で1県1漁協の県もある。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004044096",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1014"
      ],
      "denominatorCodes": [
        "1013",
        "1014",
        "1015"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004044096"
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
        "statsDataId": "0002123728",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1014"
          ],
          "denominatorCodes": [
            "1013",
            "1014",
            "1015"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002123728"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002122431",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1014"
          ],
          "denominatorCodes": [
            "1013",
            "1014",
            "1015"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002122431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001996488",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1014"
          ],
          "denominatorCodes": [
            "1013",
            "1014",
            "1015"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001996488"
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
        "statsDataId": "0003404327",
        "cdCat02": "100",
        "cdTab": "0100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100",
            "110",
            "120"
          ]
        },
        "displayName": "都道府県知事認可漁業協同組合の職員に関する一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404327"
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
    "colorScheme": "interpolateReds",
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
