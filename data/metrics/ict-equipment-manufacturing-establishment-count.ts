import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ictEquipmentManufacturingEstablishmentCount: MetricConfig = {
  "key": "ict-equipment-manufacturing-establishment-count",
  "title": "情報通信機械製造業の事業所数",
  "description": "経済構造実態調査の製造業事業所調査で、産業中分類「情報通信機械器具製造業」に当たる事業所 (通信機械器具、映像・音響機械器具、電子計算機など) の数。",
  "note": "2025年6月1日現在の値。個人経営の事業所は含まない。奈良県・香川県・高知県は該当する事業所が無いため値が無い。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068336",
    "cdCat01": "000004010010",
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
      "classCode": "30",
      "yearOffset": 1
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
    "from": 2025,
    "to": 2025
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
