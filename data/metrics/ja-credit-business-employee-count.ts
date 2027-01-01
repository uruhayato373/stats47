import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jaCreditBusinessEmployeeCount: MetricConfig = {
  "key": "ja-credit-business-employee-count",
  "title": "農協で貯金や貸出しを担当する職員数",
  "description": "貯金や貸出しの業務を担当する農協の職員の数。",
  "note": "農業協同組合の一斉調査で調べた総合農協の集計。信用事業を行わない専門農協は含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038696",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業協同組合及び同連合会一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038696"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002110852",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002110852"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063194",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063194"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001998580",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001998580"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411035",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "cdCat01": "130",
        "cdCat02": "100",
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411035"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001800171",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001800171"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001871860",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001871860"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015591",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業協同組合及び同連合会一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015591"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2023
  },
  "yearFormat": "fiscal",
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
