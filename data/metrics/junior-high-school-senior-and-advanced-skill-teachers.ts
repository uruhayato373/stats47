import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolSeniorAndAdvancedSkillTeachers: MetricConfig = {
  "key": "junior-high-school-senior-and-advanced-skill-teachers",
  "title": "中学校の主幹教諭・指導教諭の数",
  "description": "中学校（国公私立）の主幹教諭と指導教諭の数の合計。",
  "note": "学校基本調査は毎年5月1日現在の全数調査。本務の教員だけを数える。この職を置くかどうかは都道府県や学校設置者が決める。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003180590",
    "cdCat03": "00000",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "0000000023",
        "0000000024",
        "0000000026",
        "0000000027"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003180590"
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
        "statsDataId": "0003142140",
        "cdCat03": "00000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "0000000023",
            "0000000024",
            "0000000026",
            "0000000027"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142140"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065536",
        "cdCat03": "00000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "0000000023",
            "0000000024",
            "0000000026",
            "0000000027"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065536"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021001",
        "cdCat01": "010",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "140",
            "150",
            "170",
            "180"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021001"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017993",
        "cdCat01": "010",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "140",
            "150",
            "170",
            "180"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017993"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104071",
        "cdCat03": "00000",
        "cdTab": "0000000130",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "0000000023",
            "0000000024",
            "0000000026",
            "0000000027"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104071"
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
        "statsDataId": "0003065536",
        "cdTab": "0000000190",
        "cdCat03": "00000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "0000000023",
            "0000000024",
            "0000000026",
            "0000000027"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065536"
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
  "years": {"years": [2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016]},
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
