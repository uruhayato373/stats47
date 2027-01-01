import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trademarkInternationalApplicationCount: MetricConfig = {
  "key": "trademark-international-application-count",
  "title": "商標の国際登録の出願件数",
  "subtitle": "本国官庁が日本のもの",
  "description": "海外でも商標を守るために、日本の特許庁を通じて出された国際登録の出願の件数。",
  "note": "出願人の住所がある県で数える。マドリッド協定議定書にもとづく出願。",
  "unit": "件",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003398439",
    "cdTab": "110",
    "displayName": "特許庁「特許行政年次報告書」",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003398439"
  },
  "denominator": "none",
  "surveyId": "patent-administration-annual-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
