import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateElderlyInsurancePremiumPerPerson: MetricConfig = {
  "key": "late-elderly-insurance-premium-per-person",
  "title": "後期高齢者医療の1人当たり保険料",
  "subtitle": "年額",
  "description": "75歳以上の人などが加入する後期高齢者医療制度の、加入者1人当たりの1年間の保険料。",
  "note": "厚生労働省「後期高齢者医療制度被保険者実態調査」の調定額で、所得や世帯の状況による軽減を反映したあとの額。所得の高い人が多い県ほど高くなりやすい。",
  "denominator": { "kind": "person", "per": 1, "scope": "被保険者" },
  "unit": "円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003371314",
    "cdTab": "220",
    "displayName": "後期高齢者医療制度被保険者実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003371314"
  },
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
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "late-elderly-medical-insured-survey",
  "isActive": true,
};
