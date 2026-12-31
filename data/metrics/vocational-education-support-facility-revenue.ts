import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vocationalEducationSupportFacilityRevenue: MetricConfig = {
  "key": "vocational-education-support-facility-revenue",
  "title": "職業訓練校などの職業・教育支援施設の収入額",
  "subtitle": "民営の事業所",
  "description": "サービス業基本調査で調べた、職業・教育支援施設を営む民営の事業所の年間の収入額。",
  "note": "民営の事業所だけを数えた値で、国や自治体が営むものは含まない。従業者30人未満の事業所は抽出して調べた推計値。2004年の調査の値。",
  "unit": "百万円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120290",
    "cdCat01": "065",
    "cdCat02": "007",
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120290"
  },
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "サービス業基本調査は2004年の第4回調査を最後に廃止され、経済センサスに引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2004
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
