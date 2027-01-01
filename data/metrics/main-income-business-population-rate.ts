import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mainIncomeBusinessPopulationRate: MetricConfig = {
  "key": "main-income-business-population-rate",
  "title": "事業収入が主な収入の人の割合",
  "description": "15歳以上の人のうち、主な収入の種類が事業収入(農業収入を含む)の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。高齢者や学生も含む15歳以上の全員が対象。収入の種類が不詳の人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008427",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "41",
        "42",
        "43",
        "5",
        "6",
        "7",
        "8",
        "9"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008427"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222780",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222780"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090144",
        "cdTab": "001",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "003",
            "015"
          ],
          "denominatorCodes": [
            "002",
            "003",
            "004",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "014",
            "015",
            "016",
            "018",
            "019",
            "020",
            "021",
            "022",
            "023",
            "024",
            "025"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090144"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-structure-survey",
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
