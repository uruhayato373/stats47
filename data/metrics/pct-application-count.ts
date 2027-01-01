import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pctApplicationCount: MetricConfig = {
  "key": "pct-application-count",
  "title": "国際特許(PCT)の出願件数",
  "description": "日本の特許庁が受け付けた、特許協力条約(PCT)による国際出願の件数。",
  "note": "出願人の住所の都道府県で数える。会社の出願は本社の所在地になることが多い。",
  "unit": "件",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003398427",
    "cdTab": "110",
    "displayName": "特許行政年次報告書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003398427"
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
    "colorScheme": "interpolateBlues",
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
