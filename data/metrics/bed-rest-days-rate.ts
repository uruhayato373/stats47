import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bedRestDaysRate: MetricConfig = {
  "key": "bed-rest-days-rate",
  "title": "病気やけがで寝込んだ日があった人の割合",
  "subtitle": "6歳以上",
  "description": "6歳以上のうち、調査の月に病気やけがで床についた日がある人の割合。",
  "note": "抽出調査の推計値で、入院している人は含まない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003136313",
    "cdTab": "1160",
    "cdCat01": "1",
    "cdCat02": "1",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "120",
        "130",
        "140",
        "150"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003136313"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003136682",
        "cdTab": "1160",
        "cdCat01": "1",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "120",
            "130",
            "140",
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003136682"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003137179",
        "cdTab": "1160",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120",
            "130",
            "140",
            "150"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003137179"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースに2007年より後の就床日数の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1998,
      2001,
      2004
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
