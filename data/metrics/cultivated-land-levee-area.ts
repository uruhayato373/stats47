import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cultivatedLandLeveeArea: MetricConfig = {
  "key": "cultivated-land-levee-area",
  "title": "田畑のけい畔の面積",
  "description": "耕地のうち、作物を植えずに田畑を区切るあぜや土手 (けい畔) の面積。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001883342",
    "cdCat02": "003",
    "areaTables": "farmland-levee-area",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001883342"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat の県ごとの累年の表に、2019年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1965,
    "to": 2019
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
