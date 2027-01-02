import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const univHospCapitalRevenueFromOtherAcctsInclInvestmentTypeMunicipal: MetricConfig = {
  "key": "univ-hosp-capital-revenue-from-other-accts-incl-investment-type-municipal",
  "title": "公立大学附属病院事業会計の出資金的繰入",
  "subtitle": "市町村・資本的収支・資本的収入・他会計繰入金・うち出資金的繰入（内数）",
  "description": "地方財政状況調査の「公立大学附属病院事業会計決算の状況」に載る市町村ごとの値で、原表の項目は「資本的収支・資本的収入・2.他会計繰入金・うち出資金的繰入」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173046",
    "cdTab": "100100",
    "cdCat01": "380",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173046"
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
