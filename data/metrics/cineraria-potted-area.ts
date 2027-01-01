import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cinerariaPottedArea: MetricConfig = {
  "key": "cineraria-potted-area",
  "title": "シネラリア(鉢植え)の収穫面積",
  "description": "鉢植えのシネラリアを栽培し、出荷した面積。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896230",
    "cdCat02": "001",
    "cdCat03": "002",
    "cdCat04": "006",
    "areaTables": "potted-flowers",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896230"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1985,
    "reason": "e-Stat の県ごとの累年の表に、1985年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1981,
      1982,
      1985
    ]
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
