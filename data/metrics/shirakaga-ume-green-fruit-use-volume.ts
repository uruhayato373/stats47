import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shirakagaUmeGreenFruitUseVolume: MetricConfig = {
  "key": "shirakaga-ume-green-fruit-use-volume",
  "title": "青梅用の「白加賀」の量",
  "description": "梅の品種「白加賀」のうち、青梅のまま使う用途に向けた量。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409044",
    "cdTab": "220",
    "cdCat01": "0630",
    "cdCat02": "110",
    "displayName": "特産果樹生産動態等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409044"
  },
  "denominator": "none",
  "surveyId": "special-fruit-production-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat のデータベースの2007年より後の年は、値が0でない県が25に満たず、都道府県の順位にできない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2002, 2003, 2004, 2005, 2006]},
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
