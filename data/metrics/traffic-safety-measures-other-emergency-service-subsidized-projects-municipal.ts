import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const trafficSafetyMeasuresOtherEmergencyServiceSubsidizedProjectsMunicipal: MetricConfig = {
  "key": "traffic-safety-measures-other-emergency-service-subsidized-projects-municipal",
  "title": "交通安全対策のその他の経費",
  "subtitle": "市町村・救急業務・補助事業",
  "description": "地方財政状況調査の「道路交通安全対策の状況」に載る市町村ごとの値で、原表の項目は「その他・(4)救急業務(P)・補助事業費」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172966",
    "cdTab": "177600",
    "cdCat03": "110",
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
