import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realDebtServiceRatioThreeYearOldMethodMunicipal: MetricConfig = {
  "key": "real-debt-service-ratio-three-year-old-method-municipal",
  "title": "実質公債費比率",
  "subtitle": "市町村・3か年平均・2005〜2006年度の算定方法",
  "description": "地方財政状況調査の「公債費比率等の状況」に載る市町村ごとの値で、原表の項目は「実質公債費比率（３カ年平均）」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。2007年度に算定方法が変わる前の値で、2008年度以降の実質公債費比率とはつながりません。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172963",
    "cdTab": "115900",
    "displayName": "地方財政状況調査",
    "valueScale": 0.1,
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
    "decimalPlaces": 1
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
