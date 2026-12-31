import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtToDisposableIncomeMedianRatio: MetricConfig = {
  "key": "debt-to-disposable-income-median-ratio",
  "title": "手取り年収に対する借金の大きさ（中央値）",
  "subtitle": "借金のある世帯",
  "description": "全国家計構造調査で、負債のある世帯について、年間可処分所得に対する負債の割合を小さい順に並べた真ん中の値。",
  "note": "可処分所得はOECDの新しい基準による。住宅ローンを含む。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003440741",
    "cdTab": "70-2019",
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
