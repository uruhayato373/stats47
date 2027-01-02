import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicPawnshopExpenditureRedemptionTempLoanInterestMunicipal: MetricConfig = {
  "key": "public-pawnshop-expenditure-redemption-temp-loan-interest-municipal",
  "title": "公益質屋事業会計の歳出",
  "subtitle": "市町村・元利償還金・一時借入金利子",
  "description": "地方財政状況調査の「公益質屋事業会計決算の状況」に載る市町村ごとの値で、原表の項目は「歳出・元利償還金・一時借入金利子」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173065",
    "cdTab": "100100",
    "cdCat01": "330",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173065"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2002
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
