import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodBoughtAtIndependentRetailerShare: MetricConfig = {
  "key": "food-bought-at-independent-retailer-share",
  "title": "食料を個人商店で買う割合",
  "subtitle": "二人以上の世帯",
  "description": "全国家計構造調査で、二人以上の世帯の食料への支出のうち、一般小売店で買った金額の割合。",
  "note": "10月と11月の2か月の平均で、年間の平均ではない。標本調査。分母には、買った場所を調べない家賃や公共料金などの支出も入る。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040000",
    "cdTab": "02-2024",
    "cdCat01": "1",
    "cdCat02": "000",
    "cdCat03": "0",
    "cdCat04": "201",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040000"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424710",
        "cdTab": "02-2019",
        "cdCat01": "1",
        "cdCat02": "000",
        "cdCat03": "0",
        "cdCat04": "201",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424710"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004000600",
        "cdTab": "02-2019",
        "cdCat01": "1",
        "cdCat02": "000",
        "cdCat03": "0",
        "cdCat04": "201",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004000600"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003459778",
        "cdTab": "02-2019",
        "cdCat01": "1",
        "cdCat02": "000",
        "cdCat03": "0",
        "cdCat04": "201",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424482",
        "cdTab": "02-2019",
        "cdCat01": "1",
        "cdCat02": "000",
        "cdCat03": "0",
        "cdCat04": "201",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424482"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2009,
      2014,
      2019,
      2024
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
