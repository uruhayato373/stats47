import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const securitizedBuildingCount: MetricConfig = {
  "key": "securitized-building-count",
  "title": "証券化した建物の数",
  "description": "土地と建物を証券に変えて資金を集めた、県内の建物の数。工場の敷地にある建物は除く。",
  "note": "抽出調査からの推計値。該当する建物が無い県は0。",
  "unit": "棟",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003187955",
    "cdTab": "110",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "法人建物調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003187955"
  },
  "denominator": "none",
  "surveyId": "corporate-land-building-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
