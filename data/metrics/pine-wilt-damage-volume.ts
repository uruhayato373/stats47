import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pineWiltDamageVolume: MetricConfig = {
  "key": "pine-wilt-damage-volume",
  "title": "松くい虫の被害量",
  "subtitle": "民有林と国有林の合計",
  "description": "松くい虫の被害を受けた松の木の体積。",
  "note": "2024年度。数字が得られない県は値を載せていない。",
  "unit": "千m3",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004048910",
    "cdCat02": "1005",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林病害虫被害量",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004048910"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
