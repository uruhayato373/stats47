import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wholesaleLargeEstablishmentShare: MetricConfig = {
  "key": "wholesale-large-establishment-share",
  "title": "従業者50人以上の卸売業の事業所の割合",
  "description": "商業統計調査の卸売業の事業所のうち、従業者が50人以上の事業所の割合。",
  "note": "商業統計調査の集計対象の事業所に占める割合。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149486",
    "cdCat02": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0131070",
        "0131080"
      ],
      "denominatorCodes": [
        "0131000"
      ]
    },
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149486"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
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
