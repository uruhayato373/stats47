import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fireDetectorEquippedDwellingRate: MetricConfig = {
  "key": "fire-detector-equipped-dwelling-rate",
  "title": "自動火災感知設備のある住宅の割合",
  "description": "住宅のうち、火災の熱や煙を感知して知らせる自動火災感知設備がある住宅の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003009867",
    "cdCat01": "00",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "00"
      ],
      "denominatorCodes": [
        "00",
        "06"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003009867"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "e-Stat のデータベースに2008年より後の同じ区分の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2008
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
