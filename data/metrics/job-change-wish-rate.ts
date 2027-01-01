import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jobChangeWishRate: MetricConfig = {
  "key": "job-change-wish-rate",
  "title": "転職したい人の割合",
  "description": "仕事をしている人のうち、今の仕事をやめて別の仕事に変わりたいと考えている人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。転職の希望で、実際に転職した人の割合(転職率)ではない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008492",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008492"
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
        "statsDataId": "0003222778",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086514",
        "cdTab": "021",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "017"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086514"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004518",
        "cdTab": "001",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004518"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000140624",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000140624"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141149",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141149"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141747",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "denominatorCodes": [
            "000"
          ],
          "numeratorCodes": [
            "006"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141747"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1977
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141233",
        "cdCat01": "000",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -20
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141233"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1987
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141233",
        "cdCat01": "000",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -10
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141233"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1982
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141233",
        "cdCat01": "000",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -15
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141233"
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
