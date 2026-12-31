import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalLeasingIndustrialMachineLeaseContractAmount: MetricConfig = {
  "key": "general-leasing-industrial-machine-lease-contract-amount",
  "title": "総合リース業が扱う産業用機械のリース契約高",
  "description": "各種物品賃貸業の事業所が1年間に結んだ、総合リース業が扱う産業用機械のリース契約の金額。",
  "note": "各種物品賃貸業を主な業務にしている事業所の分。契約を扱う事業所の所在地で数えるので、借りた側が他県でも扱った事業所の県に入る。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409402",
    "cdCat01": "0029260",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409402"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003132372",
        "cdCat01": "0029260",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003132372"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003270266",
        "cdCat01": "0029260",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003270266"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003189320",
        "cdCat01": "0029260",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003189320"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105519",
        "cdCat01": "0029260",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105519"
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
    "years": [
      2013,
      2014,
      2015,
      2017,
      2018
    ]
  },
  "yearFormat": "calendar",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
