import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const electricalRepairSalesFromIndividuals: MetricConfig = {
  "key": "electrical-repair-sales-from-individuals",
  "title": "個人から頼まれた電気機器修理の年間売上高",
  "description": "電気機械器具修理業の事業所の年間売上高のうち、個人から発注された修理の分。",
  "note": "電気機械器具修理業を主な業務にしている事業所の分だけを数えた。ほかの業種の事業所が扱う分は含まない。事業所の所在地で集計した。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409725",
    "cdCat02": "01400",
    "cdCat01": "0021020",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409725"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "特定サービス産業実態調査は2018年調査で終わり、経済構造実態調査に引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2018,
    "to": 2018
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
