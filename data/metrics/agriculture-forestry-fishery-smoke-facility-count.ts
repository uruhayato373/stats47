import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureForestryFisherySmokeFacilityCount: MetricConfig = {
  "key": "agriculture-forestry-fishery-smoke-facility-count",
  "title": "農林漁業のばい煙発生施設の数",
  "description": "農林漁業の工場や事業場にある、ボイラーや炉などのばい煙を出す施設の数。",
  "note": "調査の対象になった施設の数で、大気汚染防止法の施設のほか電気事業法などの対象施設を含む。",
  "unit": "施設",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350910",
    "cdTab": "110",
    "cdCat01": "160",
    "displayName": "大気汚染物質排出量総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350910"
  },
  "denominator": "none",
  "surveyId": "air-pollutant-emission-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2014
    ]
  },
  "yearFormat": "fiscal",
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
