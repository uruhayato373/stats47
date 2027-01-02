import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const taxationCorporatePerCapitaRateClassThreeMunicipal: MetricConfig = {
  "key": "taxation-corporate-per-capita-rate-class-three-municipal",
  "title": "法人住民税の均等割の税率",
  "subtitle": "市町村・地方税法第312条第1項第3号の法人",
  "description": "地方財政状況調査の「課税状況」に載る市町村ごとの値で、原表の項目は「法人均等割地方税法第312条第1項第3号法人税率」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172930",
    "cdTab": "101500",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172930"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2007
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
