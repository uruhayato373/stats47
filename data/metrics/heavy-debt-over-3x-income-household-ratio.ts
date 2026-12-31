import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const heavyDebtOver3xIncomeHouseholdRatio: MetricConfig = {
  "key": "heavy-debt-over-3x-income-household-ratio",
  "title": "借金が手取り年収の3倍を超える世帯の割合",
  "subtitle": "借金のある世帯",
  "description": "全国家計構造調査で、負債のある世帯のうち、負債が年間可処分所得の3倍を超える世帯の割合。",
  "note": "可処分所得はOECDの新しい基準による。住宅ローンを含む。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003440741",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "68-2019"
      ],
      "denominatorCodes": [
        "67-2019"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003440741"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の負債保有世帯の各種指標の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2019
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
