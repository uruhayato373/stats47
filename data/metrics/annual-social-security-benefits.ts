import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const annualSocialSecurityBenefits: MetricConfig = {
  "key": "annual-social-security-benefits",
  "title": "年金以外の社会保障給付の受取額",
  "subtitle": "単身世帯を含む・1世帯当たり・1年間の額",
  "description": "全国家計構造調査で、単身を含むすべての世帯の児童手当や雇用保険などの公的年金・恩給以外の社会保障給付の受取額（1世帯当たりの平均）。",
  "note": "1世帯当たりの平均で、受け取りのない世帯も含めて割っている。世帯の人数や年齢の違いが額に表れる。標本調査。",
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056271",
    "cdTab": "03-2024",
    "cdCat01": "215",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056271"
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
        "statsDataId": "0003440778",
        "cdTab": "03-2019",
        "cdCat01": "215",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
