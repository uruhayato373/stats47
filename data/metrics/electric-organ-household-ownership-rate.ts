import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const electricOrganHouseholdOwnershipRate: MetricConfig = {
  "key": "electric-organ-household-ownership-rate",
  "title": "オルガン・電子オルガンを持つ世帯の割合",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯のうちオルガン（電子オルガンを含む）を持っている世帯の割合。",
  "note": "二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000110150",
    "cdCat01": "1",
    "cdCat02": "057",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000110150"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "seriesEnd": {
    "lastYear": 1984,
    "reason": "平成元年の全国消費実態調査の主要耐久消費財の品目にこの品目が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1984,
    "to": 1984
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
