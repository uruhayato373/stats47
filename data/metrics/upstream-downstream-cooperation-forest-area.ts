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
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-forest-area-water-source",
        "label": "水源の維持"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-forest-area-fishermen-forest",
        "label": "漁業者による森つくり"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-forest-area-forestry-experience",
        "label": "林業作業体験"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-forest-area-education",
        "label": "教育活動"
      },
      {
        "type": "series",
        "metric": "upstream-downstream-cooperation-forest-area-other-purpose",
        "label": "その他の目的"
      }
    ]
  },
  "isActive": true,
  "subtitle": "総数"
};
