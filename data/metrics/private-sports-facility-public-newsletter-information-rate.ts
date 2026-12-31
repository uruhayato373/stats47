import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateSportsFacilityPublicNewsletterInformationRate: MetricConfig = {
  "key": "private-sports-facility-public-newsletter-information-rate",
  "title": "公共の広報誌で情報を出す民間スポーツ施設の割合",
  "description": "民間の体育・スポーツ施設を開いている団体のうち、公共の広報誌で情報を提供した団体の割合。",
  "note": "民間の体育・スポーツ施設が対象。調査の前年度1年間の実績。団体を単位にした複数回答の調査。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003080014",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "020"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003080014"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "e-Stat のデータベースに2010年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2010
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
