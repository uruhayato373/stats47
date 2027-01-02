import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landPreacqSpendingFundingOtherEarmarkedSourcesSpecialAcctMunicipal: MetricConfig = {
  "key": "land-preacq-spending-funding-other-earmarked-sources-special-acct-municipal",
  "title": "公共用地先行取得の支出額の財源",
  "subtitle": "市町村・普通会計・土地特別会計・その他の特定財源",
  "description": "地方財政状況調査の「公共用地先行取得の状況」に載る市町村ごとの値で、原表の項目は「当年度支出額の財源内訳・その他の特定財源・普通会計・土地特別会計」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172986",
    "cdTab": "202600",
    "cdCat03": "120",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172986"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2004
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
