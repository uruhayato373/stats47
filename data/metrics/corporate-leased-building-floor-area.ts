import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateLeasedBuildingFloorArea: MetricConfig = {
  "key": "corporate-leased-building-floor-area",
  "title": "法人が貸し出している建物の延べ床面積",
  "description": "法人が所有する工場敷地以外の建物のうち、貸し付けている延べ床面積。",
  "note": "建物がある都道府県で数えた値で、法人の本社がどこにあるかは問わない。標本調査にもとづく推計値で、国と地方公共団体は含まない。",
  "unit": "千m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003187473",
    "cdTab": "500",
    "cdCat01": "100",
    "displayName": "法人土地・建物基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003187473"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、法人土地・建物基本調査の2013年より後の都道府県別の表が無い"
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
        "unit": "千m²/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
