import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ictEquipmentManufacturingValueAdded: MetricConfig = {
  "key": "ict-equipment-manufacturing-value-added",
  "title": "情報通信機械製造業の付加価値額",
  "description": "経済構造実態調査の製造業事業所調査で、産業中分類「情報通信機械器具製造業」に当たる事業所 (通信機械器具、映像・音響機械器具、電子計算機など) の1年間の付加価値額 (出荷額などから原材料費などを差し引いた金額。従業者29人以下の事業所は粗付加価値額) を都道府県ごとに合計した値。",
  "note": "2024年の1年間の実績。個人経営の事業所は含まない。奈良県・香川県・高知県は該当する事業所が無いため値が無い。山口県・徳島県・愛媛県・熊本県・沖縄県は秘匿のため値を載せていない。",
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
      "classCode": "30"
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
