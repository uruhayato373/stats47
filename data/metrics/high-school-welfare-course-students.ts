import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolWelfareCourseStudents: MetricConfig = {
  "key": "high-school-welfare-course-students",
  "title": "福祉科で学ぶ高校生の数",
  "description": "高等学校の本科の福祉に関する学科に在籍する生徒の数。",
  "note": "全日制と定時制の本科の生徒が対象（国公私立）。通信制は含まない。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003209542",
    "cdCat01": "0000010",
    "cdCat02": "0000100",
    "cdCat03": "010",
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003209542"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142258",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "cdCat04": "00000230",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142258"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011,
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065682",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "cdCat04": "00000230",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065682"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046824",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "cdCat04": "00000230",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046824"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003042982",
        "cdTab": "0000000030",
        "cdCat01": "0000010",
        "cdCat02": "0000100",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "041",
            "071",
            "101"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003042982"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104446",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "cdCat04": "00000230",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104446"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003044265",
        "cdTab": "0000000030",
        "cdCat01": "0000010",
        "cdCat02": "0000100",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "041",
            "071",
            "101"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003044265"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003035875",
        "cdTab": "0000000030",
        "cdCat01": "0000010",
        "cdCat02": "0000000100",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "040",
            "070",
            "100"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003035875"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003060063",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "cdCat04": "00000230",
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003060063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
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
