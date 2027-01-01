import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const daytimeNighttimePopulationRatioAge1519: MetricConfig = {
  "key": "daytime-nighttime-population-ratio-age-15-19",
  "title": "昼夜間人口比率",
  "subtitle": "15〜19歳",
  "description": "15〜19歳の人の夜間人口100人当たりの昼間人口。",
  "note": "昼間人口は通勤と通学による移動だけを反映し、買い物や旅行の人は含まない。100を超えると昼間に他県から人が集まる。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003142293",
    "cdCat01": "1210",
    "cdCat02": "0000",
    "cdCat03": "0160",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003142293"
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003063756",
        "cdTab": "020",
        "cdCat01": "000",
        "cdCat02": "203",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "023"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003063756"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "census",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の男女別・年齢別の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2010,
      2015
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
