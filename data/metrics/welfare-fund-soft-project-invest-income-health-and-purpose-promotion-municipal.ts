import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const welfareFundSoftProjectInvestIncomeHealthAndPurposePromotionMunicipal: MetricConfig = {
  "key": "welfare-fund-soft-project-invest-income-health-and-purpose-promotion-municipal",
  "title": "地域福祉基金の運用益のソフト事業分",
  "subtitle": "市町村・健康・生きがい作りの推進",
  "description": "地方財政状況調査の「地域福祉基金の状況」に載る市町村ごとの値で、原表の項目は「運用益(I)のうちソフト事業分・健康・生きがい作りの推進」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172919",
    "cdTab": "109200",
    "cdCat01": "140",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172919"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2005,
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
