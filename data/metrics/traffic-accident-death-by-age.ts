import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trafficAccidentDeathByAge: MetricConfig = {
  "key": "traffic-accident-death-by-age",
  "title": "路上交通事故死亡数（傷害発生地・性年齢総数）",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411708",
    "cdCat01": "00100",
    "cdCat02": "00100",
    "displayName": "路上交通事故死亡数（傷害発生地・性年齢総数）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411708",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003412081",
    "cdCat01": "00100",
    "cdCat02": "Se32_1",
    "cdTab": "10100",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412081"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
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
