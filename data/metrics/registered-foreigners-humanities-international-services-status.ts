import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredForeignersHumanitiesInternationalServicesStatus: MetricConfig = {
  "key": "registered-foreigners-humanities-international-services-status",
  "title": "在留資格が「人文知識・国際業務」の外国人登録者数",
  "description": "外国人登録者のうち、在留資格が人文知識・国際業務の人の数。",
  "note": "市区町村に外国人登録をしていた人を各年末の時点で数えた値。2012年以降の在留外国人の数とは対象が異なる。在留資格の区分の中身は制度の改正で変わることがある。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003147703",
    "cdCat01": "1190",
    "cdCat03": "000",
    "displayName": "在留外国人統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003147703"
  },
  "denominator": "none",
  "surveyId": "foreign-residents-statistics",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "e-Stat の登録外国人統計は2011年までで、2012年からは在留外国人統計に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2011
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
