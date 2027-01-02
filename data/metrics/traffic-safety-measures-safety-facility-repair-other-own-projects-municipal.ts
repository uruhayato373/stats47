import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trafficSafetyMeasuresSafetyFacilityRepairOtherOwnProjectsMunicipal: MetricConfig = {
  "key": "traffic-safety-measures-safety-facility-repair-other-own-projects-municipal",
  "title": "交通安全施設の補修費",
  "subtitle": "市町村・その他・単独事業",
  "description": "地方財政状況調査の「道路交通安全対策の状況」に載る市町村ごとの値で、原表の項目は「交通安全のための施設補修費・3その他(L)・単独事業費」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172966",
    "cdTab": "177200",
    "cdCat03": "120",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172966"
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
