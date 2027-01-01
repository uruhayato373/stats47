import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const weekdayWake8OrLaterRatio: MetricConfig = {
  "key": "weekday-wake-8-or-later-ratio",
  "title": "平日の朝8時以降に起きる人の割合",
  "description": "平日に起床した人のうち、起床時刻が8時以降の人の割合です。",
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
        "18",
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
        "29",
        "30",
        "31",
        "32",
        "33",
        "34",
        "35",
        "36",
        "37",
        "38",
        "39",
        "40",
        "41",
        "42"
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
            "H1218",
            "H1219",
            "H1220",
            "H1221",
            "H1222",
            "H1223",
            "H1224",
            "H1225",
            "H1226",
            "H1227",
            "H1228",
            "H1229",
            "H1230",
            "H1231",
            "H1232",
            "H1233",
            "H1234",
            "H1235",
            "H1236",
            "H1237",
            "H1238",
            "H1239",
            "H1240",
            "H1241",
            "H1242"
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
            "023",
            "024",
            "025",
            "026",
            "027",
            "028",
            "029",
            "030",
            "031",
            "032",
            "033",
            "034",
            "035",
            "036",
            "037",
            "038",
            "039",
            "040",
            "041",
            "042",
            "043",
            "044",
            "045",
            "046",
            "047"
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
