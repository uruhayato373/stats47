import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dogNewRegistrationCount: MetricConfig = {
  "key": "dog-new-registration-count",
  "title": "犬の新規登録の件数",
  "description": "飼い犬の登録の申請があった件数。",
  "unit": "件",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066919",
    "cdTab": "1570",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066919"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026908",
        "cdTab": "1570",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026908"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048083",
        "cdTab": "1570",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
