import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtRatioStatusDebtServiceGeneralRevenueExclBulletMunicipal: MetricConfig = {
  "key": "debt-ratio-status-debt-service-general-revenue-excl-bullet-municipal",
  "title": "公債費充当一般財源等額",
  "subtitle": "市町村・繰上償還額・公営企業債償還額・満期一括償還地方債の元金の分を除く",
  "description": "地方財政状況調査の「公債費比率等の状況」に載る市町村ごとの値で、原表の項目は「公債費充当一般財源等額（繰上償還額、公営企業債償還額及び満期一括償還地方債の元金に係る分を除く。）(イ')」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172963",
    "cdTab": "115000",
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
