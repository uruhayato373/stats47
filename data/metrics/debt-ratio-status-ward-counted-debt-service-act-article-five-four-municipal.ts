import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtRatioStatusWardCountedDebtServiceActArticleFiveFourMunicipal: MetricConfig = {
  "key": "debt-ratio-status-ward-counted-debt-service-act-article-five-four-municipal",
  "title": "算入公債費の額（総務大臣が定める額）",
  "subtitle": "市町村・地方財政法第5条の4第1項第2号の規定による額・特別区",
  "description": "地方財政状況調査の「公債費比率等の状況」に載る市町村ごとの値で、原表の項目は「地方財政法第5条の4第1項第2号の規定に基づき総務大臣が定める額（算入公債費の額）（特別区のみ記入）(チ)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。特別区だけが記入する項目です。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172963",
    "cdTab": "115910",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172963"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1987,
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
