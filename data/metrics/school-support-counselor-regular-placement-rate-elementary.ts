import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const schoolSupportCounselorRegularPlacementRateElementary: MetricConfig = {
  "key": "school-support-counselor-regular-placement-rate-elementary",
  "title": "相談員を定期配置する学校の割合",
  "subtitle": "小学校",
  "description": "小学校のうち、子どもの相談に応じる相談員（スクールカウンセラーを除く）を定期的に配置している学校の割合（週4時間未満の配置を含む）。",
  "note": "抽出した学校の調査による標本の値で、不定期の配置は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003146561",
    "cdCat01": "10",
    "cdCat03": "0000010",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "10",
        "20"
      ]
    },
    "displayName": "学校保健統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003146561"
  },
  "denominator": "none",
  "surveyId": "school-health-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107295",
        "cdCat01": "10",
        "cdCat03": "0000010",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107295"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010,
        2011,
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061942",
        "cdCat01": "10",
        "cdCat03": "0000010",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017071",
        "cdCat01": "10",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017071"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039581",
        "cdTab": "0000040",
        "cdCat01": "10",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003037790",
        "cdTab": "0000040",
        "cdCat01": "10",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003037790"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003037929",
        "cdTab": "0000040",
        "cdCat01": "10",
        "cdCat02": "0000010",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003037929"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2019
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
