import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleNonRegularEmploymentRate: MetricConfig = {
  "key": "female-non-regular-employment-rate",
  "title": "女性の非正規雇用の割合",
  "description": "役員を除く女性の雇用者のうち、パート・アルバイト・派遣社員・契約社員などの非正規で働く人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。分母は正規と非正規の合計(会社などの役員は含まない)。呼び方は勤め先での呼称による。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008452",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "00",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "322"
      ],
      "denominatorCodes": [
        "321",
        "322"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008452"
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
        "statsDataId": "0003222811",
        "cdTab": "001-2017",
        "cdCat01": "2",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "33"
          ],
          "denominatorCodes": [
            "32",
            "33"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222811"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086449",
        "cdTab": "021",
        "cdCat02": "002",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "044"
          ],
          "denominatorCodes": [
            "011",
            "044"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086449"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141099",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "015",
            "016",
            "019",
            "018",
            "020"
          ],
          "denominatorCodes": [
            "014",
            "015",
            "016",
            "019",
            "018",
            "020"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141099"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141714",
        "cdCat01": "002",
        "cdCat02": "515",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "006",
            "007",
            "008",
            "009",
            "010"
          ],
          "denominatorCodes": [
            "005",
            "006",
            "007",
            "008",
            "009",
            "010"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141714"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005041",
        "cdCat02": "002",
        "cdCat03": "000",
        "cdTab": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ],
          "denominatorCodes": [
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005041"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1997,
      2002,
      2007,
      2012,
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
