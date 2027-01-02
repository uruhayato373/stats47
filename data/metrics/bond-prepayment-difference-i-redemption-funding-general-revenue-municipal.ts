import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bondPrepaymentDifferenceIRedemptionFundingGeneralRevenueMunicipal: MetricConfig = {
  "key": "bond-prepayment-difference-i-redemption-funding-general-revenue-municipal",
  "title": "繰上償還分などを除いた元利償還額（差引I）",
  "subtitle": "市町村・財源は一般財源等",
  "description": "地方財政状況調査の「地方債繰上償還額」に載る市町村ごとの値で、原表の項目は「差引(I)=(A)-((B)+(D)+(E)+(F)+(H))・当年度元利償還額の財源・一般財源等」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172982",
    "cdTab": "100100",
    "cdCat01": "190",
    "cdCat03": "140",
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
