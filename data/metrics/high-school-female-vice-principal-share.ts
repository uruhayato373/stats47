import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolFemaleVicePrincipalShare: MetricConfig = {
  "key": "high-school-female-vice-principal-share",
  "title": "高校の女性の副校長・教頭の割合",
  "description": "高等学校（国公私立の全日制・定時制）の副校長と教頭のうち女性の割合。",
  "note": "学校基本調査は毎年5月1日現在の全数調査。全日制と定時制の本務教員が対象で、通信制は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003181541",
    "cdCat01": "006",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000000018",
        "0000000021"
      ],
      "denominatorCodes": [
        "0000000017",
        "0000000018",
        "0000000020",
        "0000000021"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003181541"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142560",
        "cdCat01": "006",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142560"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104457",
        "cdCat01": "006",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104457"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2011, 2012, 2013],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065684",
        "cdCat01": "006",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065684"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020841",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "090",
            "120"
          ],
          "denominatorCodes": [
            "080",
            "090",
            "110",
            "120"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020841"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018086",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "090",
            "120"
          ],
          "denominatorCodes": [
            "080",
            "090",
            "110",
            "120"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018086"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003060075",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003060075"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046579",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046579"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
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
      2016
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
