import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const patentAttorneyCount: MetricConfig = {
  "key": "patent-attorney-count",
  "title": "弁理士の人数",
  "subtitle": "",
  "description": "登録している弁理士の人数。",
  "note": "主たる事務所などの所在地で数える。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003398465",
    "cdTab": "170",
    "displayName": "特許行政年次報告書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003398465"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2025
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "patent-administration-annual-report",
  "isActive": true,
};
