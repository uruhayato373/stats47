import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cramSchoolIndividualInstructionRate: MetricConfig = {
  "key": "cram-school-individual-instruction-rate",
  "title": "学習塾の受講生のうち個別指導の割合",
  "description": "学習塾の受講生のうち、個別指導を受けている人の割合。",
  "note": "対象は学習塾を主な業務にしている事業所。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409881",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0030180"
      ],
      "denominatorCodes": [
        "0030180",
        "0030060"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409881"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334449",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0030180"
          ],
          "denominatorCodes": [
            "0030180",
            "0030060"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334449"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "特定サービス産業実態調査は2018年調査で終わり、経済構造実態調査に引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2018
  },
  "yearFormat": "calendar",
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
