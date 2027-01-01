import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companyOutOfPrefectureHeadOfficeEstablishmentShare: MetricConfig = {
  "key": "company-out-of-prefecture-head-office-establishment-share",
  "title": "会社の事業所のうち県外に本社がある割合",
  "description": "会社が営む事業所のうち、本所・本社・本店がほかの都道府県にある支所・支店の割合。",
  "note": "外国の会社は含まない。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003090082",
    "cdTab": "004",
    "cdCat02": "010",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "007"
      ],
      "denominatorCodes": [
        "000"
      ]
    },
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003090082"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003048211",
        "cdTab": "003",
        "cdCat01": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003048211"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003000444",
        "cdCat01": "000",
        "cdCat02": "2",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003000444"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041417",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "014"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041417"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040932",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "015"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040932"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040640",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040640"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1986
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040236",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040236"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1981
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040048",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040048"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1981,
      1986,
      1991,
      1996,
      2001,
      2006,
      2009,
      2012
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
