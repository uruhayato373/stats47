import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dwarfAppleRootstockArea: MetricConfig = {
  "key": "dwarf-apple-rootstock-area",
  "title": "木を低く育てる台木(わい性台)のりんごの栽培面積",
  "description": "木を小さく育てる台木(わい性台)を使ったりんご苗の普及面積。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408332",
    "cdTab": "100",
    "cdCat01": "100",
    "displayName": "特産果樹生産動態等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408332"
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
  "years": {
    "from": 2002,
    "to": 2006
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
