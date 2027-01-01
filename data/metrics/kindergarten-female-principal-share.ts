import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kindergartenFemalePrincipalShare: MetricConfig = {
  "key": "kindergarten-female-principal-share",
  "title": "幼稚園の女性園長の割合",
  "description": "幼稚園（国公私立）の本務の園長のうち女性の割合。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003258663",
    "cdCat01": "00000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000000720"
      ],
      "denominatorCodes": [
        "0000000710",
        "0000000720"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003258663"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003177361",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177361"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141293",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141293"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103403",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103403"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065448",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065448"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003047087",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003047087"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003059430",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003059430"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065448",
        "cdTab": "0000000190",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000720"
          ],
          "denominatorCodes": [
            "0000000710",
            "0000000720"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065448"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017521",
        "cdCat03": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "050"
          ],
          "denominatorCodes": [
            "040",
            "050"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017521"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020743",
        "cdCat03": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "050"
          ],
          "denominatorCodes": [
            "040",
            "050"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020743"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010815",
        "cdCat01": "0000000020",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000030"
          ],
          "denominatorCodes": [
            "0000000020",
            "0000000030"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010815"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2017
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
