import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const digitalBroadcastReadyTelevisionHouseholdOwnershipRate: MetricConfig = {
  "key": "digital-broadcast-ready-television-household-ownership-rate",
  "title": "地上デジタル放送に対応したテレビの普及率",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯のうち地上デジタル放送に対応したテレビを持っている世帯の割合。",
  "note": "地上デジタル放送への移行期の値。二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003015920",
    "cdCat01": "T096",
    "cdCat02": "07001",
    "cdCat03": "002",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003015920"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "平成26年の全国消費実態調査の主要耐久消費財の品目にこの品目が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2009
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
