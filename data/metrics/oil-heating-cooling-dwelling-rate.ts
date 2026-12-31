import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const oilHeatingCoolingDwellingRate: MetricConfig = {
  "key": "oil-heating-cooling-dwelling-rate",
  "title": "冷暖房に石油を使う住宅の割合",
  "description": "住宅のうち、冷暖房に灯油などの石油を使っている住宅の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000080270",
    "cdCat01": "00700",
    "cdCat02": "000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "006"
      ],
      "denominatorCodes": [
        "000"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000080270"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "seriesEnd": {
    "lastYear": 1988,
    "reason": "e-Stat のデータベースに1988年より後の同じ区分の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1988,
    "to": 1988
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
