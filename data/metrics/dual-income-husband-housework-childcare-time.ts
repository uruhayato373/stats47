import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dualIncomeHusbandHouseworkChildcareTime: MetricConfig = {
  "key": "dual-income-husband-housework-childcare-time",
  "title": "共働き世帯の夫の家事関連時間",
  "description": "夫も妻も仕事を持つ世帯の夫が、家事・介護看護・育児・買い物に使った1日あたりの平均時間の合計。",
  "note": "週全体の1日平均。子供の有無や年齢は問わない。標本調査で、2021年調査は新型コロナウイルス感染症の流行期間にあたる。",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457547",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat03": "1",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "07",
        "08",
        "09",
        "10"
      ]
    },
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457547"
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
        "statsDataId": "0003066930",
        "cdCat02": "001",
        "cdCat03": "002",
        "cdCat04": "001",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "013",
            "014",
            "015",
            "016"
          ]
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066930"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003198838",
        "cdCat01": "1",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisSum": {
          "axis": "cat05",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003198838"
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
