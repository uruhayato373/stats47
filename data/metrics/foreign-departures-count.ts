import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignDeparturesCount: MetricConfig = {
  "key": "foreign-departures-count",
  "title": "外国人の出国者数",
  "description": "その都道府県に住む外国人が、1年間に出国した人数。",
  "note": "前の年の10月からその年の9月までの1年間の推計。3か月以内の短い滞在(観光など)は含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026267",
    "cdTab": "011",
    "cdCat01": "002",
    "cdCat02": "000",
    "cdCat03": "002",
    "displayName": "人口推計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026267"
  },
  "denominator": "none",
  "surveyId": "population-estimates",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004012967",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004012967"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004001647",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004001647"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003448239",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003448239"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412333",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412333"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003312332",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003312332"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003215870",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003215870"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003171307",
        "cdTab": "011",
        "cdCat01": "002",
        "cdCat02": "000",
        "cdCat03": "002",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003171307"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2017,
      2018,
      2019,
      2021,
      2022,
      2023,
      2024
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
