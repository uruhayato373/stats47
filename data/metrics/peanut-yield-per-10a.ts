import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const peanutYieldPer10a: MetricConfig = {
  "key": "peanut-yield-per-10a",
  "title": "落花生の10a当たり収量",
  "description": "作物統計調査で調べた、落花生の作付面積10a(1000平方メートル)当たりの収穫量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046421",
    "cdCat02": "1022",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046421"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419952",
        "cdCat01": "002",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419952"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003008492",
        "cdCat01": "002",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003008492"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1958,
        1959,
        1960,
        1961,
        1962,
        1963,
        1964,
        1965,
        1968,
        1982,
        1985,
        1988,
        1991,
        1995,
        1998,
        2001,
        2003,
        2009,
        2012,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002000439",
        "cdCat02": "1002",
        "areaTables": "crop-harvest-peanut",
        "displayName": "作物統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002000439"
      },
      "reason": "県ごとに分かれた累年の表から、主出典の表に無い年を補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1958,
      1959,
      1960,
      1961,
      1962,
      1963,
      1964,
      1965,
      1968,
      1982,
      1985,
      1988,
      1991,
      1995,
      1998,
      2001,
      2003,
      2006,
      2009,
      2012,
      2015,
      2018,
      2024
    ]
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
