import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const youthEducationCampgroundFacilityCount: MetricConfig = {
  "key": "youth-education-campground-facility-count",
  "title": "キャンプ場がある青少年教育施設の数",
  "description": "青少年教育施設のうち、キャンプ場がある施設の数。",
  "note": "青少年教育施設（少年自然の家・青年の家など）が対象。調査年の10月1日現在の状況。",
  "unit": "施設",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348870",
    "cdCat01": "190",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348870"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079952",
        "cdCat02": "880",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079952"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020684",
        "cdCat02": "190",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020684"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
        "unit": "施設/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
