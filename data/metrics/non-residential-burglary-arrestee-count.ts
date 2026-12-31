import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonResidentialBurglaryArresteeCount: MetricConfig = {
  "key": "non-residential-burglary-arrestee-count",
  "title": "住宅以外への侵入盗の検挙人員",
  "description": "警察が1年間に検挙した人の数。店舗や事務所など、住宅以外の建物に忍び込んで金品を盗むもの。",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003195003",
    "cdCat01": "130",
    "cdCat02": "200",
    "displayName": "犯罪統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003195003"
  },
  "denominator": "none",
  "surveyId": "police-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2016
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
