import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleJobChangeRate: MetricConfig = {
  "key": "female-job-change-rate",
  "title": "女性の転職率",
  "description": "仕事をしている女性のうち、1年前とは勤め先などが変わった人(転職者)の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。過去1年間の異動。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008429",
    "cdTab": "001-2022",
    "cdCat01": "2",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "4"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008429"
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
        "statsDataId": "0003223004",
        "cdTab": "001-2017",
        "cdCat01": "2",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "4"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223004"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086505",
        "cdTab": "001",
        "cdCat02": "002",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "005",
            "006",
            "008"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086505"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004495",
        "cdTab": "001",
        "cdCat03": "002",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "005",
            "006",
            "008"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004495"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000140625",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000140625"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141137",
        "cdCat01": "002",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "004"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141840",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "004"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141840"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1977
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141232",
        "cdCat01": "002",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -20
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141232"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1982
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141232",
        "cdCat01": "002",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -15
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141232"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1987
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141232",
        "cdCat01": "002",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -10
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141232"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1977,
      1982,
      1987,
      1992,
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
