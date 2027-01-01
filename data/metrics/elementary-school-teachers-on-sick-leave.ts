import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolTeachersOnSickLeave: MetricConfig = {
  "key": "elementary-school-teachers-on-sick-leave",
  "title": "病気などで休職中の公立小学校の教員の数",
  "description": "公立小学校の校長・教諭・講師などのうち、5月1日現在で「職務上の負傷・疾病」「結核」「その他」の理由で休職している人の数。",
  "note": "公立学校だけの値で、国立と私立は含まない。「その他」には心の病気による休職などを含む。組合の専従と育児休業は含まない。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003269087",
    "cdCat02": "0000000200",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "01110",
        "01200",
        "01300"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003269087"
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
        "statsDataId": "0003180121",
        "cdCat02": "0000000200",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003180121"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141754",
        "cdCat02": "0000000200",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141754"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103473",
        "cdCat02": "0000000200",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103473"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065499",
        "cdCat02": "0000000200",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065499"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020778",
        "cdCat02": "010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "040",
            "050",
            "060"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018022",
        "cdCat02": "010",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "040",
            "050",
            "060"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018022"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061531",
        "cdTab": "0000000280",
        "cdCat03": "02000",
        "cdCat02": "0000000201",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061531"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045983",
        "cdTab": "0000000280",
        "cdCat03": "02000",
        "cdCat02": "0000000201",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045983"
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
        "statsDataId": "0003065499",
        "cdTab": "0000000280",
        "cdCat03": "02000",
        "cdCat02": "0000000200",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "01110",
            "01200",
            "01300"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065499"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015816",
        "cdCat03": "0000002000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "0000002000",
            "0000003000",
            "0000004000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015816"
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
    "colorScheme": "interpolateReds",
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
