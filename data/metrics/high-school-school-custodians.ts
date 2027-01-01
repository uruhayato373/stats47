import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolSchoolCustodians: MetricConfig = {
  "key": "high-school-school-custodians",
  "title": "高校の用務員の数",
  "description": "高等学校で働く本務の用務員の数。",
  "note": "国公私立の高等学校の本務職員が対象。非常勤は含まない。業務を民間に委託する学校では少なくなる。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003209644",
    "cdTab": "00000000150",
    "cdCat01": "011",
    "cdCat03": "219",
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003209644"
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
        "statsDataId": "0003144823",
        "cdCat01": "011",
        "cdCat03": "219",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003144823"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003113047",
        "cdCat01": "011",
        "cdCat03": "219",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003113047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003083821",
        "cdCat01": "011",
        "cdCat03": "219",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003083821"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003043211",
        "cdCat03": "011",
        "cdCat02": "219",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003043211"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003044284",
        "cdCat03": "011",
        "cdCat02": "219",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003044284"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003083821",
        "cdTab": "0000000210",
        "cdCat01": "011",
        "cdCat03": "219",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003083821"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003035972",
        "cdTab": "00000000150",
        "cdCat02": "010",
        "cdCat03": "250",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003035972"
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
  "years": {
    "from": 2008,
    "to": 2016
  },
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
