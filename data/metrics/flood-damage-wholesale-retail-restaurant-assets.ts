import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageWholesaleRetailRestaurantAssets: MetricConfig = {
  "key": "flood-damage-wholesale-retail-restaurant-assets",
  "title": "水害による卸売・小売業と飲食店の資産被害額",
  "description": "水害で被害を受けた卸売・小売業と飲食店の事業所の資産の被害額。",
  "note": "その年に起きた水害の被害額。大きな水害があった年と無い年で順位が大きく変わる。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003153087",
    "cdTab": "0130",
    "cdCat01": "50",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003153087"
  },
  "denominator": "none",
  "surveyId": "flood-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、この内訳の2014年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
