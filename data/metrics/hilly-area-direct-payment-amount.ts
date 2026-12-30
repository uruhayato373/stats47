import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hillyAreaDirectPaymentAmount: MetricConfig = {
  "key": "hilly-area-direct-payment-amount",
  "title": "中山間地域の直接支払の交付金額",
  "description": "中山間地域等直接支払制度で交付された金額です。傾斜地などの条件が不利な農地を、協定にもとづいて維持する活動が対象です。",
  "note": "2024年度の値です。東京都は交付の実績がなく、値がありません。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047215",
    "cdCat02": "1080",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "中山間地域等直接支払制度の実施状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047215"
  },
  "surveyId": "hilly-area-direct-payment-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 2,
    "displayUnit": "億円"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
