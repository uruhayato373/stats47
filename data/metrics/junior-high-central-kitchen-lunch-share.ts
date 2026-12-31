import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighCentralKitchenLunchShare: MetricConfig = {
  "key": "junior-high-central-kitchen-lunch-share",
  "title": "共同調理場の給食を食べている中学生の割合",
  "description": "公立中学校で給食を受けている生徒のうち、共同調理場（給食センター）方式の人の割合。",
  "note": "公立の学校の値で、各年度の5月1日現在。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348328",
    "cdCat01": "140",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "230"
      ],
      "denominatorCodes": [
        "220",
        "230",
        "240"
      ]
    },
    "displayName": "学校給食実施状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348328"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
