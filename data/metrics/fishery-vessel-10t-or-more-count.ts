import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryVessel10tOrMoreCount: MetricConfig = {
  "key": "fishery-vessel-10t-or-more-count",
  "title": "10トン以上の動力漁船の隻数",
  "description": "海面漁業の経営体が持つ動力漁船のうち、10トン以上の船の数。",
  "note": "海に面した39都道府県が対象。",
  "unit": "隻",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002145016",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1009",
        "1010",
        "1011",
        "1012",
        "1013",
        "1014",
        "1015",
        "1016",
        "1017",
        "1018",
        "1019"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002145016"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001828549",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "009",
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "019"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001828549"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003262281",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "19",
            "20",
            "21",
            "22",
            "23",
            "24",
            "25",
            "26",
            "27",
            "28",
            "29"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003262281"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003114775",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "19",
            "20",
            "21",
            "22",
            "23",
            "24",
            "25",
            "26",
            "27",
            "28",
            "29"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114775"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122604",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "19",
            "20",
            "21",
            "22",
            "23",
            "24",
            "25",
            "26",
            "27",
            "28",
            "29"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122604"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2008,
      2013,
      2018,
      2023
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "隻/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
