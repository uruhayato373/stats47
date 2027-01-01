import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const securitizedBuildingCorporationCount: MetricConfig = {
  "key": "securitized-building-corporation-count",
  "title": "証券化した建物がある法人の数",
  "description": "土地と建物を証券に変えて資金を集めた建物が県内にある法人の数。",
  "note": "抽出調査からの推計値。該当する法人が無い県は0。",
  "unit": "法人",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003187789",
    "cdTab": "100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "法人建物調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003187789"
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
