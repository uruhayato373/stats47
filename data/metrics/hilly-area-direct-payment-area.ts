import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hillyAreaDirectPaymentArea: MetricConfig = {
  "key": "hilly-area-direct-payment-area",
  "title": "中山間地域の直接支払の交付面積",
  "subtitle": "協定にもとづく農用地",
  "description": "傾斜の多い地域で農業を続ける協定を結び、交付金の対象になった農用地の面積。",
  "note": "2024年度。東京は交付の実績がなく、値を載せていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047215",
    "cdCat02": "1030",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "中山間地域等直接支払制度の実施状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047215"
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
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
