import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fundOperationLendingYearEndBalanceLoansByPurposeWelfareLaborMunicipal: MetricConfig = {
  "key": "fund-operation-lending-year-end-balance-loans-by-purpose-welfare-labor-municipal",
  "title": "基金の運用による貸付金",
  "subtitle": "市町村・年度末の残高・民生・労働関係",
  "description": "地方財政状況調査の「基金の運用による貸付金及び出資金の状況」に載る市町村ごとの値で、原表の項目は「当年度末残高(A)+(B)-(C)+(D)・1.貸付金目的別内訳・(3)民生・労働関係」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172980",
    "cdTab": "100100",
    "cdCat01": "100",
    "cdCat03": "130",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172980"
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
