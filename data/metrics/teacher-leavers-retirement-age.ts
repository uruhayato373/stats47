import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const teacherLeaversRetirementAge: MetricConfig = {
  "key": "teacher-leavers-retirement-age",
  "title": "定年で離職した教員の数",
  "description": "幼稚園から高校・特別支援学校までの本務教員のうち、定年で離職した人の数。",
  "note": "国立・公立・私立の幼稚園、こども園、小学校、中学校、高校、中等教育学校、特別支援学校の合計。調査が対象にした1年度間の離職。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259475",
    "cdCat02": "110",
    "cdCat03": "0110",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "100",
        "110",
        "120",
        "130",
        "140",
        "150",
        "170",
        "180",
        "190"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259475"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086677",
        "cdCat03": "22",
        "cdCat06": "010",
        "axisSum": {
          "axis": "cat07",
          "codes": [
            "00000200",
            "00000300",
            "00000400",
            "00000402",
            "00001000",
            "00001100",
            "00001200",
            "00001202"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086677"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018287",
        "cdCat02": "20",
        "cdCat03": "10",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "10",
            "20",
            "30",
            "40",
            "50",
            "60",
            "70",
            "80"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018287"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003109326",
        "cdCat03": "22",
        "cdCat06": "010",
        "cdTab": "0000000140",
        "axisSum": {
          "axis": "cat07",
          "codes": [
            "00000200",
            "00000300",
            "00000400",
            "00000402",
            "00001000",
            "00001100",
            "00001200",
            "00001202"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003109326"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2009,
      2013,
      2016
    ]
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
