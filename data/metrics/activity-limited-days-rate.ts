import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const activityLimitedDaysRate: MetricConfig = {
  "key": "activity-limited-days-rate",
  "title": "体の不調でふだんの活動ができない日があった人の割合",
  "subtitle": "6歳以上",
  "description": "6歳以上のうち、調査の月に病気やけがで仕事や学業、家事などふだんの活動ができなかった日がある人の割合。",
  "note": "3年ごとの大規模調査の値。抽出調査で、推計値。入院している人は含まない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003442396",
    "cdTab": "3120",
    "cdCat01": "110",
    "cdCat02": "1",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003442396"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003201651",
        "cdTab": "3120",
        "cdCat01": "110",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003201651"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169426",
        "cdTab": "3120",
        "cdCat01": "110",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169426"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002041063",
        "cdTab": "3120",
        "cdCat01": "110",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002041063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004052066",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdTab": "3120",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "2"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004052066"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045671",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdTab": "3120",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "1"
          ],
          "numeratorCodes": [
            "2"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "国民生活基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045671"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "e-Stat のデータベースに2022年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2010,
      2013,
      2016,
      2019,
      2022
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
