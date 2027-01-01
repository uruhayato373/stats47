import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolSpecialNeedsClassTeacherLicenseRate: MetricConfig = {
  "key": "elementary-school-special-needs-class-teacher-license-rate",
  "title": "特別支援学級の担任が専門の免許を持つ割合",
  "subtitle": "公立小学校",
  "description": "公立小学校の特別支援学級を担当する教員のうち、特別支援学校の教員免許状を持つ人の割合。",
  "note": "公立学校だけの値で、国立と私立は含まない。特別支援学級の担当に、この免許は必須ではない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003269090",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "100"
      ],
      "denominatorCodes": [
        "100",
        "110"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003269090"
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
        "statsDataId": "0003180160",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100"
          ],
          "denominatorCodes": [
            "100",
            "110"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003180160"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141795",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100"
          ],
          "denominatorCodes": [
            "100",
            "110"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103508",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100"
          ],
          "denominatorCodes": [
            "100",
            "110"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103508"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065502",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100"
          ],
          "denominatorCodes": [
            "100",
            "110"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065502"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061548",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100"
          ],
          "denominatorCodes": [
            "100",
            "110"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061548"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018025",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "140"
          ],
          "denominatorCodes": [
            "140",
            "150"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018025"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020781",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "140"
          ],
          "denominatorCodes": [
            "140",
            "150"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020781"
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
        "statsDataId": "0003065502",
        "cdTab": "0000000310",
        "cdCat02": "02000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "100"
          ],
          "denominatorCodes": [
            "100",
            "110"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065502"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061533",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "111"
          ],
          "denominatorCodes": [
            "111",
            "112"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061533"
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
    "years": [
      2006,
      2007,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017
    ]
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
