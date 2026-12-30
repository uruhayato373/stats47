import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateElderlyIncomePerInsured: MetricConfig = {
  "key": "late-elderly-income-per-insured",
  "title": "後期高齢者医療の加入者1人当たりの所得",
  "description": "75歳以上の人などが加入する後期高齢者医療制度の、加入者（被保険者）1人当たりの所得額。",
  "note": "2020年度までの調査の値。所得額は保険料の計算の対象になる金額で、基礎控除を引く前のもの。年金などの収入そのものの額ではない。",
  "unit": "千円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412155",
    "cdTab": "150",
    "cdCat01": "100",
    "displayName": "後期高齢者医療制度被保険者実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412155"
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
    "conversionFactor": 0.1,
    "decimalPlaces": 1,
    "displayUnit": "万円"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
