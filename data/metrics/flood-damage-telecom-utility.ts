import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageTelecomUtility: MetricConfig = {
  "key": "flood-damage-telecom-utility",
  "title": "水害による通信の被害額",
  "subtitle": "総数",
  "description": "水害で受けた通信の公益事業の被害額。施設などの物の被害と、営業を止めた損失の合計。",
  "note": "1年間の洪水・内水・高潮・土砂災害などによる水害の合計。大きな水害があった年と無い年で順位が大きく変わる。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003153067",
    "cdCat01": "10",
    "cdCat02": "30",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003153067"
  },
  "surveyId": "flood-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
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
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
