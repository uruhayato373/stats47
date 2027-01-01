import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jobChangeWisherRegularPreferenceRate: MetricConfig = {
  "key": "job-change-wisher-regular-preference-rate",
  "title": "転職希望者のうち正社員になりたい人の割合",
  "description": "転職を希望する人のうち、希望する働き方が正規の職員・従業員の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。今すでに正社員の人も含む。希望の形態が分からない人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008476",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008476"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222835",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222835"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086516",
        "cdCat04": "000",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086516"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
