import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const establishmentEmployeeChangeRate5years: MetricConfig = {
  "key": "establishment-employee-change-rate-5years",
  "title": "事業所で働く人の数の増え方",
  "description": "事業所の従業者数が、およそ5年前の前回の調査からどれだけ増えたか、または減ったかの割合。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041449",
    "cdCat01": "015",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041449"
  },
  "surveyId": "establishment-enterprise-census-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1991,
      1996,
      2001
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "subtitle": "前回の調査からの増減率（5年間）",
  "note": "国や地方公共団体の事業所を含む。調査の方法が違う2009年以降の経済センサスの値とは、そのまま比べられない。市区町村は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "supplementalSources": [
    {
      "years": [
        1991
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040713",
        "cdCat01": "010",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040713"
      },
      "reason": "年ごとに別の表で公表される"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040986",
        "cdCat01": "016",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040986"
      },
      "reason": "年ごとに別の表で公表される"
    }
  ],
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
