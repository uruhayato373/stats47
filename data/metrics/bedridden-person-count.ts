import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bedriddenPersonCount: MetricConfig = {
  "key": "bedridden-person-count",
  "title": "寝たきりの人の数（自宅で暮らす人）",
  "description": "自宅で暮らす人のうち、寝たきりの人の推計数。",
  "note": "1998年の大規模調査の値。2000年に介護保険が始まる前で、入院や施設に入所している人は含まない。",
  "unit": "千人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003137539",
    "cdTab": "2420",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003137539"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "e-Stat のデータベースに1998年より後の寝たきり者の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1998,
    "to": 1998
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
