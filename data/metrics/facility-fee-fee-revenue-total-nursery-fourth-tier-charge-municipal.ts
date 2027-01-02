import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const facilityFeeFeeRevenueTotalNurseryFourthTierChargeMunicipal: MetricConfig = {
  "key": "facility-fee-fee-revenue-total-nursery-fourth-tier-charge-municipal",
  "title": "保育所の使用料・手数料収入",
  "subtitle": "市町村の施設・第4階層徴収金",
  "description": "地方財政状況調査の「施設の使用料・手数料収入額」に載る市町村ごとの値で、原表の項目は「2.使用料・手数料収入総額・保育所・第4階層徴収金」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172988",
    "cdTab": "180400",
    "cdCat01": "190",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172988"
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
