import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalDeviceProductionValue: MetricConfig = {
  "key": "medical-device-production-value",
  "title": "医療機器の生産金額",
  "description": "都道府県内で生産した医療機器の金額。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003139109",
    "cdTab": "190",
    "displayName": "薬事工業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003139109"
  },
  "denominator": "none",
  "surveyId": "pharmaceutical-production-statistics",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の年間の県別の表が無い（月ごとの表だけになった）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2015
  },
  "yearFormat": "calendar",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
