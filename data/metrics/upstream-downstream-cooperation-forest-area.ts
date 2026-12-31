import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const upstreamDownstreamCooperationForestArea: MetricConfig = {
  "key": "upstream-downstream-cooperation-forest-area",
  "title": "川の上流と下流が協力して整えた森林の面積",
  "description": "水源を守るなどの目的で、川の上流と下流の地域が協力して手入れをした森林の面積。",
  "note": "2005年の市区町村への調査の値。取り組みの無い県は順位に出ない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279496",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "100",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279496"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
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
