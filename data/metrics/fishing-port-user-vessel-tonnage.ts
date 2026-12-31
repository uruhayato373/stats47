import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingPortUserVesselTonnage: MetricConfig = {
  "key": "fishing-port-user-vessel-tonnage",
  "title": "漁港を利用する動力漁船の総トン数",
  "description": "漁港を利用した動力漁船の総トン数の合計。",
  "note": "漁港が対象の古い調査。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003262296",
    "cdTab": "400",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003262296"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "e-Stat のデータベースに2003年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2003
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
