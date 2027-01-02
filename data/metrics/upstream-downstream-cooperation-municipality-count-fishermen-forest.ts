import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const upstreamDownstreamCooperationMunicipalityCountFishermenForest: MetricConfig = {
  "key": "upstream-downstream-cooperation-municipality-count-fishermen-forest",
  "title": "川の上流と下流が協力して森林を整えた市区町村の数",
  "subtitle": "漁業者による森つくり",
  "description": "農林業センサスの農山村地域調査で、漁業者による森つくりを目的に川の上流と下流が協力した森林整備があると数えられた市区町村の数。",
  "note": "2005年の市区町村への調査の値。複数の目的がある市区町村はそれぞれの目的に数える。政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。取り組みの無い県は順位に出ない。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279496",
    "cdTab": "0160",
    "cdCat01": "120",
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
