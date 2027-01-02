import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const careServiceAccountBalanceCarryoverUnreceivedSourcesMunicipal: MetricConfig = {
  "key": "care-service-account-balance-carryover-unreceived-sources-municipal",
  "title": "介護サービス事業勘定の繰越又は支払繰延等のうち未収入特定財源",
  "subtitle": "市町村・収支・繰越又は支払繰延等のうち未収入特定財源",
  "description": "地方財政状況調査の「介護保険事業会計（介護サービス事業勘定）決算の状況」に載る市町村ごとの値で、原表の項目は「収支・繰越又は支払繰延等(F)のうち未収入特定財源(G)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173064",
    "cdTab": "161700",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173064"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2000,
    "to": 2018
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
