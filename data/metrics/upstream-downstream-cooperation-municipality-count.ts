import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const upstreamDownstreamCooperationMunicipalityCount: MetricConfig = {
  "key": "upstream-downstream-cooperation-municipality-count",
  "title": "川の上流と下流が協力して森林を整えた市区町村の数",
  "subtitle": "総数",
  "description": "農林業センサスの農山村地域調査で、川の上流と下流の地域が協力した森林整備があると数えられた市区町村の数。",
  "note": "2005年の市区町村への調査の値。政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。取り組みの無い県は順位に出ない。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279496",
    "cdTab": "0160",
    "cdCat01": "100",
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
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-municipality-count-water-source",
        "label": "水源の維持"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-municipality-count-fishermen-forest",
        "label": "漁業者による森つくり"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-municipality-count-forestry-experience",
        "label": "林業作業体験"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-municipality-count-education",
        "label": "教育活動"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-municipality-count-other-purpose",
        "label": "その他の目的"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};
