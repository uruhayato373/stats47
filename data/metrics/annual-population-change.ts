import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const annualPopulationChange: MetricConfig = {
  "key": "annual-population-change",
  "title": "1年間の人口増減数",
  "description": "10月から翌年9月までの1年間に増えた、または減った人口。出生と死亡の差と、転入と転出などの差を合わせた値。",
  "note": "年は期間の始まりの年で、2023年の値は2023年10月から2024年9月までの1年間の動き。マイナスは人口が減ったことを示す。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026264",
    "cdTab": "008",
    "cdCat01": "213",
    "cdCat02": "000",
    "cdCat03": "001",
    "displayName": "人口推計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026264"
  },
  "denominator": "none",
  "surveyId": "population-estimates",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004012964",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004012964"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004001644",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004001644"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003448222",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003448222"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412330",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412330"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003312329",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003312329"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003215867",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003215867"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104195",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104195"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003171324",
        "cdTab": "008",
        "cdCat01": "213",
        "cdCat02": "000",
        "cdCat03": "001",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003171324"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2015,
      2016,
      2017,
      2018,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
