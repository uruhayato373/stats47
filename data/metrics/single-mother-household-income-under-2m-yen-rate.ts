import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleMotherHouseholdIncomeUnder2mYenRate: MetricConfig = {
  "key": "single-mother-household-income-under-2m-yen-rate",
  "title": "年収200万円未満の母子世帯の割合",
  "description": "母と18歳未満の子どもからなる母子世帯のうち、世帯の年間収入が200万円未満の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。世帯所得は世帯主と親族の世帯員が1年間に得た税込み収入の合計。所得の階級が不詳の世帯は分母から除く。県ごとの標本は少なく、推計の幅が大きい。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008606",
    "cdTab": "003-2022",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "1",
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008606"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
