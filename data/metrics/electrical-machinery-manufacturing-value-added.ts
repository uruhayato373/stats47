import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const electricalMachineryManufacturingValueAdded: MetricConfig = {
  "key": "electrical-machinery-manufacturing-value-added",
  "title": "電気機械製造業の付加価値額",
  "description": "経済構造実態調査の製造業事業所調査で、産業中分類「電気機械器具製造業」に当たる事業所 (発電用・産業用の電気機械、家庭用の電気機械、電球・照明器具、電池など) の1年間の付加価値額 (出荷額などから原材料費などを差し引いた金額。従業者29人以下の事業所は粗付加価値額) を都道府県ごとに合計した値。",
  "note": "2024年の1年間の実績。個人経営の事業所は含まない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068336",
    "cdCat01": "000004010060",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "compound-name",
      "separator": "_",
      "fields": [
        "time",
        "year",
        "class",
        "className",
        "area",
        "areaName"
      ],
      "classCode": "29"
    },
    "displayName": "経済構造実態調査（製造業事業所調査）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068336"
  },
  "denominator": "none",
  "surveyId": "economic-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 0,
    "displayUnit": "億円"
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
  "isActive": true,
};
