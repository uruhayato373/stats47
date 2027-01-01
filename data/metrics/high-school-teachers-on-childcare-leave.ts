import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolTeachersOnChildcareLeave: MetricConfig = {
  "key": "high-school-teachers-on-childcare-leave",
  "title": "育児休業中の高校の教員の数",
  "description": "高等学校（国公私立）の本務教員のうち、5月1日現在で育児休業を取っている人の数。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003181281",
    "cdCat03": "01400",
    "cdCat05": "000",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "0000000200",
        "0000000300"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003181281"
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
        "statsDataId": "0003142539",
        "cdCat03": "01400",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0000000200",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142539"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104605",
        "cdCat03": "01400",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0000000200",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104605"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065608",
        "cdCat03": "01400",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0000000200",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065608"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021110",
        "cdCat02": "070",
        "cdCat04": "010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "010",
            "020"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021110"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065608",
        "cdTab": "0000000280",
        "cdCat01": "00011",
        "cdCat03": "01400",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0000000200",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065608"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018090",
        "cdCat02": "070",
        "cdCat04": "010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "010",
            "020"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018090"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046583",
        "cdTab": "0000000280",
        "cdCat01": "00000",
        "cdCat03": "01400",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0000000201",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046583"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003060079",
        "cdTab": "0000000280",
        "cdCat01": "00011",
        "cdCat03": "01400",
        "cdCat05": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "0000000201",
            "0000000300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003060079"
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
  "years": {"years": [2006, 2007, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016]},
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
