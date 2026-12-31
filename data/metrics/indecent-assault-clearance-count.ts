import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const indecentAssaultClearanceCount: MetricConfig = {
  "key": "indecent-assault-clearance-count",
  "title": "強制わいせつの検挙件数",
  "description": "警察が1年間に検挙した事件の件数。2017年の刑法改正前からの強制わいせつ罪の区分。",
  "note": "前の年までに起きた事件の検挙も含む。今の不同意わいせつ罪とは対象が違う。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003195003",
    "cdCat01": "110",
    "cdCat02": "160",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
