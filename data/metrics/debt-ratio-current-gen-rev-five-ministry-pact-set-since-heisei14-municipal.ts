import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtRatioCurrentGenRevFiveMinistryPactSetSinceHeisei14Municipal: MetricConfig = {
  "key": "debt-ratio-current-gen-rev-five-ministry-pact-set-since-heisei14-municipal",
  "title": "五省協定などの債務負担行為への支出",
  "subtitle": "市町村・平成14年度以降に設定した分・当年度の一般財源等",
  "description": "地方財政状況調査の「公債費比率等の状況」に載る市町村ごとの値で、原表の項目は「当年度支出額・一般財源等・五省協定・負担金等における債務負担行為に係るもの・平成14年度以降に債務負担行為を設定されたもの(エ)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172963",
    "cdTab": "114100",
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
