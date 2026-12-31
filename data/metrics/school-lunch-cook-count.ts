import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const schoolLunchCookCount: MetricConfig = {
  "key": "school-lunch-cook-count",
  "title": "学校給食の調理員数",
  "description": "公立の学校と共同調理場で働く常勤の学校給食調理員の数。",
  "note": "公立の学校の値で、各年度の5月1日現在。非常勤や委託先の調理員は含まない。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348334",
    "cdCat01": "100",
    "displayName": "学校給食実施状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348334"
  },
  "denominator": "none",
  "surveyId": "school-lunch-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2018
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
