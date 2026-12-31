import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const school30mbpsInternetConnectionRateAll: MetricConfig = {
  "key": "school-30mbps-internet-connection-rate-all",
  "title": "学校の30Mbps以上回線の接続率",
  "subtitle": "全学校種",
  "description": "学校における教育の情報化の実態等に関する調査で、公立学校全体のうち、30Mbps以上の回線でインターネットに接続している学校の割合。",
  "note": "公立学校が対象。小学校・中学校・義務教育学校・高等学校・中等教育学校・特別支援学校の合計。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003273183",
    "cdCat01": "280",
    "cdCat02": "100",
    "displayName": "学校における教育の情報化の実態等に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003273183"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003273194",
    "cdCat01": "280",
    "cdCat02": "100",
    "areaTables": "school-ict-municipal-2016",
    "displayName": "学校における教育の情報化の実態等に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003273194"
  },
  "denominator": "none",
  "surveyId": "school-ict-environment-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
