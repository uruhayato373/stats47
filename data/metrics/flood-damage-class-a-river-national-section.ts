import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageClassARiverNationalSection: MetricConfig = {
  "key": "flood-damage-class-a-river-national-section",
  "title": "一級河川の国管理区間の水害被害額",
  "description": "一級河川のうち国が直接管理する区間で起きた水害の被害額。",
  "note": "1年間の洪水・内水・高潮・土砂災害などによる水害の合計。大きな水害があった県が上位になる。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003153047",
    "cdCat01": "30",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "40",
        "50",
        "60"
      ]
    },
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003153047"
  },
  "denominator": "none",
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
