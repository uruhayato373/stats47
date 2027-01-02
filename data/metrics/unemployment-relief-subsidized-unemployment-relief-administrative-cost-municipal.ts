import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const unemploymentReliefSubsidizedUnemploymentReliefAdministrativeCostMunicipal: MetricConfig = {
  "key": "unemployment-relief-subsidized-unemployment-relief-administrative-cost-municipal",
  "title": "失業対策事業の補助事業費",
  "subtitle": "市町村・事務費",
  "description": "地方財政状況調査の「投資的経費の状況　その４　失業対策事業費の状況」に載る市町村ごとの値で、原表の項目は「失業対策事業費のうち補助事業費・事務費」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172897",
    "cdTab": "104000",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172897"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2009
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
