import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pharmaceuticalFactoryEmployeeCount: MetricConfig = {
  "key": "pharmaceutical-factory-employee-count",
  "title": "医薬品製造所の従業者数",
  "description": "医薬品の製造所で働く従業者の数（月平均、臨時の従業者を除く）。",
  "unit": "人",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003139176",
    "cdTab": "250",
    "cdCat01": "10",
    "cdCat02": "20",
    "displayName": "薬事工業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003139176"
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
