import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wastewater50m3OrMoreEstablishmentCount: MetricConfig = {
  "key": "wastewater-50m3-or-more-establishment-count",
  "title": "1日の排水量が50m3以上の工場・事業場の数",
  "description": "水質汚濁防止法の対象で、1日の排水量が50m3以上の工場や事業場の数。",
  "note": "水質汚濁防止法の対象の工場・事業場の数で、有害物質を使うかどうかは問わない。",
  "unit": "事業場",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003219957",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "110",
        "120"
      ]
    },
    "displayName": "水質汚濁物質排出量総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003219957"
  },
  "denominator": "none",
  "surveyId": "water-pollution-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008,
      2009,
      2011,
      2013,
      2015,
      2017,
      2019
    ]
  },
  "yearFormat": "fiscal",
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
    "isCalculated": false
  },
  "isActive": true
};
