import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdIncome10mYenPlusRate: MetricConfig = {
  "key": "household-income-10m-yen-plus-rate",
  "title": "世帯所得1,000万円以上の世帯の割合",
  "description": "世帯主と親族の世帯員が過去1年間に得た税込み収入の合計が1,000万円以上の世帯の割合。年金などの定期的な収入を含み、退職金や財産の売却などの臨時の収入は含まない。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。単身世帯を含む全世帯が対象。世帯所得の階級が不詳の世帯は分母から除く。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008601",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "11",
        "12",
        "13",
        "14"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
        "13",
        "14"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008601"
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
