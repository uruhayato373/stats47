import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bondPrepaymentDifferenceJRedemptionFundingEarmarkedSourcesMunicipal: MetricConfig = {
  "key": "bond-prepayment-difference-j-redemption-funding-earmarked-sources-municipal",
  "title": "繰上償還分などを除いた元利償還額（差引J）",
  "subtitle": "市町村・財源は特定財源",
  "description": "地方財政状況調査の「地方債繰上償還額」に載る市町村ごとの値で、原表の項目は「差引(J)=(A)-((C)+(D)+(E)+(F)+(G))・当年度元利償還額の財源・特定財源」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172982",
    "cdTab": "100100",
    "cdCat01": "200",
    "cdCat03": "130",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172982"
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
