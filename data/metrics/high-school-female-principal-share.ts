import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolFemalePrincipalShare: MetricConfig = {
  "key": "high-school-female-principal-share",
  "title": "高校の女性校長の割合",
  "description": "高等学校（国公私立の全日制・定時制）の校長のうち女性の割合。",
  "note": "学校基本調査は毎年5月1日現在の全数調査。全日制と定時制の本務教員が対象で、通信制は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003181541",
    "cdCat01": "006",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000000015"
      ],
      "denominatorCodes": [
        "0000000014",
        "0000000015"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003181541"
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
        "statsDataId": "0003142560",
        "cdCat01": "006",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000015"
          ],
          "denominatorCodes": [
            "0000000014",
            "0000000015"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142560"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104457",
        "cdCat01": "006",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000015"
          ],
          "denominatorCodes": [
            "0000000014",
            "0000000015"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104457"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065684",
        "cdCat01": "006",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000015"
          ],
          "denominatorCodes": [
            "0000000014",
            "0000000015"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065684"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
    "from": 2013,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
