import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateElderlyNoIncomeRate: MetricConfig = {
  "key": "late-elderly-no-income-rate",
  "title": "所得がない後期高齢者の割合",
  "description": "75歳以上の人などが加入する後期高齢者医療制度の加入者（被保険者）のうち、所得額の区分が「所得なし」の人の割合。",
  "note": "2020年度までの調査の値。「所得なし」は収入から必要経費などを差し引いた金額が0円の人で、収入がないという意味ではない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003371315",
    "cdTab": "180",
    "cdCat01": "110",
    "displayName": "後期高齢者医療制度被保険者実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003371315"
  },
  "denominator": "none",
  "surveyId": "late-elderly-medical-insured-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2020
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
