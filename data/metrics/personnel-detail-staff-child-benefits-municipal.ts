import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const personnelDetailStaffChildBenefitsMunicipal: MetricConfig = {
  "key": "personnel-detail-staff-child-benefits-municipal",
  "title": "職員に係る児童手当及び子ども手当",
  "subtitle": "市町村の人件費・職員に係る児童手当及び子ども手当",
  "description": "地方財政状況調査の「人件費の内訳」に載る市町村ごとの値で、原表の項目は「職員に係る児童手当及び子ども手当」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172928",
    "cdTab": "100100",
    "cdCat01": "580",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172928"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1989,
    "to": 2018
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
