import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vocationalCollegeCapacityFillRate: MetricConfig = {
  "key": "vocational-college-capacity-fill-rate",
  "title": "専門学校の入学定員の充足率",
  "description": "専修学校の専門課程の入学定員に対する入学者の割合。100%を下回ると定員割れ。",
  "note": "学校のある都道府県に数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185580",
    "cdCat01": "00000",
    "cdCat04": "0000000100",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000004000"
      ],
      "denominatorCodes": [
        "0000001000"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185580"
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
        "statsDataId": "0003142847",
        "cdCat01": "00000",
        "cdCat04": "0000000100",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000001000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142847"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105475",
        "cdCat01": "00000",
        "cdCat04": "0000000100",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000004000"
          ],
          "denominatorCodes": [
            "0000001000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105475"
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
    "from": 2014,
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
