import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employmentIncomeShareOfHouseholdIncome: MetricConfig = {
  "key": "employment-income-share-of-household-income",
  "title": "世帯の収入に占める給料の割合",
  "subtitle": "単身世帯を含む",
  "description": "全国家計構造調査で、すべての世帯の年間収入の合計のうち、勤め先からの収入が占める割合。",
  "note": "1世帯当たりの平均額どうしを割った割合で、世帯ごとの割合の平均ではない。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056271",
    "cdTab": "03-2024",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "211"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056271"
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
        "statsDataId": "0003440778",
        "cdTab": "03-2019",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "211"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003426650",
        "cdTab": "03-2019",
        "cdCat01": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "211"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003426650"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003463885",
        "cdTab": "03-2019",
        "cdCat01": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "211"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003463885"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004001243",
        "cdTab": "03-2019",
        "cdCat01": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "211"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004001243"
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
