import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const weekdayWakeBefore6Ratio: MetricConfig = {
  "key": "weekday-wake-before-6-ratio",
  "title": "平日の朝6時前に起きる人の割合",
  "description": "平日に起床した人のうち、起床時刻が6時より前の人の割合です。",
  "note": "10歳以上を対象にした標本調査の推計値で、時刻は15分ごとの区分を合計しています。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457780",
    "cdTab": "202113A12",
    "cdCat01": "1",
    "cdCat02": "99000",
    "cdCat03": "0",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457780"
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003199228",
        "cdTab": "2016A12",
        "cdCat01": "1",
        "cdCat03": "0",
        "cdCat05": "0",
        "axisSum": {
          "axis": "cat06",
          "codes": [
            "H1201",
            "H1202",
            "H1203",
            "H1204",
            "H1205",
            "H1206",
            "H1207",
            "H1208",
            "H1209"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003199228"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066865",
        "cdCat02": "00100",
        "cdCat03": "001",
        "cdCat04": "002",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013",
            "014"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066865"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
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
  "isActive": true,
};
