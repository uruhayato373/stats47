import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lowEquivalizedIncomeAge7584Ratio: MetricConfig = {
  "key": "low-equivalized-income-age-75-84-ratio",
  "title": "手取りが低い世帯で暮らす75〜84歳の割合",
  "subtitle": "75〜84歳・等価可処分所得150万円未満",
  "description": "全国家計構造調査で、75〜84歳の世帯員のうち、世帯人数を調整した可処分所得（等価可処分所得）が150万円未満の世帯で暮らす人の割合。",
  "note": "OECDの新しい基準による。全国の中央値の半分を線にする相対的貧困率とは別の指標。標本調査。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056134",
    "cdTab": "27-2024",
    "cdCat01": "0",
    "cdCat02": "08",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "01",
        "02",
        "03"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056134"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003440558",
        "cdTab": "27-2019",
        "cdCat01": "0",
        "cdCat02": "08",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "01",
            "02",
            "03"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440558"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2019,
      2024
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
