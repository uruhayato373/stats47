import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const weekdayBreakfast8OrLaterRatio: MetricConfig = {
  "key": "weekday-breakfast-8-or-later-ratio",
  "title": "平日の朝8時以降に朝食を食べ始める人の割合",
  "description": "平日に朝食をとった10歳以上の人のうち、朝8時以降に食べ始めた人の割合。",
  "note": "平日の値。割合は、その行動をした人に占める割合。標本調査で、2021年調査は新型コロナウイルス感染症の流行期間にあたる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457902",
    "cdTab": "202113A12",
    "cdCat01": "1",
    "cdCat02": "99000",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "17",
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
        "28"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "17",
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
        "28"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457902"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066874",
        "cdCat02": "00100",
        "cdCat03": "001",
        "cdCat04": "002",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "022",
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
            "033"
          ],
          "denominatorCodes": [
            "006",
            "007",
            "008",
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
            "019",
            "020",
            "021",
            "022",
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
            "033"
          ]
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066874"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003199245",
        "cdTab": "2016A12",
        "cdCat01": "1",
        "cdCat03": "0",
        "cdCat05": "0",
        "axisRatio": {
          "axis": "cat06",
          "numeratorCodes": [
            "H1217",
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
            "H1228"
          ],
          "denominatorCodes": [
            "H1201",
            "H1202",
            "H1203",
            "H1204",
            "H1205",
            "H1206",
            "H1207",
            "H1208",
            "H1209",
            "H1210",
            "H1211",
            "H1212",
            "H1213",
            "H1214",
            "H1215",
            "H1216",
            "H1217",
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
            "H1228"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003199245"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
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
  "isActive": true
};
