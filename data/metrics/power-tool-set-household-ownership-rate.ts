import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const powerToolSetHouseholdOwnershipRate: MetricConfig = {
  "key": "power-tool-set-household-ownership-rate",
  "title": "日曜大工の電動工具を持つ世帯の割合",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯のうち日曜大工用の電動工具一式（2点以上）を持っている世帯の割合。",
  "note": "二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000110589",
    "cdCat01": "001",
    "cdCat02": "031",
    "cdCat03": "002",
    "cdCat04": "001",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000110589"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "seriesEnd": {
    "lastYear": 1994,
    "reason": "平成11年の全国消費実態調査の主要耐久消費財の品目にこの品目が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1994,
    "to": 1994
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
