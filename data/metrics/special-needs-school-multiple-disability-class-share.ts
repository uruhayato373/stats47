import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNeedsSchoolMultipleDisabilityClassShare: MetricConfig = {
  "key": "special-needs-school-multiple-disability-class-share",
  "title": "特別支援学校の重複障害学級の割合",
  "description": "特別支援学校の学級のうち、2つ以上の障害がある子どもの学級（重複障害学級）の割合。",
  "note": "特別支援学校（国公私立）が対象。小学校や中学校の特別支援学級は含まない。小学部・中学部・高等部の重複障害学級が対象。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003210701",
    "cdCat01": "00011",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "080",
        "120",
        "190"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003210701"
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
        "statsDataId": "0003144920",
        "cdCat01": "00011",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "080",
            "120",
            "190"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003112981",
        "cdCat01": "00011",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "080",
            "120",
            "190"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003112981"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003083918",
        "cdCat01": "00011",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "080",
            "120",
            "190"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003083918"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003078022",
        "cdCat01": "00011",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "080",
            "120",
            "190"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003078022"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003044390",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "080",
            "120",
            "190"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003044390"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
      2008,
      2011,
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
