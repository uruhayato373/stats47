import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const husbandHouseworkChildcareTimeChildUnder6: MetricConfig = {
  "key": "husband-housework-childcare-time-child-under-6",
  "title": "6歳未満の子がいる夫の家事・育児関連時間",
  "description": "6歳未満の子供がいる世帯の夫が、家事・介護看護・育児・買い物に使った1日あたりの平均時間の合計。",
  "note": "夫婦と子供の世帯（親などと同居する世帯を除く）で、6歳未満の子供がいる世帯の夫・妻が対象。週全体の1日平均。県ごとの標本は小さく誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間にあたる。",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457577",
    "cdTab": "202108A07B06",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat03": "1",
    "cdCat04": "0",
    "cdCat05": "2",
    "axisSum": {
      "axis": "cat06",
      "codes": [
        "07",
        "08",
        "09",
        "10"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457577"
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
        "statsDataId": "0003066936",
        "cdCat01": "001",
        "cdCat02": "013",
        "cdCat03": "003",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "013",
            "014",
            "015",
            "016"
          ]
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066936"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198877",
        "cdTab": "2016A7",
        "cdCat01": "1",
        "cdCat03": "1",
        "cdCat04": "1",
        "cdCat05": "0",
        "cdCat06": "2",
        "axisSum": {
          "axis": "cat07",
          "codes": [
            "H0707",
            "H0708",
            "H0709",
            "H0710"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198877"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
