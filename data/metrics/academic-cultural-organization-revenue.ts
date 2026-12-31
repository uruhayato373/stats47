import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const academicCulturalOrganizationRevenue: MetricConfig = {
  "key": "academic-cultural-organization-revenue",
  "title": "学術・文化団体の収入額",
  "description": "サービス業基本調査で調べた、学術・文化団体を営む民営の事業所の年間の収入金額。",
  "note": "民営の事業所だけを数えた、1999年の調査の値で、当時の業種分類による。従業者30人未満の事業所は抽出して調べた推計値。",
  "unit": "百万円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000120239",
    "cdCat01": "152",
    "cdCat02": "010",
    "displayName": "サービス業基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000120239"
  },
  "denominator": "none",
  "surveyId": "service-industry-basic-survey",
  "seriesEnd": {
    "lastYear": 1999,
    "reason": "2004年の調査の表にはこの業種の値が無く、県別の値があるのは1999年の調査まで。サービス業基本調査は2004年を最後に廃止された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 1999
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
