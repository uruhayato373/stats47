import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilerAgriculturalOutputValue: MetricConfig = {
  "key": "broiler-agricultural-output-value",
  "title": "ブロイラーの農業産出額",
  "description": "県内の農業で生産されたブロイラー (肉用の若鶏)の産出額 (生産量に農家の販売価格をかけた額)。",
  "note": "億円単位のため、ごくわずかな県は0になる。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002068169",
    "cdCat02": "1001",
    "cdCat03": "1006",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "生産農業所得統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002068169"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004049635",
    "cdCat02": "1021",
    "areaTables": "agricultural-output-municipal-2022",
    "displayName": "市町村別農業産出額（推計）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049635",
    "valueScale": 0.1
  },
  "denominator": "none",
  "surveyId": "agricultural-income-statistics",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006792",
        "cdCat02": "001",
        "cdCat01": "1006",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006792"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001897061",
        "cdCat02": "001",
        "cdCat01": "006",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001897061"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001894255",
        "cdCat02": "001",
        "cdCat03": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001894255"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356512",
        "cdCat02": "016",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356512"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003279904",
        "cdCat02": "017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003210583",
        "cdCat02": "017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003210583"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003279901",
        "cdCat02": "017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002001471",
        "cdCat02": "1021",
        "areaTables": "agricultural-output-municipal-2020",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002001471"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001886391",
        "cdCat02": "021",
        "areaTables": "agricultural-output-municipal-2019",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001886391"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874116",
        "cdCat01": "021",
        "areaTables": "agricultural-output-municipal-2018",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874116"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001782329",
        "cdCat01": "020",
        "areaTables": "agricultural-output-municipal-2017",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001782329"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003322467",
        "cdCat01": "020",
        "areaTables": "agricultural-output-municipal-2016",
        "displayName": "市町村別農業産出額（推計）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003322467"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2014,
    "to": 2022
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
