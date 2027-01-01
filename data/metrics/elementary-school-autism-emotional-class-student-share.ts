import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolAutismEmotionalClassStudentShare: MetricConfig = {
  "key": "elementary-school-autism-emotional-class-student-share",
  "title": "自閉症・情緒障害の特別支援学級に在籍する児童の割合（公立小学校）",
  "description": "公立の小学校の児童のうち、自閉症・情緒障害の特別支援学級に在籍する児童の割合。",
  "note": "公立学校だけの値で、国立と私立は含まない。学級の設け方は自治体の方針にも左右される。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003268536",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0000003080"
      ],
      "denominatorCodes": [
        "0000000000"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003268536"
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
        "statsDataId": "0003180021",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003080"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003180021"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141713",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003080"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141713"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103469",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003080"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103469"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065487",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003080"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065487"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020766",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "230"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020766"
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
        "statsDataId": "0003065487",
        "cdTab": "0000000020",
        "cdCat02": "02000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003080"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065487"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010822",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003070"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010822"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046045",
        "cdTab": "0000000020",
        "cdCat02": "02000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003070"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "220"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018010"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061519",
        "cdTab": "0000000020",
        "cdCat02": "02000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000003160"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061519"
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
