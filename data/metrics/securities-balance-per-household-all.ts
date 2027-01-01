import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const securitiesBalancePerHouseholdAll: MetricConfig = {
  "key": "securities-balance-per-household-all",
  "title": "単身を含む全世帯の有価証券の保有額",
  "subtitle": "1世帯当たり",
  "description": "全国家計構造調査で、単身を含むすべての世帯の株式、投資信託、債券などの有価証券の額（1世帯当たりの平均）。",
  "note": "調査した年の10月末時点の額。借入れのない世帯・持っていない世帯も含めた平均。標本調査。",
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056290",
    "cdTab": "04-2024",
    "cdCat01": "213",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056290"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003440798",
        "cdTab": "04-2019",
        "cdCat01": "213",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440798"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003463893",
        "cdTab": "04-2019",
        "cdCat02": "213",
        "cdCat01": "0",
        "cdCat03": "0",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003463893"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004001245",
        "cdTab": "04-2019",
        "cdCat02": "213",
        "cdCat01": "0",
        "cdCat03": "0",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004001245"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003426658",
        "cdTab": "04-2019",
        "cdCat02": "213",
        "cdCat01": "0",
        "cdCat03": "0",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003426658"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2009,
      2014,
      2019,
      2024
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
    "isCalculated": false
  },
  "isActive": true
};
