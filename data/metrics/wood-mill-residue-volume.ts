import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodMillResidueVolume: MetricConfig = {
  "key": "wood-mill-residue-volume",
  "title": "木材工場から出る木くずの量",
  "description": "製材・合単板・集成材・プレカットの工場で出た樹皮・端材・おがくずなどの量。",
  "note": "木質バイオマスの利用実態の調査。2005年。",
  "unit": "千m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003261919",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003261919"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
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
