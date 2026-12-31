import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchool11OrFewerClassesShare: MetricConfig = {
  "key": "junior-high-school-11-or-fewer-classes-share",
  "title": "11学級以下の小規模な公立中学校の割合",
  "description": "公立の中学校のうち、学級数が11以下（0学級を含む）の学校の割合。",
  "note": "公立学校だけの値で、国立と私立は含まない。国が標準とする12〜18学級を下回る規模にあたる。分校も1校と数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003180460",
    "cdCat02": "0000072",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "020",
        "030",
        "040",
        "050",
        "060",
        "070",
        "080",
        "090",
        "100",
        "110",
        "120",
        "130"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003180460"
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
        "statsDataId": "0003142035",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142035"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103825",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103825"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065516",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065516"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003059824",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003059824"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046094",
        "cdCat02": "0000030",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046094"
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
      2006,
      2007,
      2013,
      2014,
      2015,
      2016
    ]
  },
  "yearFormat": "fiscal",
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
