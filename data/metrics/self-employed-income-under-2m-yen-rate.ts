import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const selfEmployedIncomeUnder2mYenRate: MetricConfig = {
  "key": "self-employed-income-under-2m-yen-rate",
  "title": "年収200万円未満の自営業主の割合",
  "description": "自営業主のうち、主な仕事の年間収益が200万円未満の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。年収は主な仕事から通常得ている税込みの年間収入・収益。自営業主は、事業の売上から経費を引いた額を答える。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008481",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "1",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "01",
        "02",
        "03",
        "04"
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
        "statsDataId": "0003222812",
        "cdTab": "001-2017",
        "cdCat02": "1",
        "cdCat01": "0",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "01",
            "02",
            "03",
            "04"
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
            "10",
            "11",
            "12",
            "13",
            "14",
            "15",
            "16",
            "17"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222812"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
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
