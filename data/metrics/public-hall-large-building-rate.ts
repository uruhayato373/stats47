import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallLargeBuildingRate: MetricConfig = {
  "key": "public-hall-large-building-rate",
  "title": "延べ面積1500平方メートル以上の公民館の割合",
  "description": "公民館のうち、建物面積が1500平方メートル以上の大きな館の割合。",
  "note": "公民館（公民館類似施設は含まない）が対象。調査年の10月1日現在の状況。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225570",
    "cdCat01": "010",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "100",
        "110",
        "120",
        "130"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225570"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003102961",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003102961"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079788",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079788"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021574",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021574"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2008,
      2011,
      2015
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
