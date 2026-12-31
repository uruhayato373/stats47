import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsRelocatedAfterLosingHomeGreatEastJapanEarthquake: MetricConfig = {
  "key": "households-relocated-after-losing-home-great-east-japan-earthquake",
  "title": "東日本大震災で家に住めなくなり移り住んだ世帯の数",
  "description": "住宅・土地統計調査の東日本大震災で以前の住まいに住めなくなったことを理由に転居した世帯の数。",
  "note": "標本調査の推計値。2013年の調査の時点で移り住んでいた県で数える。100世帯に満たない県は0になる。",
  "unit": "世帯",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003096792",
    "cdCat01": "00000",
    "cdCat02": "00004",
    "cdCat03": "00000",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003096792"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "震災による転居は2013年の調査だけで調べた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2013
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "世帯/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
