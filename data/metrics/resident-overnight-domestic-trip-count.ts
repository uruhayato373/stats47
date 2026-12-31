import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentOvernightDomesticTripCount: MetricConfig = {
  "key": "resident-overnight-domestic-trip-count",
  "title": "県民の国内宿泊旅行の延べ回数",
  "description": "県の住民が行った国内の宿泊旅行の延べ人数（1人が2回行くと2と数える）。",
  "note": "旅行した人が住んでいる都道府県で集計した値。標本調査にもとづく推計値。",
  "unit": "千人",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003300795",
    "cdCat01": "100",
    "cdCat02": "110",
    "cdCat03": "100",
    "displayName": "旅行・観光消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003300795"
  },
  "denominator": "none",
  "surveyId": "travel-tourism-consumption-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この区分の2016年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
