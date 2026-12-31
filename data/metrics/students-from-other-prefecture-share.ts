import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const studentsFromOtherPrefectureShare: MetricConfig = {
  "key": "students-from-other-prefecture-share",
  "title": "他の都道府県から通う通学者の割合",
  "description": "その県の学校に通う15歳以上の通学者のうち、他の都道府県に住んでいる人の割合。",
  "note": "学校のある県で数える。下宿などでその県に住んでいる学生は含まない。通勤・通学先が分からない人は総務省が補って集計した不詳補完値。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0004019523",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "1013"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004019523"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004019143",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1013"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004019143"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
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
