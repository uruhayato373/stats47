import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maleRegularEmployeeIncome5mYenPlusRate: MetricConfig = {
  "key": "male-regular-employee-income-5m-yen-plus-rate",
  "title": "年収500万円以上の男性正社員の割合",
  "description": "男性の正規の職員・従業員のうち、年収が500万円以上の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。年収は主な仕事から通常得ている税込みの年間収入・収益。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008481",
    "cdTab": "001-2022",
    "cdCat01": "1",
    "cdCat02": "22",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "09",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16"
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
        "16"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008481"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222951",
        "cdTab": "001-2017",
        "cdCat01": "1",
        "cdCat03": "11",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "09",
            "10",
            "11",
            "12",
            "13",
            "14",
            "15",
            "16"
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
            "16"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222951"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090150",
        "cdTab": "021",
        "cdCat03": "001",
        "cdCat02": "014",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "014",
            "016",
            "017",
            "019",
            "020",
            "021",
            "022",
            "024"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "004",
            "005",
            "006",
            "007",
            "008",
            "012",
            "014",
            "016",
            "017",
            "019",
            "020",
            "021",
            "022",
            "024"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090150"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2017,
      2022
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
