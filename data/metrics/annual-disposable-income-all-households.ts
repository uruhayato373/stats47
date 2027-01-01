import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const annualDisposableIncomeAllHouseholds: MetricConfig = {
  "key": "annual-disposable-income-all-households",
  "title": "世帯の年間の手取り収入（可処分所得）",
  "subtitle": "単身世帯を含む・1世帯当たり",
  "description": "全国家計構造調査で、単身を含むすべての世帯の年間可処分所得（収入から税や社会保険料などを引いた額）（1世帯当たりの平均）。",
  "note": "1世帯当たりの平均で、受け取りのない世帯も含めて割っている。世帯の人数や年齢の違いが額に表れる。標本調査。2014年は前の調査（全国消費実態調査）と同じ算定方法の値で、2019年からとは計算の仕方が少し違う。",
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056271",
    "cdTab": "03-2024",
    "cdCat01": "7",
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
        "cdCat01": "7",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440778"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2019, 2024]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
