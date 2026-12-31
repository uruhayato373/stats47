import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const saltedDriedFishProduction: MetricConfig = {
  "key": "salted-dried-fish-production",
  "title": "干物(塩干品)の生産量",
  "description": "塩をしてから干した塩干品の生産量。",
  "note": "県内の加工場で生産した量。値が公表されない県は載せていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003269701",
    "cdCat01": "220",
    "displayName": "水産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003269701"
  },
  "denominator": "none",
  "surveyId": "marine-products-distribution-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースの2020年の表は、多くの県の値が公表されず、値のある県が25に満たない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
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
