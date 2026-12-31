import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dustFacilityAbolitionNotificationCount: MetricConfig = {
  "key": "dust-facility-abolition-notification-count",
  "title": "粉じんを出す施設の廃止届出件数",
  "description": "1年度に提出された、一般粉じん発生施設の使用をやめる届出の件数。",
  "note": "大気汚染防止法に基づく届出の件数。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003362879",
    "cdCat02": "230",
    "cdCat01": "240",
    "displayName": "大気汚染防止法施行状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003362879"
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
    "from": 2014,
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
