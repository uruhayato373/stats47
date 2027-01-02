import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landPreacqHeldPrevYearPublicUseAreaSubsidyPlanSpecialAcctMunicipal: MetricConfig = {
  "key": "land-preacq-held-prev-year-public-use-area-subsidy-plan-special-acct-municipal",
  "title": "先行取得した用地のうち公共用地として使った面積",
  "subtitle": "市町村・普通会計・土地特別会計・補助予定分",
  "description": "地方財政状況調査の「公共用地先行取得の状況」に載る市町村ごとの値で、原表の項目は「前年度末公共用地先行取得用地保有面積・当年度に公共用地として使用されたもの・公共用地先行取得面積・補助予定分・普通会計・土地特別会計」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "m²",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172986",
    "cdTab": "203200",
    "cdCat03": "120",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172986"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2004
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
