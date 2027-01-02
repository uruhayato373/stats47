import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const healthInsuranceClinicAccountPersonnelStaffNextAprilStaffTotalMunicipal: MetricConfig = {
  "key": "health-insurance-clinic-account-personnel-staff-next-april-staff-total-municipal",
  "title": "国民健康保険の直診勘定の職員数合計",
  "subtitle": "市町村・人件費の状況・次年度4月1日現在職員数・職員数合計",
  "description": "地方財政状況調査の「国民健康保険事業会計（直診勘定）決算の状況」に載る市町村ごとの値で、原表の項目は「人件費の状況・次年度4月1日現在職員数・職員数合計(1～3)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "人",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173041",
    "cdTab": "129900",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173041"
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
