import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mechanicalDesignDivisionWorkerCount: MetricConfig = {
  "key": "mechanical-design-division-worker-count",
  "title": "機械設計の部門で働く人の数",
  "description": "デザイン・機械設計業の事業所で、機械設計の部門（機械系・電気系など）で働く人の数。",
  "note": "対象はデザイン業か機械設計業を主な業務にしている事業所。事業所の所在地で集計した。",
  "unit": "人",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014785",
    "cdCat02": "300",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014785"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "2009年以降の調査の県別の表のうち、全事業所を対象にしたものには、この部門別の人数が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
