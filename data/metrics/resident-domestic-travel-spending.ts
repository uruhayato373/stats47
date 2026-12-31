import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentDomesticTravelSpending: MetricConfig = {
  "key": "resident-domestic-travel-spending",
  "title": "県民の国内旅行の消費額",
  "description": "県の住民が国内の宿泊旅行と日帰り旅行で使った金額の合計。",
  "note": "旅行した人が住んでいる都道府県で集計した値。標本調査にもとづく推計値。",
  "unit": "百万円",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003300797",
    "cdCat01": "100",
    "cdCat03": "100",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "110",
        "120"
      ]
    },
    "displayName": "旅行・観光消費動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003300797"
  },
  "denominator": "none",
  "surveyId": "travel-tourism-consumption-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この区分の2016年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
  },
  "yearFormat": "calendar",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
