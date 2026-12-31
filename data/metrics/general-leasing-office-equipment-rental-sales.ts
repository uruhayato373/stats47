import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalLeasingOfficeEquipmentRentalSales: MetricConfig = {
  "key": "general-leasing-office-equipment-rental-sales",
  "title": "総合リース業が扱う事務用機器のレンタル売上高",
  "description": "各種物品賃貸業の事業所が、総合リース業が扱う事務用機器を短期で貸し出した年間の売上高。",
  "note": "各種物品賃貸業を主な業務にしている事業所の分だけを数えた。ほかの業種の事業所が扱う分は含まない。事業所の所在地で集計した。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409403",
    "cdCat01": "0029860",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409403"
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
