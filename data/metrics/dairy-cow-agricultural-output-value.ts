import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyCowAgriculturalOutputValue: MetricConfig = {
  "key": "dairy-cow-agricultural-output-value",
  "title": "乳牛の農業産出額",
  "description": "県内の農業で生産された乳牛 (子牛など)の産出額 (生産量に農家の販売価格をかけた額)。",
  "note": "億円単位のため、ごくわずかな県は0になる。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002068169",
    "cdCat02": "1001",
    "cdCat03": "1012",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "生産農業所得統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002068169"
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
        "cdCat01": "1013",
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
        "cdCat01": "009",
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
        "cdCat03": "008",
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
        "cdCat02": "022",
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
        "cdCat02": "029",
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
        "cdCat02": "041",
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
        "cdCat02": "047",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "生産農業所得統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2021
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
