import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const upstreamDownstreamCooperationForestAreaForestryExperience: MetricConfig = {
  "key": "upstream-downstream-cooperation-forest-area-forestry-experience",
  "title": "川の上流と下流が協力して整えた森林の面積",
  "subtitle": "林業作業体験",
  "description": "林業作業体験を目的に、川の上流と下流の地域が協力して手入れをした森林の面積。",
  "note": "2005年の市区町村への調査の値。取り組みの無い県は順位に出ない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279496",
    "cdTab": "0050",
    "cdCat01": "130",
    "displayName": "農林業センサス",
    "areaRemap": "single-prefecture-region",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279496"
  },
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
