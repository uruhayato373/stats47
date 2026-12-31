import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const phalaenopsisPottedGrowerCount: MetricConfig = {
  "key": "phalaenopsis-potted-grower-count",
  "title": "鉢植えのコチョウラン(ファレノプシス)を栽培する農家の数",
  "description": "作物統計調査の花きの調査で調べた、鉢植えのコチョウラン(ファレノプシス)を栽培した農家の数。",
  "note": "1戸が複数の品目を作る場合は、それぞれの品目に数える。ほぼ全ての県を調べた年の値で、主な産地だけの年は含まない。値が無い県は、該当が無いか公表されていない。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313732",
    "areaRemap": "single-prefecture-region",
    "cdCat01": "100",
    "cdCat02": "530",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313732"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースに2004年より後の、ほぼ全ての県を調べてこの項目の値が25県以上ある表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2004
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
