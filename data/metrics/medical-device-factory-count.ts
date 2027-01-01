import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalDeviceFactoryCount: MetricConfig = {
  "key": "medical-device-factory-count",
  "title": "医療機器の製造所数",
  "description": "医療機器を製造する製造所の数。",
  "unit": "か所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003139178",
    "cdTab": "110",
    "displayName": "薬事工業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003139178"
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
  "years": {"years": [2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015]},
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
        "unit": "か所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
