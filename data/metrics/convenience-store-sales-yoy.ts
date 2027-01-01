import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const convenienceStoreSalesYoy: MetricConfig = {
  "key": "convenience-store-sales-yoy",
  "title": "コンビニエンスストア販売額（確報旧表）",
  "subtitle": "2019年・確報旧表",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003395254",
    "cdTab": "100",
    "displayName": "コンビニエンスストア販売額（2019年・確報旧表）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003395254",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2016,
    "to": 2019,
  },
  "yearExclusions": [
    {
      "years": [2013, 2014, 2015],
      "kind": "value-error",
      "reason": "この表では全県の値が0で、販売額として使えない"
    }
  ],
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};
