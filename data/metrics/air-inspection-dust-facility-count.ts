import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const airInspectionDustFacilityCount: MetricConfig = {
  "key": "air-inspection-dust-facility-count",
  "title": "粉じんを出す施設がある工場への立入検査の件数",
  "description": "大気汚染防止法に基づき、自治体の職員が粉じんを出す施設がある工場に立ち入って検査した件数。",
  "note": "検査した工場や現場の数。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363353",
    "cdCat01": "170",
    "displayName": "大気汚染防止法施行状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363353"
  },
  "denominator": "none",
  "surveyId": "air-pollution-control-law-status",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
